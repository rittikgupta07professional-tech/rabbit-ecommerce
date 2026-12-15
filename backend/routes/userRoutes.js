const express = require("express");
const User = require("../models/userSchema.js");
const jwt = require("jsonwebtoken");
const {protect} = require("../middleware/authMiddleware.js")

const router = express.Router();

//@route POST /api/users/register
//@desc Register a new user
//@access Public

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists with this email",
      });
    }

    // Create user
    const user = new User({ name, email, password });

    await user.save();

    // JWT payload
    const payload = {
      user: {
        id: user._id,
        role: user.role,
      },
    };

    // Generate token
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "40h",
    });

    return res.status(201).json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.log(error);

    // Handle MongoDB duplicate key error
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      message: "Server Error",
    });
  }
});

//@route POST /api/users/login
//@desc login a existing user
//@access Public

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid Email or Password",
      });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid Email or Password",
      });
    }

    const payload = {
      user: {
        id: user._id,
        role: user.role,
      },
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "40h",
    });

    return res.status(200).json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      message: "Server Error",
    });
  }
});

//@route POST /api/users/profile
//@desc logged user profile (Protected Route)
//@access Private

router.get("/profile", protect ,async (req, res) => {
    res.json(req.user);
});


module.exports = router;
