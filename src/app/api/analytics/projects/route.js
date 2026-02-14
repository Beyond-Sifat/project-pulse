export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import Project from "@/models/Project";
import User from "@/models/User";
import connectDB from "@/lib/db";
import { authMiddleware } from "@/lib/authMiddleware";

// GET /api/analytics/projects - Get project analytics (admin only)
const getProjectAnalytics = async (req) => {
    try {
        await connectDB();
        
        // Only admins can access analytics
        if (req.user.role !== "admin") {
            return NextResponse.json(
                { message: "Forbidden: Only admins can access analytics" },
                { status: 403 }
            );
        }
        
        // Get all projects for analytics
        const projects = await Project.find({})
            .populate("assignedTo", "name")
            .populate("createdBy", "name");
        
        // Calculate statistics
        const totalProjects = projects.length;
        const completedProjects = projects.filter(p => p.status === "completed").length;
        const inProgressProjects = projects.filter(p => p.status === "in-progress").length;
        const pendingProjects = projects.filter(p => p.status === "pending").length;
        
        // Status distribution for pie chart
        const statusDistribution = [
            { name: "Completed", value: completedProjects },
            { name: "In Progress", value: inProgressProjects },
            { name: "Pending", value: pendingProjects }
        ];
        
        // Priority distribution for bar chart
        const priorityCounts = {
            high: projects.filter(p => p.priority === "high").length,
            medium: projects.filter(p => p.priority === "medium").length,
            low: projects.filter(p => p.priority === "low").length
        };
        
        const priorityDistribution = [
            { name: "High", value: priorityCounts.high },
            { name: "Medium", value: priorityCounts.medium },
            { name: "Low", value: priorityCounts.low }
        ];
        
        // Projects by employee assignment
        const employeeProjectCounts = {};
        projects.forEach(project => {
            if (project.assignedTo) {
                const employeeName = project.assignedTo.name;
                employeeProjectCounts[employeeName] = (employeeProjectCounts[employeeName] || 0) + 1;
            }
        });
        
        const employeeDistribution = Object.entries(employeeProjectCounts).map(([name, value]) => ({
            name,
            value
        }));
        
        // Recent projects (last 5)
        const recentProjects = projects
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);
        
        return NextResponse.json({
            summary: {
                totalProjects,
                completedProjects,
                inProgressProjects,
                pendingProjects,
                completionRate: totalProjects > 0 ? Math.round((completedProjects / totalProjects) * 100) : 0
            },
            charts: {
                statusDistribution,
                priorityDistribution,
                employeeDistribution
            },
            recentProjects: recentProjects.map(project => ({
                id: project._id,
                title: project.title,
                status: project.status,
                priority: project.priority,
                createdAt: project.createdAt
            }))
        });
        
    } catch (error) {
        console.error("GET analytics error:", error);
        return NextResponse.json(
            { message: "Internal server error", error: error.message },
            { status: 500 }
        );
    }
};

// Export handler with auth middleware
export const GET = authMiddleware(getProjectAnalytics, ["admin"]);