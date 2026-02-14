export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import User from "@/models/User";
import connectDB from "@/lib/db";
import { authMiddleware } from "@/lib/authMiddleware";

// GET /api/profile - Get user profile
const getProfile = async (req) => {
    try {
        await connectDB();
        
        // req.user is already attached by auth middleware
        const user = await User.findById(req.user._id).select("-password");
        
        if (!user) {
            return NextResponse.json(
                { message: "User not found" },
                { status: 404 }
            );
        }
        
        return NextResponse.json({ user });
        
    } catch (error) {
        console.error("GET profile error:", error);
        return NextResponse.json(
            { message: "Internal server error", error: error.message },
            { status: 500 }
        );
    }
};

// PUT /api/profile - Update user profile
const updateProfile = async (req) => {
    try {
        await connectDB();
        
        const body = await req.json();
        const { name, currentPassword, newPassword } = body;
        
        const user = await User.findById(req.user._id);
        
        if (!user) {
            return NextResponse.json(
                { message: "User not found" },
                { status: 404 }
            );
        }
        
        // Update name if provided
        if (name) {
            user.name = name;
        }
        
        // Update password if both current and new passwords are provided
        if (currentPassword && newPassword) {
            // Verify current password
            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if (!isMatch) {
                return NextResponse.json(
                    { message: "Current password is incorrect" },
                    { status: 400 }
                );
            }
            
            // Validate new password length
            if (newPassword.length < 6) {
                return NextResponse.json(
                    { message: "New password must be at least 6 characters" },
                    { status: 400 }
                );
            }
            
            // Hash new password
            const saltRounds = 10;
            user.password = await bcrypt.hash(newPassword, saltRounds);
        } else if (currentPassword || newPassword) {
            // If only one password field is provided
            return NextResponse.json(
                { message: "Both current and new password are required to change password" },
                { status: 400 }
            );
        }
        
        await user.save();
        
        // Return updated user without password
        const updatedUser = await User.findById(user._id).select("-password");
        
        return NextResponse.json({
            message: "Profile updated successfully",
            user: updatedUser
        });
        
    } catch (error) {
        console.error("UPDATE profile error:", error);
        return NextResponse.json(
            { message: "Internal server error", error: error.message },
            { status: 500 }
        );
    }
};

// Export handlers with auth middleware
export const GET = authMiddleware(getProfile);
export const PUT = authMiddleware(updateProfile);