export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getEmployees } from "@/lib/userHelpers";
import { authMiddleware } from "@/lib/authMiddleware";

// GET /api/users/employees - Get all employees
const getEmployeesHandler = async (req) => {
    try {
        console.log("Fetching employees...");
        const { employees, error } = await getEmployees();
        
        if (error) {
            console.error("Database error fetching employees:", error);
            return NextResponse.json(
                { message: "Failed to fetch employees", error },
                { status: 500 }
            );
        }
        
        console.log(`Found ${employees.length} employees`);
        return NextResponse.json({ employees });
        
    } catch (error) {
        console.error("GET employees error:", error);
        return NextResponse.json(
            { message: "Internal server error", error: error.message },
            { status: 500 }
        );
    }
};

// Export handler with auth middleware
export const GET = authMiddleware(getEmployeesHandler);