export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import Project from "@/models/Project";
import User from "@/models/User";
import connectDB from "@/lib/db";
import { authMiddleware } from "@/lib/authMiddleware";

// GET /api/projects/[id] - Get single project
const getProject = async (req, { params }) => {
    try {
        await connectDB();

        const { id } = params;

        const project = await Project.findById(id)
            .populate("assignedTo", "name email role")
            .populate("createdBy", "name email role");

        if (!project) {
            return NextResponse.json(
                { message: "Project not found" },
                { status: 404 }
            );
        }

        // Role-based access control
        if (req.user.role === "employee" &&
            (!project.assignedTo || project.assignedTo._id.toString() !== req.user._id.toString())) {
            return NextResponse.json(
                { message: "Forbidden: Not assigned to this project" },
                { status: 403 }
            );
        }

        if (req.user.role === "client" &&
            project.createdBy._id.toString() !== req.user._id.toString()) {
            return NextResponse.json(
                { message: "Forbidden: Not your project" },
                { status: 403 }
            );
        }

        return NextResponse.json({ project });

    } catch (error) {
        console.error("GET project error:", error);
        return NextResponse.json(
            { message: "Internal server error", error: error.message },
            { status: 500 }
        );
    }
};

// PUT /api/projects/[id] - Update project
const updateProject = async (req, { params }) => {
    try {
        await connectDB();

        const { id } = params;
        const body = await req.json();
        const { title, description, status, priority, assignedTo, deadline } = body;

        const project = await Project.findById(id);

        if (!project) {
            return NextResponse.json(
                { message: "Project not found" },
                { status: 404 }
            );
        }

        // Role-based permissions
        if (req.user.role === "admin") {
            // Admins can update everything
        } else if (req.user.role === "employee") {
            // Employees can only update status of assigned projects
            if (project.assignedTo?.toString() !== req.user._id.toString()) {
                return NextResponse.json(
                    { message: "Forbidden: Not assigned to this project" },
                    { status: 403 }
                );
            }
            // For employees, only update status field and ignore other fields
            // ✅ FIX: validate status value
            if (status !== undefined) {
                if (!["pending", "in-progress", "completed"].includes(status)) {
                    return NextResponse.json(
                        { message: "Invalid status value" },
                        { status: 400 }
                    );
                }
                project.status = status;
            }
            else {
                return NextResponse.json(
                    { message: "Employees must provide status to update" },
                    { status: 400 }
                );
            }

            // Save and return early since employee can only update status
            await project.save();
            await project.populate("assignedTo", "name email");
            await project.populate("createdBy", "name email");

            return NextResponse.json({
                message: "Project status updated successfully",
                project
            });
        } else {
            // Clients have read-only access
            return NextResponse.json(
                { message: "Forbidden: Clients cannot update projects" },
                { status: 403 }
            );
        }

        // Validation for deadline
        if (deadline && new Date(deadline) < new Date()) {
            return NextResponse.json(
                { message: "Deadline cannot be in the past" },
                { status: 400 }
            );
        }

        // Validate assigned user (admin only)
        if (assignedTo && req.user.role === "admin") {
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

        // Update fields - only update provided fields
        if (title !== undefined) project.title = title;
        if (description !== undefined) project.description = description;
        if (status !== undefined) project.status = status;
        if (priority !== undefined) project.priority = priority;
        if (assignedTo !== undefined && req.user.role === "admin") project.assignedTo = assignedTo;
        if (deadline !== undefined) project.deadline = deadline ? new Date(deadline) : undefined;

        await project.save();

        // Populate references
        await project.populate("assignedTo", "name email");
        await project.populate("createdBy", "name email");

        return NextResponse.json({
            message: "Project updated successfully",
            project
        });

    } catch (error) {
        console.error("UPDATE project error:", error);
        return NextResponse.json(
            { message: "Internal server error", error: error.message },
            { status: 500 }
        );
    }
};

// DELETE /api/projects/[id] - Delete project (admin only)
const deleteProject = async (req, { params }) => {
    try {
        await connectDB();

        // Only admins can delete projects
        if (req.user.role !== "admin") {
            return NextResponse.json(
                { message: "Forbidden: Only admins can delete projects" },
                { status: 403 }
            );
        }

        const { id } = params;

        const project = await Project.findById(id);

        if (!project) {
            return NextResponse.json(
                { message: "Project not found" },
                { status: 404 }
            );
        }

        await Project.findByIdAndDelete(id);

        return NextResponse.json({ message: "Project deleted successfully" });

    } catch (error) {
        console.error("DELETE project error:", error);
        return NextResponse.json(
            { message: "Internal server error", error: error.message },
            { status: 500 }
        );
    }
};

// Export handlers with auth middleware
export const GET = authMiddleware(getProject);
export const PUT = authMiddleware(updateProject);
export const DELETE = authMiddleware(deleteProject, ["admin"]);