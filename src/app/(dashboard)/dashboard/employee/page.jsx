"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { SearchFilter } from "@/components/ui/SearchFilter";
import { Pagination } from "@/components/ui/Pagination";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { apiCall } from "@/lib/utils";
import { FaTasks } from "react-icons/fa";
import { useRouter } from "next/navigation";

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const { success, error } = useToast();
  const router = useRouter();
  
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination and filtering state
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProjects: 0,
    itemsPerPage: 10
  });
  
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    priority: "",
    sortBy: "createdAt",
    sortOrder: "desc"
  });

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: pagination.currentPage.toString(),
        limit: pagination.itemsPerPage.toString(),
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value)
        )
      });
      
      const { data, error: apiError } = await apiCall(`/api/projects?${queryParams}`);
      
      if (!apiError && data) {
        setProjects(data.projects);
        setPagination(prev => ({
          ...prev,
          totalProjects: data.pagination.totalProjects,
          totalPages: data.pagination.totalPages,
          currentPage: data.pagination.currentPage
        }));
      } else {
        error("Failed to fetch projects");
        setProjects([]);
      }
    } catch (err) {
      error("Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  };

  // Fetch projects when filters or pagination change
  useEffect(() => {
    fetchProjects();
  }, [filters.search, filters.status, filters.priority, pagination.currentPage, pagination.itemsPerPage]);

  const handleUpdateStatus = async (projectId, newStatus) => {
    try {
      const { data, error: apiError } = await apiCall(`/api/projects/${projectId}`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus })
      });
      
      if (!apiError) {
        success("Project status updated successfully");
        fetchProjects();
      } else {
        error(apiError);
      }
    } catch (err) {
      error("Failed to update project status");
    }
  };

  const handleSearch = (searchTerm) => {
    setFilters(prev => ({ ...prev, search: searchTerm }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handleFilter = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
  };

  const handleItemsPerPageChange = (itemsPerPage) => {
    setPagination(prev => ({ 
      ...prev, 
      itemsPerPage, 
      currentPage: 1 
    }));
  };

  const handleCreateProject = () => {
    router.push("/dashboard/create-project");
  };

  if (loading && projects.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">My Projects</h1>
        </div>
        <LoadingSkeleton type="card" count={6} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Projects</h1>
          <p className="mt-2 text-gray-600">View and manage your assigned projects</p>
        </div>
        <button
          onClick={handleCreateProject}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <FaTasks className="mr-2" />
          Create Project
        </button>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100">
              <FaTasks className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Assigned</p>
              <p className="text-2xl font-bold text-gray-900">{pagination.totalProjects}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100">
              <FaTasks className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-gray-900">
                {projects.filter(p => p.status === "in-progress").length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100">
              <FaTasks className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-900">
                {projects.filter(p => p.status === "completed").length}
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Projects Section */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Assigned Projects</h2>
          <div className="flex items-center space-x-2">
            <FaTasks className="text-gray-500" />
            <span className="text-sm text-gray-600">
              {pagination.totalProjects} projects
            </span>
          </div>
        </div>
        
        <SearchFilter 
          onSearch={handleSearch}
          onFilter={handleFilter}
        />
        
        {loading ? (
          <LoadingSkeleton type="card" count={6} />
        ) : projects.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <FaTasks className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">No projects found</h3>
            <p className="mt-2 text-gray-500">
              {filters.search || filters.status || filters.priority
                ? "Try adjusting your search or filters"
                : "You don't have any projects yet"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onUpdateStatus={handleUpdateStatus}
                showActions={true}
              />
            ))}
          </div>
        )}
        
        {projects.length > 0 && (
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalProjects}
            itemsPerPage={pagination.itemsPerPage}
            onPageChange={handlePageChange}
            onItemsPerPageChange={handleItemsPerPageChange}
          />
        )}
      </div>
    </div>
  );
}