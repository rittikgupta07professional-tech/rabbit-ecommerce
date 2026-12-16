const express = require("express");
const User = require("../models/userSchema");
const {protect, admin} = require("../middleware/authMiddleware");

const router = express.Router();

// @route GET /api/admin/users
// @desc Get all user (Admin Only)
// @access Private/Admin

router.get("/", protect, admin, async (req, res) => {
    try {
        const users = await User.find({});
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Server Error"});
    }
});

// @route POST /api/admin/users
// @desc Add a new user (Admin Only)
// @access Private/Admin

router.post("/",protect, admin, async (req, res) => {
    const {name, email, password, role} = req.body;

    try {
        let user = await User.findOne({email});
        if(user){
            return res.status(400).json({message: "User Alreday exists"});
        }
        user = new User({
            name,
            email,
            password,
            role: role || "customer"
        });
        await user.save();
        res.status(201).json({message: "User created successfully", user});
    } catch (error) {
        console.error(error);
        res.json(500).json({message: "Server Error"});
    }
});

// @route PUT /api/admin/users/:id
// @desc Update User Info- Name, Email and Role (Admin Only)
// @access Private/Admin

router.put("/:id", protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        // Check if user exists
        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        // Update user fields
        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.role = req.body.role || user.role;

        const updatedUser = await user.save();

        return res.status(200).json({
            message: "User updated successfully",
            user: updatedUser,
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server Error",
        });
    }
});


// @route DELETE /api/admin/users/:id
// @desc Delete User Info- Name, Email and Role (Admin Only)
// @access Private/Admin

router.delete("/:id", protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if(user){
            await user.deleteOne();
            res.json({message: "User deleted successfully"});
        }else{
            res.status(404).json({message: "User not found"});
        }

    } catch (error) {
        console.error(error);
        res.json(500).json({message: "Server Error"});
    }
});






module.exports = router;
