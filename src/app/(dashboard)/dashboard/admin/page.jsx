"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { SearchFilter } from "@/components/ui/SearchFilter";
import { Pagination } from "@/components/ui/Pagination";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ConfirmationModal } from "@/components/modals/ConfirmationModal";
import { ProjectStatusChart } from "@/components/charts/ProjectStatusChart";
import { PriorityChart } from "@/components/charts/PriorityChart";
import { apiCall } from "@/lib/utils";
import { FaPlus, FaTasks } from "react-icons/fa";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { success, error } = useToast();
  const router = useRouter();

  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProjects: 0,
    itemsPerPage: 10
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    assignedTo: ""
  });


  // Fetch employees for assignment dropdown
  useEffect(() => {
    let isMounted = true;

    const fetchEmployees = async () => {
      try {
        const { data, error: apiError } = await apiCall("/api/users/employees");
        if (isMounted && !apiError && data) {
          setEmployees(data.employees || []);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Failed to fetch employees:", err);
        }
      }
    };

    fetchEmployees();

    return () => {
      isMounted = false;
    };
  }, []);

  const fetchProjects = async () => {
    let isMounted = true;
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

      if (isMounted && !apiError && data) {
        setProjects(data.projects);
        setPagination(prev => ({
          ...prev,
          totalProjects: data.pagination.totalProjects,
          totalPages: data.pagination.totalPages,
          currentPage: data.pagination.currentPage
        }));
      } else if (isMounted) {
        error("Failed to fetch projects");
        setProjects([]);
      }
    } catch (err) {
      if (isMounted) {
        error("Failed to fetch projects");
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }

    return () => {
      isMounted = false;
    };
  };

  // Fetch projects when filters or pagination change
  useEffect(() => {
    fetchProjects();
  }, [searchTerm, filters]);


  // Fetch analytics
  useEffect(() => {
    fetchAnalytics();
  }, []);

  // Memoize chart data to prevent unnecessary re-renders
  const chartStatusData = useMemo(() =>
    analytics?.charts?.statusDistribution || [],
    [analytics?.charts?.statusDistribution]
  );

  const chartPriorityData = useMemo(() =>
    analytics?.charts?.priorityDistribution || [],
    [analytics?.charts?.priorityDistribution]
  );

  const fetchAnalytics = async () => {
    let isMounted = true;
    const { data, error: apiError } = await apiCall("/api/analytics/projects");
    if (isMounted && !apiError && data) {
      setAnalytics(data);
    }

    return () => {
      isMounted = false;
    };
  };

  const handleUpdateProject = async (projectId, projectData) => {
    try {
      const { data, error: apiError } = await apiCall(`/api/projects/${projectId}`, {
        method: "PUT",
        body: JSON.stringify(projectData)
      });

      if (!apiError) {
        success("Project updated successfully");
        fetchProjects();
        fetchAnalytics();
      } else {
        error(apiError);
      }
    } catch (err) {
      error("Failed to update project");
    }
  };

  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (id) => {
    if (!id) return;

    try {
      setIsDeleting(true);

      const { data, error: apiError } = await apiCall(`/api/projects/${id}`, {
        method: "DELETE"
      });

      if (apiError) {
        throw new Error(apiError);
      }


      setProjects(prev => prev.filter(p => p._id !== id));

      setShowDeleteModal(false);
      setProjectToDelete(null);

      success("Project deleted successfully");

    } catch (err) {
      console.error(err);
      error(err.message || "Delete failed");
    } finally {
      setIsDeleting(false);
    }
  };






  const handleSearch = useCallback((term) => {
    setSearchTerm(term);
  }, []);

  const handleFilter = useCallback((filters) => {
    setFilters(filters);
  }, []);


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
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="mt-2 text-gray-600">Manage all projects and view analytics</p>
          </div>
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
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-2 text-gray-600">Manage all projects and view analytics</p>
        </div>
        <button
          onClick={handleCreateProject}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <FaPlus className="mr-2" />
          Create Project
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100">
              <FaTasks className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Projects</p>
              <p className="text-2xl font-bold text-gray-900">{pagination.totalProjects}</p>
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
            <div className="p-3 rounded-full bg-gray-100">
              <FaTasks className="h-6 w-6 text-gray-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-900">
                {projects.filter(p => p.status === "pending").length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="analytics">
        <ProjectStatusChart data={chartStatusData} />
        <PriorityChart data={chartPriorityData} />
      </div>

      {/* Projects Section */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">All Projects</h2>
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
          employees={employees}
          showEmployeeFilter={true}
        />


        {loading ? (
          <LoadingSkeleton type="card" count={6} />
        ) : projects.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <FaTasks className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">No projects found</h3>
            <p className="mt-2 text-gray-500">
              {filters.search || filters.status || filters.priority || filters.assignedTo
                ? "Try adjusting your search or filters"
                : "Get started by creating your first project"}
            </p>
            {!filters.search && !filters.status && !filters.priority && !filters.assignedTo && (
              <button
                onClick={handleCreateProject}
                className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                <FaPlus className="mr-2" />
                Create Project
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onEdit={(project) => router.push(`/dashboard/create-project?edit=${project._id}`)}
                // ✅ FIX: ensure state updates correctly
                onDelete={(projectId) => {
                  setProjectToDelete(projectId);
                  setShowDeleteModal(true);
                }}


                onUpdateStatus={handleUpdateProject}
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

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setProjectToDelete(null);
        }}
        onConfirm={() => handleDelete(projectToDelete)}
        isDeleting={isDeleting}
        title="Delete Project"
        message="Are you sure you want to delete this project? This action cannot be undone."
        confirmText="Delete"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />

    </div>
  );
}