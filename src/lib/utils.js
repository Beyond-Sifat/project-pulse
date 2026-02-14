export const apiCall = async (url, options = {}) => {
    const token = localStorage.getItem("token");

    const defaultOptions = {
        headers: {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` }),
            ...options.headers
        }
    };

    const config = {
        ...defaultOptions,
        ...options
    };

    try {
        const response = await fetch(url, config);
        // ✅ FIX: safe JSON parsing
        let data = null;
        try {
            data = await response.json();
        } catch {
            data = null;
        }


        if (!response.ok) {
            throw new Error(data.message || "API request failed");
        }

        return { data, error: null };
    } catch (error) {
        return { data: null, error: error.message };
    }
};

export const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
};

export const formatDateTime = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
};

export const getPriorityClass = (priority) => {
    switch (priority) {
        case "high": return "text-red-600 bg-red-100";
        case "medium": return "text-yellow-600 bg-yellow-100";
        case "low": return "text-green-600 bg-green-100";
        default: return "text-gray-600 bg-gray-100";
    }
};

export const getStatusClass = (status) => {
    switch (status) {
        case "completed": return "text-green-600 bg-green-100";
        case "in-progress": return "text-blue-600 bg-blue-100";
        case "pending": return "text-gray-600 bg-gray-100";
        default: return "text-gray-600 bg-gray-100";
    }
};