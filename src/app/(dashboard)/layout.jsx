"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  FaHome,
  FaUser,
  FaProjectDiagram,
  FaChartBar,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaPlus
} from "react-icons/fa";
import Link from "next/link";

export default function DashboardLayout({ children }) {
  const { isAuthenticated, loading, user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login");
    }
  }, [loading, isAuthenticated, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const getNavItems = () => {
    const baseItems = [
      { name: "Dashboard", href: `/dashboard/${user.role}`, icon: FaHome },
      { name: "Profile", href: "/dashboard/profile", icon: FaUser }
    ];

    if (user.role === "admin") {
      return [
        ...baseItems,
        { name: "All Projects", href: "/dashboard/admin", icon: FaProjectDiagram },
        { name: "Create Project", href: "/dashboard/create-project", icon: FaPlus },
        { name: "Analytics", href: "/dashboard/admin#analytics", icon: FaChartBar }
      ];
    } else if (user.role === "employee") {
      return [
        ...baseItems,
        { name: "My Projects", href: "/dashboard/employee", icon: FaProjectDiagram },
        { name: "Create Project", href: "/dashboard/create-project", icon: FaPlus }
      ];
    } else {
      return [
        ...baseItems,
        { name: "My Projects", href: "/dashboard/client", icon: FaProjectDiagram }
      ];
    }
  };

  const navItems = getNavItems();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  // Enhanced active link detection for nested routes
  const isActiveLink = (href) => {
    if (href === `/dashboard/${user.role}`) {
      return pathname === href || pathname.startsWith(`/dashboard/${user.role}/`);
    }
    return pathname === href;
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
          <div className="flex items-center">
            <div className="bg-blue-500 text-white p-2 rounded-lg mr-3">
              <FaProjectDiagram className="h-6 w-6" />
            </div>
            <Link href="/" className="text-xl font-bold text-gray-800">ProjectPulse</Link>
          </div>
          <button
            className="lg:hidden text-gray-500 hover:text-gray-700"
            onClick={() => setSidebarOpen(false)}
          >
            <FaTimes className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-5 px-2">
          <div className="space-y-1">
            {navItems.map((item) => {
              const isActive = isActiveLink(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${isActive
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
            <div className="flex items-center mb-4 p-3 bg-gray-50 rounded-lg">
              <div className="bg-gray-200 rounded-full w-10 h-10 flex items-center justify-center mr-3">
                <span className="text-gray-700 font-medium">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {user?.role}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center px-4 py-3 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <FaSignOutAlt className="mr-3 h-5 w-5" />
              Logout
            </button>
          </div>
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-0">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center justify-between p-4 bg-white shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-500 hover:text-gray-700"
          >
            <FaBars className="h-6 w-6" />
          </button>
          <h1 className="text-lg font-semibold text-gray-800">ProjectPulse</h1>
          <div className="w-6"></div> {/* Spacer for alignment */}
        </div>

        {/* Main content area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}