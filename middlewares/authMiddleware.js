const jwt = require('jsonwebtoken');
const User = require('../models/users');

const requireAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers["authorization"];

        if (!authHeader || !authHeader.startsWith("Bearer")) {
            return res.status(401).send({
                success: false,
                message: "Authorization token missing or malformed",
            });
        }

        const token = authHeader.split(" ")[1];

        jwt.verify(token, process.env.JWT_SECRET, (err, decode) => {
            if (err) {
                return res.status(401).send({
                    success: false,
                    message: "unauthorised user",
                });
            } else {
                req.user = decode;
                console.log("decode", decode);
                next();
            }
        });
    } catch (error) {
        res.status(500).send({
            success: false,
            message: "Error in Authentication Middleware",
            error: error.message,
        });
    }
};


const checkRole = (...allowedRoles) => {
    return async (req, res, next) => {
        try {

            if (!req.user) {
                return res.status(401).send({
                    success: false,
                    message: "Authentication required",
                });
            }


            let userRole = req.user.role;

            // If role is not in JWT, fetch from database
            if (!userRole && req.user.id) {
                const user = await User.findById(req.user.id).select('role');
                if (!user) {
                    return res.status(404).send({
                        success: false,
                        message: "User not found",
                    });
                }
                userRole = user.role;
            }

            // Check if user's role is in allowed roles
            if (!userRole || !allowedRoles.includes(userRole)) {
                return res.status(403).send({
                    success: false,
                    message: "Access denied. Insufficient permissions",
                });
            }

            // Add role to request object for use in routes
            req.user.role = userRole;
            next();
        } catch (error) {
            res.status(500).send({
                success: false,
                message: "Error in Role Checking Middleware",
                error: error.message,
            });
        }
    };
};

// Convenience middleware for admin-only routes
const requireAdmin = checkRole('admin');

// Convenience middleware for regular users (non-admin)
const requireUser = checkRole('users');

module.exports = {
    requireAuth,
    checkRole,
    requireAdmin,
    requireUser,
};