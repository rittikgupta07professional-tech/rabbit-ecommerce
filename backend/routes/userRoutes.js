const express = require("express");
const User = require("../models/userSchema.js");
const jwt = require("jsonwebtoken");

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
                message: "User already exists with this email"
            });
        }

        // Create user
        const user = new User({ name, email, password });

        await user.save();

        // JWT payload
        const payload = {
            user: {
                id: user._id,
                role: user.role
            }
        };

        // Generate token
        const token = jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: "40h" }
        );

        return res.status(201).json({
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            token
        });

    } catch (error) {

        console.log(error);

        // Handle MongoDB duplicate key error
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            message: "Server Error"
        });
    }
});





module.exports = router;