const User = require('../models/users');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');


const signup = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).send({
                success: false,
                message: "Please provide all required fields (name, email, password)",
            });
        }


        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).send({
                success: false,
                message: "User already exists with this email",
            });
        }


        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);


        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: role || 'users',
        });


        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );


        const userResponse = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        };

        res.status(201).send({
            success: true,
            message: "User registered successfully",
            user: userResponse,
            token,
        });
    } catch (error) {
        res.status(500).send({
            success: false,
            message: "Error in signup",
            error: error.message,
        });
    }
};

// Login Controller
const login = async (req, res) => {
    try {
        const { email, password } = req.body;


        if (!email || !password) {
            return res.status(400).send({
                success: false,
                message: "Please provide email and password",
            });
        }


        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).send({
                success: false,
                message: "Invalid email or password",
            });
        }


        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).send({
                success: false,
                message: "Invalid email or password",
            });
        }


        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );


        const userResponse = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        };

        res.status(200).send({
            success: true,
            message: "Login successful",
            user: userResponse,
            token,
        });
    } catch (error) {
        res.status(500).send({
            success: false,
            message: "Error in login",
            error: error.message,
        });
    }
};

module.exports = {
    signup,
    login,
};

