const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");
let { Server } = require("socket.io");

dotenv.config({
  path: "./.env",
});

const { db } = require("./db/index.js");
const userRoutes = require("./routes/userRoutes.js");
const chatRoutes = require("./routes/chatRoutes.js");
const messageRoutes = require("./routes/messageRoutes.js");
const aiRoutes = require("./routes/aiRoutes.js");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json());

app.use("/api/v1/users", userRoutes);
app.use("/api/v1/chats", chatRoutes);
app.use("/api/v1/messages", messageRoutes);
app.use("/api/v1/ai", aiRoutes);

//! Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    error: err,
    stack: err.stack,
  });
});

db();

let server = app.listen(process.env.PORT, () => {
  console.log(`Server listening on port ${process.env.PORT}`);
});

let io = new Server(server,{
  pingTimeout:60000,
  cors:{
    origin:"http://localhost:5173",
    credentials:true
  }
})

let activeUsers = new Set()

io.on("connection",(socket)=>{
  let currentUser;
  socket.on("setup",(userData)=>{
    currentUser=userData._id

    socket.join(userData._id)
    
    //! ACTIVE USERS

activeUsers.add(userData._id)
console.log(activeUsers);

    io.emit("active users",Array.from(activeUsers))
    console.log("[SERVER] emitting active users:", Array.from(activeUsers));
    
    socket.emit("connected")
  })

  socket.on("join chat",(room)=>{
    socket.join(room)
    console.log(`User joined room ${room}`);
  })
  
  socket.on("new message",(newMessage)=>{
    let chat = newMessage.chat
    let users = chat.users
    if(!users) return console.log("NO users in chat")

      users.forEach((user)=>{
        if(user._id===newMessage.sender._id)return
        socket.in(user._id).emit("message received",newMessage)
      })
  })

  socket.on("typing",(room)=>socket.in(room).emit("typing"))

  socket.on("stop typing",(room)=>{
    socket.in(room).emit("stop typing")
  })

  socket.on("chat seen", ({ chatId, userId, timestamp }) => {
    console.log("SERVER: relaying chat seen for room", chatId);
    socket.in(chatId).emit("chat seen", { chatId, userId, timestamp });
  });

  socket.on("disconnect",()=>{
    if(activeUsers.has(currentUser)){
      activeUsers.delete(currentUser)
    }

    io.emit("active users",Array.from(activeUsers))
    socket.leave(currentUser)
  })

  //? CLEAN UP
  socket.off("setup",()=>{
    console.log("User disconnected");
    socket.leave(userData._id)
    
  })
})