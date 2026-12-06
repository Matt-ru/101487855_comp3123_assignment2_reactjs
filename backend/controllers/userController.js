const User = require("../models/User");
const jwt = require("jsonwebtoken");

const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({
      $or: [{ username }, { email }]
    });

    if (existingUser) {
      return res.status(409).json({
        status: false,
        message: "Username or email already exists"
      });
    }

    const user = await User.create({
      username,
      email,
      password
    });

    return res.status(201).json({
      status: true,
      message: "User registered successfully",
      user: user.toJSON()
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        status: false,
        message: "Username or email already exists"
      });
    }

    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { login: identifier, password } = req.body;

    const user = await User.findOne({
      $or: [
        { username: identifier },
        { email: identifier.toLowerCase() }
      ]
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        status: false,
        message: "Invalid credentials"
      });
    }

    const validPassword = await user.comparePassword(password);

    if (!validPassword) {
      return res.status(401).json({
        status: false,
        message: "Invalid credentials"
      });
    }

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "1h", algorithm: "HS256" }
    );

    return res.status(200).json({
      status: true,
      message: "Login successful",
      token,
      user: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login };
