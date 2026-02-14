export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import Project from "@/models/Project";
import User from "@/models/User";
import connectDB from "@/lib/db";
import { authMiddleware } from "@/lib/authMiddleware";

// GET /api/projects - List all projects with search, filter, sort, pagination
const getProjects = async (req) => {
    try {
        await connectDB();
        
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page")) || 1;
        const limit = parseInt(searchParams.get("limit")) || 10;
        const search = searchParams.get("search") || "";
        const status = searchParams.get("status") || "";
        const priority = searchParams.get("priority") || "";
        const assignedTo = searchParams.get("assignedTo") || "";
        const sortBy = searchParams.get("sortBy") || "createdAt";
        const sortOrder = searchParams.get("sortOrder") || "desc";
        
        const skip = (page - 1) * limit;
        
        // Build query
        let query = {};
        
        // Search by title (case insensitive)
        if (search) {
            query.title = { $regex: search, $options: "i" };
        }
        
        // Filter by status
        if (status) {
            query.status = status;
        }
        
        // Filter by priority
        if (priority) {
            query.priority = priority;
        }
        
        // Filter by assigned employee (for admin)
        if (assignedTo) {
            query.assignedTo = assignedTo;
        }
        
        // Role-based filtering
        if (req.user.role === "employee") {
            query.assignedTo = req.user._id;
        } else if (req.user.role === "client") {
            query.createdBy = req.user._id;
        }
        
        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === "asc" ? 1 : -1;
        
        // Execute query with pagination
        const [projects, totalProjects] = await Promise.all([
            Project.find(query)
                .populate("assignedTo", "name email")
                .populate("createdBy", "name email")
                .sort(sort)
                .skip(skip)
                .limit(limit),
            Project.countDocuments(query)
        ]);
        
        const totalPages = Math.ceil(totalProjects / limit);
        
        return NextResponse.json({
            projects,
            pagination: {
                totalProjects,
                totalPages,
                currentPage: page,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        });
        
    } catch (error) {
        console.error("GET projects error:", error);
        return NextResponse.json(
            { message: "Internal server error", error: error.message },
            { status: 500 }
        );
    }
};

// POST /api/projects - Create new project (admin only)
const createProject = async (req) => {
    try {
        await connectDB();
        
        // Only admins can create projects
        if (req.user.role !== "admin") {
            return NextResponse.json(
                { message: "Forbidden: Only admins can create projects" },
                { status: 403 }
            );
        }
        
        const body = await req.json();
        const { title, description, status, priority, assignedTo, deadline } = body;
        
        // Validation
        if (!title) {
            return NextResponse.json(
                { message: "Title is required" },
                { status: 400 }
            );
        }
        
        // Validate deadline is not in the past
        if (deadline && new Date(deadline) < new Date()) {
            return NextResponse.json(
                { message: "Deadline cannot be in the past" },
                { status: 400 }
            );
        }
        
        // Validate assigned user exists and is employee
        if (assignedTo) {
            const assignedUser = await User.findById(assignedTo);
            if (!assignedUser) {
                return NextResponse.json(
                    { message: "Assigned user not found" },
                    { status: 400 }
                );
            }
            if (assignedUser.role !== "employee") {
                return NextResponse.json(
                    { message: "Can only assign to employees" },
                    { status: 400 }
                );
            }
        }
        
        const newProject = new Project({
            title,
            description,
            status: status || "pending",
            priority: priority || "medium",
            assignedTo,
            createdBy: req.user._id,
            deadline: deadline ? new Date(deadline) : undefined
        });
        
        await newProject.save();
        
        // Populate references
        await newProject.populate("assignedTo", "name email");
        await newProject.populate("createdBy", "name email");
        
        return NextResponse.json({
            message: "Project created successfully",
            project: newProject
        }, { status: 201 });
        
    } catch (error) {
        console.error("CREATE project error:", error);
        return NextResponse.json(
            { message: "Internal server error", error: error.message },
            { status: 500 }
        );
    }
};

// Export handlers with auth middleware
export const GET = authMiddleware(getProjects);
export const POST = authMiddleware(createProject, ["admin"]);