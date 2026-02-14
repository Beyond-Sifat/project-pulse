"use client";

import { createContext, useContext, useState } from "react";

const ToastContext = createContext();

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return context;
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const addToast = (message, type = "info") => {
        const id = Date.now();
        const newToast = { id, message, type };
        
        setToasts(prev => [...prev, newToast]);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            removeToast(id);
        }, 5000);
    };

    const removeToast = (id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    };

    const showToast = {
        success: (message) => addToast(message, "success"),
        error: (message) => addToast(message, "error"),
        info: (message) => addToast(message, "info"),
        warning: (message) => addToast(message, "warning")
    };

    return (
        <ToastContext.Provider value={showToast}>
            {children}
            <div className="fixed top-4 right-4 z-50 space-y-2">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        className={`
                            px-6 py-4 rounded-lg shadow-lg transform transition-all duration-300
                            ${toast.type === "success" ? "bg-green-500 text-white" :
                              toast.type === "error" ? "bg-red-500 text-white" :
                              toast.type === "warning" ? "bg-yellow-500 text-black" :
                              "bg-blue-500 text-white"}
                            flex items-center justify-between
                        `}
                    >
                        <span className="font-medium">{toast.message}</span>
                        <button
                            onClick={() => removeToast(toast.id)}
                            className="ml-4 text-white hover:text-gray-200 font-bold"
                        >
                            ×
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};