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
