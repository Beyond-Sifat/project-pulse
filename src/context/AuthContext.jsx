"use client";

import { createContext, useContext, useState } from "react";

// 1. Create context
const AuthContext = createContext(null);

// 2. AuthProvider component
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    // user = { id, name, role }

    const [loading, setLoading] = useState(false);

    // login = called after successful API login
    const login = (userData) => {
        setUser(userData);
    };

    // logout = clears auth state
    const logout = () => {
        setUser(null);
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
