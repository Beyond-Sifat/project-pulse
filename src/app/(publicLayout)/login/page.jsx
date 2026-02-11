"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
// import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const router = useRouter();
    const { login, setLoading } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.message || "Login failed");
                return;
            }

            // Save user in AuthContext along with the token
            login({
                ...data.user,
                token: data.token
            });

            // Role-based redirect
            if (data.user.role === "admin") {
                router.push("/dashboard/admin");
            } else if (data.user.role === "employee") {
                router.push("/dashboard/employee");
            } else {
                router.push("/dashboard/client");
            }
        } catch (err) {
            console.error(err);
            alert("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[70vh]">
            <form className="w-full max-w-md bg-white shadow-md rounded-lg p-6" onSubmit={handleSubmit}>

                <h2 className="text-2xl font-semibold mb-6 text-center">
                    Login to ProjectPulse
                </h2>

                <div className="mb-4">
                    <label className="block mb-1 text-sm font-medium">Email</label>
                    <input
                        type="email"
                        required
                        className="w-full border px-3 py-2 rounded-md"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="mb-4">
                    <label className="block mb-1 text-sm font-medium">Password</label>
                    <input
                        type="password"
                        required
                        className="w-full border px-3 py-2 rounded-md"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
                <button  className="w-full bg-slate-900 text-white py-2 rounded-md hover:bg-slate-800" type="submit">Login</button>
                
                <div className="mt-4 text-center text-sm">
                    <span className="text-gray-600"> Don&apos;t have an account?{" "} </span>
                    <a href="/register" className="text-blue-600 hover:underline">
                        Register here
                    </a>
                </div>
            </form>
        </div>
    );
}





