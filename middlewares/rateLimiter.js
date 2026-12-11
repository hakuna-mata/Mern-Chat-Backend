let {rateLimit} = require("express-rate-limit");
const { ApiError } = require("../utils/api-error");

module.exports.authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, //! Max login/register attempts
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
     next(new ApiError(429, "Too many attempts,try again later"));
  },
});

module.exports.forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  legacyHeaders:false,
  standardHeaders:true,
  handler:(req,res,next)=>{
    next(new ApiError(429,"Too many attempts,try again later"))
  }
});

module.exports.searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  legacyHeaders:false,
  standardHeaders:true,
  handler:(req,res,next)=>{
    next(new ApiError(429,"Too many requests slow down"))
  }
});