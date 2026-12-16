
const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/orderSchema");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// @route GET /api/orders/my-orders
// @desc Get logged-in user's orders
// @access Private

router.get("/my-orders", protect, async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user._id
        }).sort({
            createdAt: -1
        });

        res.status(200).json(orders);

    } catch (error) {
        console.error("Get My Orders Error:", error);

        res.status(500).json({
            message: "Server Error"
        });
    }
});


// @route GET /api/orders/:id
// @desc Get order details by ID
// @access Private

router.get("/:id", protect, async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid Order ID"
            });
        }

        // Find order and populate user details
        const order = await Order.findById(id)
            .populate("user", "name email");

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        // Check order ownership (Admin can access all orders)
        if (
            order.user._id.toString() !== req.user._id.toString() &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "Not authorized to access this order"
            });
        }

        // Return order details
        res.status(200).json(order);

    } catch (error) {
        console.error("Get Order Details Error:", error);

        res.status(500).json({
            message: "Server Error"
        });
    }
});

module.exports = router;
