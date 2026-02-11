"use client";

import { useAuth } from "@/context/AuthContext";
// import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ClientDashboard() {
    const { user, role, isAuthenticated } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated || role !== "client") {
            router.push("/login");
        }
    }, [isAuthenticated, role, router]);

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">Client Dashboard</h1>
            <p>Welcome, {user?.name}! You have client-level access.</p>
            <div className="mt-6">
                <h2 className="text-xl font-semibold mb-2">Client Features</h2>
                <ul className="list-disc pl-6 space-y-2">
                    <li>View project progress</li>
                    <li>Track deliverables</li>
                    <li>Communicate with team</li>
                    <li>Review project documents</li>
                </ul>
            </div>
        </div>
    );
}