const { body, validationResult } = require("express-validator");

const signupValidation = [
  body("username")
    .isString()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("Username must be 3-30 characters"),

  body("email")
    .isEmail()
    .withMessage("Invalid email address")
    .normalizeEmail(),

  body("password")
    .isString()
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .custom(value => Buffer.byteLength(value, "utf8") <= 72)
    .withMessage("Password must not exceed 72 bytes")
    .matches(/[A-Z]/)
    .withMessage("Password must contain an uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain a lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain a number")
];

const loginValidation = [
  body("login")
    .isString()
    .notEmpty()
    .withMessage("Username or email is required"),

  body("password")
    .isString()
    .notEmpty()
    .withMessage("Password is required")
];

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: false,
      message: "Validation failed",
      errors: errors.array({ onlyFirstError: true }).map(error => ({
        field: error.path,
        message: error.msg
      }))
    });
  }

  next();
};

module.exports = {
  signupValidation,
  loginValidation,
  validate
};
