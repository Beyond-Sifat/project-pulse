"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useRouter, useSearchParams } from "next/navigation";
import { apiCall } from "@/lib/utils";
import { FaProjectDiagram, FaSave, FaArrowLeft, FaEdit } from "react-icons/fa";

export default function CreateProjectPage() {
  const { user } = useAuth();
  const { success, error } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "pending",
    priority: "medium",
    assignedTo: "",
    deadline: ""
  });

  // Check if user has permission to create/edit projects
  useEffect(() => {
    if (user && user.role !== "admin" && user.role !== "employee") {
      router.push(`/dashboard/${user.role}`);
      error("You don't have permission to create projects");
    }
  }, [user, router, error]);
  
  // Check if we're in edit mode
  useEffect(() => {
    setIsEditMode(!!editId);
    if (editId) {
      fetchProjectForEdit(editId);
    }
  }, [editId]);
  
  // Fetch project data for editing
  const fetchProjectForEdit = async (projectId) => {
    try {
      setLoading(true);
      const { data, error: apiError } = await apiCall(`/api/projects/${projectId}`);
      
      if (!apiError && data?.project) {
        const project = data.project;
        setFormData({
          title: project.title || "",
          description: project.description || "",
          status: project.status || "pending",
          priority: project.priority || "medium",
          assignedTo: project.assignedTo?._id || project.assignedTo || "",
          deadline: project.deadline ? new Date(project.deadline).toISOString().split('T')[0] : ""
        });
      } else {
        error(apiError || "Failed to load project data");
        router.push(`/dashboard/${user.role}`);
      }
    } catch (err) {
      error("Failed to load project data");
      router.push(`/dashboard/${user.role}`);
    } finally {
      setLoading(false);
    }
  };

  // Fetch employees for assignment dropdown
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const { data, error: apiError } = await apiCall("/api/users/employees");
        if (!apiError && data) {
          setEmployees(data.employees || []);
        }
      } catch (err) {
        console.error("Failed to fetch employees:", err);
      }
    };

    if (user && (user.role === "admin" || user.role === "employee")) {
      fetchEmployees();
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      error("Project title is required");
      return false;
    }
    
    if (formData.deadline && new Date(formData.deadline) < new Date()) {
      error("Deadline cannot be in the past");
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      const projectData = {
        ...formData,
        deadline: formData.deadline ? new Date(formData.deadline) : undefined
      };

      let apiResponse;
      if (isEditMode) {
        // Update existing project
        apiResponse = await apiCall(`/api/projects/${editId}`, {
          method: "PUT",
          body: JSON.stringify(projectData)
        });
      } else {
        // Create new project
        apiResponse = await apiCall("/api/projects", {
          method: "POST",
          body: JSON.stringify(projectData)
        });
      }

      const { data, error: apiError } = apiResponse;

      if (!apiError) {
        success(isEditMode ? "Project updated successfully" : "Project created successfully");
        router.push(`/dashboard/${user.role}`);
      } else {
        error(apiError);
      }
    } catch (err) {
      error(isEditMode ? "Failed to update project" : "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.push(`/dashboard/${user.role}`);
  };

  if (!user || (user.role !== "admin" && user.role !== "employee")) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button
              onClick={handleCancel}
              className="mr-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <FaArrowLeft className="text-gray-600" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditMode ? "Edit Project" : "Create New Project"}
            </h1>
          </div>
          <div className={`p-3 rounded-full ${isEditMode ? "bg-yellow-100" : "bg-blue-100"}`}>
            {isEditMode ? (
              <FaEdit className="text-yellow-600 text-xl" />
            ) : (
              <FaProjectDiagram className="text-blue-600 text-xl" />
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Project Title *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="Enter project title"
            />
          </div>
          
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="Enter project description"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
                Priority
              </label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleInputChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="assignedTo" className="block text-sm font-medium text-gray-700 mb-1">
                Assign To
              </label>
              <select
                id="assignedTo"
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleInputChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">Select employee</option>
                {employees.map(employee => (
                  <option key={employee._id} value={employee._id}>
                    {employee.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 mb-1">
                Deadline
              </label>
              <input
                type="date"
                id="deadline"
                name="deadline"
                value={formData.deadline}
                onChange={handleInputChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating...
                </>
              ) : (
                <>
                  <FaSave className="mr-2" />
                  {isEditMode ? "Update Project" : "Create Project"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}