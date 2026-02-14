import User from "@/models/User";
import connectDB from "@/lib/db";

export const getEmployees = async () => {
    try {
        console.log("Connecting to database for employees...");
        await connectDB();
        console.log("Database connected, fetching employees...");
        const employees = await User.find({ role: "employee" }).select("name email");
        console.log(`Found ${employees.length} employees`);
        return { employees, error: null };
    } catch (error) {
        console.error("Error in getEmployees:", error);
        return { employees: [], error: error.message };
    }
};

export const getAllUsers = async () => {
    try {
        await connectDB();
        const users = await User.find({}).select("name email role");
        return { users, error: null };
    } catch (error) {
        return { users: [], error: error.message };
    }
};