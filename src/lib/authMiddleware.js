import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export const authMiddleware = (handler, allowedRoles = []) => {
    return async (req) => {
        try {
            const authHeader = req.headers.get("authorization");

            if (!authHeader || !authHeader.startsWith("Bearer ")) {
                return NextResponse.json(
                    { message: "Unauthorized" },
                    { status: 401 }
                );
            }

            const token = authHeader.split(" ")[1];

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Role check
            if (
                allowedRoles.length &&
                !allowedRoles.includes(decoded.role)
            ) {
                return NextResponse.json(
                    { message: "Forbidden" },
                    { status: 403 }
                );
            }

            req.user = decoded; // attach user info
            return handler(req);
        } catch (err) {
            return NextResponse.json(
                { message: "Invalid token" },
                { status: 401 }
            );
        }
    };
};
