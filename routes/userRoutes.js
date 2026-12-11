const express = require("express");

const { register, login, allUsers, loginData, logout, forgotPasswordReq, resetPassword } = require("../controllers/userControllers.js");
const { userRegisterValidator, userLoginValidator } = require("../validators/index.js");
const { validate } = require("../middlewares/validator.middleware.js");
const{protect}=require("../middlewares/authMiddleware.js");
const { authLimiter, forgotPasswordLimiter, searchLimiter } = require("../middlewares/rateLimiter.js");

const router = express.Router();

router.route("/register").post(authLimiter,userRegisterValidator(),validate,register);

router.route("/login").post(authLimiter,userLoginValidator(),validate,login)

router.route("/").get(searchLimiter,protect,allUsers)

router.route("/me").get(protect,loginData)

router.route("/logout").post(protect,logout)

//! FP 
router.route("/forgot-password-req").post(forgotPasswordLimiter,forgotPasswordReq)

router.route("/reset-forgot-pass/:unHashedToken").post(forgotPasswordLimiter,resetPassword)

module.exports = router;
