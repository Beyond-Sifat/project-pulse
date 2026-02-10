"use client";

import { createContext, useContext, useState, useEffect } from "react";

// 1. Create context
const AuthContext = createContext(null);

// 2. AuthProvider component
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    // user = { id, name, role }

    const [loading, setLoading] = useState(true);

    // Check for existing token and user data on initial load
    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
            try {
                const parsedUser = JSON.parse(userData);
                setUser(parsedUser);
            } catch (error) {
                console.error('Error parsing user data from localStorage:', error);
                // Clear invalid data if parsing fails
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
        }
        
        // Set loading to false after checking storage
        setLoading(false);
    }, []);

    // login = called after successful API login
    const login = (userData) => {
        setUser(userData);
        // Persist user data and token to localStorage
        localStorage.setItem('user', JSON.stringify(userData));
        // If a token is provided in userData or separately, store it
        if (userData.token) {
            localStorage.setItem('token', userData.token);
        }
    };

    // logout = clears auth state
    const logout = () => {
        setUser(null);
        // Clear persisted data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                role: user?.role || null,
                isAuthenticated: !!user,
                loading,
                setLoading,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// 3. Custom hook to consume auth
export const useAuth = () => {
    return useContext(AuthContext);
};
