
let mongoose = require("mongoose")

module.exports.db = async()=>{
   try {
     await mongoose.connect(process.env.MONGO_URI);
     console.log('MongoDB connection successful');
     
   } catch (error) {
    console.error(error.message)
   }
}
