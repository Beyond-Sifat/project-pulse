import mongoose from "mongoose";
import Project from "../models/Project.js";
import User from "../models/User.js";
import dotenv from "dotenv";

dotenv.config();

const MONGODB_URI = process.env.MONGO_URL;

// Sample projects data
const sampleProjects = [
  {
    title: "Website Redesign Project",
    description: "Complete redesign of company website with modern UI/UX principles",
    status: "in-progress",
    priority: "high",
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
  },
  {
    title: "Mobile App Development",
    description: "Native mobile application for iOS and Android platforms",
    status: "pending",
    priority: "high",
    deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000) // 45 days from now
  },
  {
    title: "API Integration",
    description: "Integrate third-party payment gateway and analytics services",
    status: "completed",
    priority: "medium",
    deadline: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) // 10 days ago
  },
  {
    title: "Database Optimization",
    description: "Optimize database queries and improve performance",
    status: "in-progress",
    priority: "medium",
    deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000) // 20 days from now
  },
  {
    title: "User Authentication System",
    description: "Implement secure JWT-based authentication with role management",
    status: "completed",
    priority: "high",
    deadline: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // 5 days ago
  },
  {
    title: "Dashboard Analytics",
    description: "Create comprehensive analytics dashboard with charts and reports",
    status: "pending",
    priority: "medium",
    deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000) // 25 days from now
  },
  {
    title: "Email Notification System",
    description: "Set up automated email notifications for project updates",
    status: "in-progress",
    priority: "low",
    deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000) // 15 days from now
  },
  {
    title: "Security Audit",
    description: "Comprehensive security audit and vulnerability assessment",
    status: "pending",
    priority: "high",
    deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000) // 10 days from now
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB successfully!");

    // Clear existing projects
    console.log("Clearing existing projects...");
    await Project.deleteMany({});
    console.log("Existing projects cleared!");

    // Get users to assign projects to
    console.log("Fetching users...");
    const users = await User.find({});
    
    if (users.length === 0) {
      console.log("No users found. Please create some users first through the registration page.");
      await mongoose.connection.close();
      return;
    }

    // Find admin user for createdBy field
    const adminUser = users.find(user => user.role === "admin");
    if (!adminUser) {
      console.log("No admin user found. Please create an admin user first.");
      await mongoose.connection.close();
      return;
    }

    // Find employee users for assignment
    const employeeUsers = users.filter(user => user.role === "employee");
    
    console.log(`Found ${users.length} users (${employeeUsers.length} employees, 1 admin)`);

    // Create projects with assignments
    const projectsToCreate = sampleProjects.map((project, index) => {
      // Assign to employees in rotation, or leave unassigned if no employees
      const assignedTo = employeeUsers.length > 0 
        ? employeeUsers[index % employeeUsers.length]._id 
        : null;
      
      return {
        ...project,
        createdBy: adminUser._id,
        assignedTo: assignedTo
      };
    });

    console.log(`Creating ${projectsToCreate.length} sample projects...`);
    const createdProjects = await Project.insertMany(projectsToCreate);
    
    console.log(`Successfully created ${createdProjects.length} projects:`);
    createdProjects.forEach((project, index) => {
      const assignedEmployee = employeeUsers[index % employeeUsers.length];
      console.log(`${index + 1}. ${project.title} - ${project.status} (${project.priority}) - Assigned to: ${assignedEmployee ? assignedEmployee.name : 'Unassigned'}`);
    });

    // Display summary
    const statusCounts = {};
    const priorityCounts = {};
    
    createdProjects.forEach(project => {
      statusCounts[project.status] = (statusCounts[project.status] || 0) + 1;
      priorityCounts[project.priority] = (priorityCounts[project.priority] || 0) + 1;
    });

    console.log("\n--- SUMMARY ---");
    console.log("Status Distribution:");
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`  ${status}: ${count}`);
    });
    
    console.log("\nPriority Distribution:");
    Object.entries(priorityCounts).forEach(([priority, count]) => {
      console.log(`  ${priority}: ${count}`);
    });

    console.log("\nDatabase seeding completed successfully!");
    
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed.");
  }
}

// Run the seeding function
seedDatabase();