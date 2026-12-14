import bcrypt from "bcryptjs";
import User from "../Models/user.model.js";
import generateToken from "../config/token.js";

//-------------------------------- SIGNUP CONTROLLER -------------------------------------//
export const signup = async (req, res) => {
    try {
        const { firstName, lastName, email, password, userName } = req.body;
        if (!firstName || !lastName || !email || !password || !userName) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            userName,
        });
        
        let token;
        try{
        token = generateToken({ id: user._id });
        }
        catch (error) {
            return res.status(500).json({
                message: "Error generating token",
                error: error.message,
            });
        }
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        return res.status(201).json({
            user: { firstName, lastName, email, userName },
            token,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

//-------------------------------- LOGIN CONTROLLER -------------------------------------//
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        let token;
        try{
        token = generateToken({ id: user._id });
        }
        catch (error) {
            return res.status(500).json({
                message: "Error generating token",
                error: error.message,
            });
        }
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        return res.status(200).json({
            user: { firstName: user.firstName, lastName: user.lastName, email: user.email, userName: user.userName },
            token,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

//-------------------------------- LOGOUT CONTROLLER -------------------------------------//

export const logout = async (req, res) => {
    try{
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
    });
    return res.status(200).json({ message: "Logged out successfully" });
}
catch (error) {
    return res.status(500).json({
        message: "Internal server error",
        error: error.message,
    });
}
}
