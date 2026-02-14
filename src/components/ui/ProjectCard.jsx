import { format } from "date-fns";
import { FaUser, FaCalendar, FaFlag, FaTasks } from "react-icons/fa";

const getPriorityColor = (priority) => {
    switch (priority) {
        case "high": return "bg-red-100 text-red-800";
        case "medium": return "bg-yellow-100 text-yellow-800";
        case "low": return "bg-green-100 text-green-800";
        default: return "bg-gray-100 text-gray-800";
    }
};

const getStatusColor = (status) => {
    switch (status) {
        case "completed": return "bg-green-500";
        case "in-progress": return "bg-blue-500";
        case "pending": return "bg-gray-500";
        default: return "bg-gray-500";
    }
};

export const ProjectCard = ({
    project,
    onEdit,
    onDelete,
    onUpdateStatus,
    showActions = true
}) => {
    return (
        <div className="bg-white rounded-lg shadow hover:shadow-md transition-shadow duration-200 overflow-hidden">
            <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-gray-900 truncate flex-1 mr-2">
                        {project.title}
                    </h3>
                    <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(project.priority)}`}>
                            {project.priority}
                        </span>
                        <div className={`w-3 h-3 rounded-full ${getStatusColor(project.status)}`}></div>
                    </div>
                </div>

                {project.description && (
                    <p className="text-gray-600 mb-4 line-clamp-2">
                        {project.description}
                    </p>
                )}

                <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-500">
                        <FaTasks className="mr-2" />
                        <span className="capitalize">{project.status.replace("-", " ")}</span>
                    </div>

                    {project.deadline && (
                        <div className="flex items-center text-sm text-gray-500">
                            <FaCalendar className="mr-2" />
                            <span>Due: {format(new Date(project.deadline), "MMM dd, yyyy")}</span>
                        </div>
                    )}

                    {project.assignedTo && (
                        <div className="flex items-center text-sm text-gray-500">
                            <FaUser className="mr-2" />
                            <span>Assigned to: {project.assignedTo.name}</span>
                        </div>
                    )}

                    <div className="flex items-center text-sm text-gray-500">
                        <FaUser className="mr-2" />
                        <span>Created by: {project.createdBy.name}</span>
                    </div>
                </div>

                <div className="text-xs text-gray-400">
                    Created: {format(new Date(project.createdAt), "MMM dd, yyyy")}
                </div>

                {showActions && (
                    <div className="flex space-x-2 mt-4 pt-4 border-t border-gray-100">
                        {onEdit && (
                            <button
                                onClick={() => onEdit(project)}
                                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded text-sm font-medium transition-colors"
                            >
                                Edit
                            </button>
                        )}

                        {onUpdateStatus && project.status !== "completed" && (
                            <button
                                onClick={() => {
                                    const nextStatus = project.status === "pending" ? "in-progress" : "completed";
                                    // ✅ FIX: API expects object not string
                                    onUpdateStatus(project._id, { status: nextStatus });

                                }}
                                className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded text-sm font-medium transition-colors"
                            >
                                {project.status === "pending" ? "Start" : "Complete"}
                            </button>
                        )}

                        {onDelete && (
                            <button
                                onClick={() => onDelete(project._id)}
                                className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded text-sm font-medium transition-colors"
                            >
                                Delete
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};