export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "@/models/User";
import connectDB from "@/lib/db";

export async function POST(req, res) {
    try {
        await connectDB();
        const body = await req.json();
        const { name, email, password, role } = body;

        // Validation
        if (!name || !email || !password || !role) {
            return NextResponse.json(
                { message: "All fields are required" },
                { status: 400 }
            );
        }

        // Validate role
        const validRoles = ["admin", "employee", "client"];
        if (!validRoles.includes(role)) {
            return NextResponse.json(
                { message: "Invalid role. Must be admin, employee, or client" },
                { status: 400 }
            );
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json(
                { message: "User with this email already exists" },
                { status: 409 }
            );
        }

        // Hash password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Create user
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role,
        });

        await newUser.save();

        // Create JWT token for the newly registered user
        const token = jwt.sign(
            {
                id: newUser._id,
                role: newUser.role,
                email: newUser.email,
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return NextResponse.json({
            token,
            message: "User registered successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
            },
        });
    } catch (error) {
        console.error("REGISTRATION ERROR:", error);
        
        // Handle duplicate key error (email already exists)
        if (error.code === 11000) {
            return NextResponse.json(
                { message: "User with this email already exists" },
                { status: 409 }
            );
        }
        
        // Handle validation errors
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map(err => err.message);
            return NextResponse.json(
                { message: messages.join(", ") },
                { status: 400 }
            );
        }
        
        // Handle database connection errors
        if (error.message.includes("MongooseServerSelectionError")) {
            console.error("Database connection error:", error.message);
            return NextResponse.json(
                { message: "Database connection error" },
                { status: 500 }
            );
        }
        
        return NextResponse.json(
            { message: "Internal server error", error: error.message },
            { status: 500 }
        );
    }
}

export function GET() {
    return NextResponse.json(
        { message: "Method not allowed" },
        { status: 405 }
    );
}