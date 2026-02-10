import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGO_URL;

if (!MONGODB_URI) {
    throw new Error("Please define the MONGO_URL environment variable");
}

async function connectDB() {
    if (mongoose.connection.readyState >= 1) {
        return;
    }

    try {
        await mongoose.connect(MONGODB_URI);
        console.log("MongoDB connected");
    } catch (error) {
        console.error("MongoDB connection error:", error);
        throw new Error("MongoDB connection failed: " + error.message);
    }
}

export default connectDB;


































// For older Next.js versions or if you prefer the original approach
// Uncomment the following if the above doesn't work:
/*
const connectDB = async () => {
    if (mongoose.connection.readyState >= 1) {
        return;
    }

    try {
        if (!process.env.MONGO_URL) {
            console.error("MONGO_URL is not defined in environment variables");
            throw new Error("MONGO_URL environment variable is required");
        }

        await mongoose.connect(process.env.MONGO_URL);
        console.log("MongoDB connected");
    } catch (error) {
        console.error("MongoDB connection error:", error);
        throw new Error("MongoDB connection failed: " + error.message);
    }
};

export default connectDB;
*/