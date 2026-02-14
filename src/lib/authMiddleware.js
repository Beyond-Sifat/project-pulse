import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import User from "@/models/User";
import connectDB from "@/lib/db";

export const authMiddleware = (handler, allowedRoles = []) => {
    return async (req, context) => {
        try {
            await connectDB();
            
            const authHeader = req.headers.get("authorization");

            if (!authHeader || !authHeader.startsWith("Bearer ")) {
                return NextResponse.json(
                    { message: "Unauthorized" },
                    { status: 401 }
                );
            }

            const token = authHeader.split(" ")[1];

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            // Fetch full user object
            const user = await User.findById(decoded.id).select("-password");
            
            if (!user) {
                return NextResponse.json(
                    { message: "User not found" },
                    { status: 401 }
                );
            }

            // Role check
            if (
                allowedRoles.length &&
                !allowedRoles.includes(user.role)
            ) {
                return NextResponse.json(
                    { message: "Forbidden" },
                    { status: 403 }
                );
            }

            req.user = user; // attach full user object
            return handler(req, context);
        } catch (err) {
            console.error("Auth middleware error:", err);
            return NextResponse.json(
                { message: "Invalid token" },
                { status: 401 }
            );
        }
    };
};
