
const jwt = require("jsonwebtoken");
const User = require("../models/userSchema.js");

const protect = async (req, res, next) => {
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer ")
    ) {
        try {
            const token = req.headers.authorization.split(" ")[1];

            console.log("Token received:", !!token);

            // Step 1: Verify JWT
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            console.log("Decoded JWT:", decoded);

            // Step 2: Find user
            const userId = decoded.user?.id || decoded.id;

            console.log("User ID:", userId);

            const user = await User.findById(userId)
                .select("-password");

            if (!user) {
                return res.status(401).json({
                    message: "User not found"
                });
            }

            req.user = user;

            next();

        } catch (error) {
            console.error("AUTH ERROR:", error.name, error.message);

            return res.status(401).json({
                message: "Not Authorized, token failed",
                error: error.message
            });
        }
    } else {
        return res.status(401).json({
            message: "No token provided"
        });
    }
};

module.exports = { protect };
