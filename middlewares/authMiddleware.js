const { User } = require("../models/userModel");
const { ApiError } = require("../utils/api-error");
const { asyncHandler } = require("../utils/asyncHandler");
const jwt = require("jsonwebtoken");

module.exports.protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.accessToken;
 
  if(!token){
    throw new ApiError(401,"No token","")
  }
  try {
    
    const decoded = jwt.verify(token, process.env.ATS);

    const user = await User.findById(decoded.id).select("name email pic");

    req.user = user;

    next();
  } catch (error) {
    throw new ApiError(401,"Invalid token",error.message)
  }
});
