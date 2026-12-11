const { User } = require("../models/userModel.js");
const { ApiError } = require("../utils/api-error.js");
const { ApiResponse } = require("../utils/api-response.js");
const { asyncHandler } = require("../utils/asyncHandler.js");
let jwt = require("jsonwebtoken");
const { sendMail, forgotPasswordMailGenContent } = require("../utils/sendMail.js");
let crypto = require("crypto")

module.exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, pic } = req.body;

  const userExists = await User.findOne({ email });

  if (userExists) {
    throw new ApiError(409, "User already exists");
  }

  const user = await User.create({
    name,
    email,
    password,
    pic,
  });

  return res.status(201).json(
    new ApiResponse(201, "User registered successfully", {
      _id: user._id,
      name: user.name,
      email: user.email,
      pic: user.pic,
    }),
  );
});

module.exports.login = asyncHandler(async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const passwordCorrect = await user.isPasswordCorrect(password);

    if (!passwordCorrect) {
      throw new ApiError(400, "Invalid user credentials");
    }

    const accessToken = user.generateAccessToken();

    const options = {
      maxAge: 3 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    };

    res.cookie("accessToken", accessToken, options);

    return res.status(200).json(
      new ApiResponse(200, "User logged in successfully", {
        _id: user._id,
        name: user.name,
        email: user.email,
        pic: user.pic,
      }),
    );
  } catch (error) {
    console.log("LOGIN ERROR:", error);
    throw error;
  }
});
module.exports.allUsers = asyncHandler(async (req, res, next) => {
  let users = req.query.search
    ? await User.find({
        $or: [
          { name: { $regex: req.query.search, $options: "i" } },
          { email: { $regex: req.query.search, $options: "i" } },
        ],
        _id: { $ne: req.user._id },
      }).select("name email pic")
    : {};
  res.send(users);
});

module.exports.loginData = (req, res) => {
  let user = req.user;

  try {
    if (user) {
      res
        .status(200)
        .json(new ApiResponse(200, "User data sent successfully", user));
    }
  } catch (error) {
    throw new ApiError(404, "User has not logged in", error.message);
  }
};

module.exports.logout = (req, res) => {
  try {
    res
      .clearCookie("accessToken", {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
      })
      .status(200)
      .json(new ApiResponse(200, "User logged out successfully"));
  } catch (error) {
    throw new ApiError(400, "Failed to logout");
  }
};

module.exports.forgotPasswordReq = asyncHandler(async(req,res)=>{
  console.log(req.body);
  
  let {email}= req.body
  let user = await User.findOne({email})
  if(!user){
    throw new ApiError(404,"User not found to reset password")
  }

let{unHashedToken,hashedToken,tokenExpiry}=user.generateTemporaryToken()

user.forgotPasswordToken = hashedToken;
user.forgotPasswordTokenExpiry=tokenExpiry

await user.save()

 let info = await sendMail({
   email: user?.email,
   subject: "Request for password reset",
   mailgenContent:forgotPasswordMailGenContent(user?.name,`http://localhost:5173/reset-pass/${unHashedToken}`)
 });
 console.log(info);
 
 res.send("Mail sent successfully")

})

module.exports.resetPassword = asyncHandler(async(req,res)=>{
  let {unHashedToken}=req.params
  let{password}=req.body
  let hashedToken = crypto.createHash("sha512").update(unHashedToken).digest("hex")
  
  let user = await User.findOne({
    forgotPasswordToken:hashedToken,
    forgotPasswordTokenExpiry:{$gt:Date.now()}
  })

  if(!user){
    res.status(400).json(new ApiResponse(400,"Invalid token"))
  }

  user.password=password

  await user.save()

  res.status(200).json(new ApiResponse(200,"Password reset successful"))
})