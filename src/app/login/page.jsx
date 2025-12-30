"use client";

import { useState } from "react";

const LoginPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        // API call will be added later
        console.log({ email, password });
    };

    return (
        <div className="flex items-center justify-center min-h-[70vh]">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md bg-white shadow-md rounded-lg p-6"
            >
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
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>

                <div className="mb-6">
                    <label className="block mb-1 text-sm font-medium">Password</label>
                    <input
                        type="password"
                        required
                        className="w-full border px-3 py-2 rounded-md"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <button
                    type="submit"
                    className="w-full bg-slate-900 text-white py-2 rounded-md hover:bg-slate-800"
                >
                    Login
                </button>
            </form>
        </div>
    );
};

export default LoginPage;
