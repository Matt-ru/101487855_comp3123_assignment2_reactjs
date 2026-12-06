const express = require("express");
const rateLimit = require("express-rate-limit");

const { signup, login } = require("../controllers/userController");

const {
  signupValidation,
  loginValidation,
  validate
} = require("../validators/userValidators");

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    status: false,
    message: "Too many authentication requests. Try again later."
  }
});

router.post("/signup", authLimiter, signupValidation, validate, signup);
router.post("/login", authLimiter, loginValidation, validate, login);

module.exports = router;
