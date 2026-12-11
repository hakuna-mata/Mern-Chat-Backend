const { body } = require("express-validator");

module.exports.userRegisterValidator = () => {
  return [
    body("name")
      .notEmpty()
      .withMessage("Name is required")
      .trim()
      .isLength({ min: 5 }),
    body("email")
      .isEmail()
      .withMessage("Not a valid email format")
      .notEmpty()
      .withMessage("Email required"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters")
      .matches(/[A-Z]/)
      .withMessage("Password must contain at least one uppercase letter")
      .matches(/[a-z]/)
      .withMessage("Password must contain at least one lowercase letter")
      .matches(/[0-9]/)
      .withMessage("Password must contain at least one number")
      .matches(/[^A-Za-z0-9]/)
      .withMessage("Password must contain at least one special character"),
    body("pic").notEmpty().withMessage("Pic should not be empty").trim(),
  ];
};

module.exports.userLoginValidator = () => {
  return [
    body("email")
      .notEmpty()
      .withMessage("Email should not be empty")
      .isEmail()
      .withMessage("Not a valid email format"),
      body("password")
      .notEmpty()
      .isLength({min:8})
      .withMessage("Password length should be more than 7")
  ];
};
