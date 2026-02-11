"use client";

import { useAuth } from "@/context/AuthContext";
// import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AdminDashboard() {
    const { user, role, isAuthenticated } = useAuth();
    const router = useRouter();

    useEffect(() => {
        // if (!isAuthenticated || role !== "admin") {
        //     router.push("/login");
        // }
    }, [isAuthenticated, role, router]);

    return <h1 className="text-2xl font-bold">Admin Dashboard</h1>;
}
