// "use client";

// import { useAuth } from "@/context/AuthContext";
// import Link from "next/link";
// // import { useAuth } from "@/context/AuthContext";
// import { useRouter } from "next/navigation";
// import { useEffect } from "react";

// export default function DashboardLayout({ children }) {
//     const { isAuthenticated, loading } = useAuth();
//     const router = useRouter();

//     useEffect(() => {
//         if (!loading && !isAuthenticated) {
//             router.push('/login');
//         }
//     }, [isAuthenticated, loading, router]);

//     // Show loading state while checking auth
//     if (loading) {
//         return (
//             <div className="flex items-center justify-center min-h-screen">
//                 <div className="text-xl">Loading dashboard...</div>
//             </div>
//         );
//     }

//     // Don't render anything if not authenticated (redirect effect will handle navigation)
//     if (!isAuthenticated) {
//         return null;
//     }

//     // This layout will render the dashboard content with a basic structure
//     // Individual pages handle their own role-specific auth checks

//     return (
//         <div className="min-h-screen bg-gray-50">
//             <header className="bg-white shadow">
//                 <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
//                     <h1 className="text-2xl font-bold text-gray-900">ProjectPulse Dashboard</h1>
//                     <nav>
//                         <Link href="/dashboard/admin" className="mr-4 text-blue-600 hover:text-blue-800">Admin</Link>
//                         <Link href="/dashboard/employee" className="mr-4 text-blue-600 hover:text-blue-800">Employee</Link>
//                         <Link href="/dashboard/client" className="mr-4 text-blue-600 hover:text-blue-800">Client</Link>
//                         <Link href="/" className="text-gray-600 hover:text-gray-800">Home</Link>
//                     </nav>
//                 </div>
//             </header>
//             <main>
//                 {children}
//             </main>
//         </div>
//     );
// }