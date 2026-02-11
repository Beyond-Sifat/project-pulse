"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function EmployeeDashboard() {
    const { user, role, isAuthenticated } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated || role !== "employee") {
            router.push("/login");
        }
    }, [isAuthenticated, role, router]);

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">Employee Dashboard</h1>
            <p>Welcome, {user?.name}! You have employee-level access.</p>
            <div className="mt-6">
                <h2 className="text-xl font-semibold mb-2">Employee Features</h2>
                <ul className="list-disc pl-6 space-y-2">
                    <li>View assigned tasks</li>
                    <li>Update task status</li>
                    <li>Submit reports</li>
                    <li>Access team calendar</li>
                </ul>
            </div>
        </div>
    );
}