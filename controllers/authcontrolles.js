import bcrypt from "bcryptjs";
import User from "../Models/user.model.js";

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
        await User.create({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            userName,
        });

        return res.status(201).json({
            user: { firstName, lastName, email, userName },
        });
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};