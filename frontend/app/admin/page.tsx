
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
};

export default function AdminPage() {
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Load users from backend
  async function loadUsers() {
    const token = sessionStorage.getItem("access_token");
    const role = sessionStorage.getItem("user_role");

    if (!token) {
      router.push("/login");
      return;
    }

    if (role !== "admin") {
      router.push("/");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        sessionStorage.clear();
        router.push("/login");
        return;
      }

      if (response.status === 403) {
        router.push("/");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load users.");
      }

      const data = await response.json();
      setUsers(data);
      setMessage("");
    } catch (error) {
      console.error("Error loading users:", error);
      setMessage("Unable to load users. Please try again.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  // Activate or deactivate a user
  async function toggleUserStatus(user: User) {
    const action = user.is_active ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}?`
    );

    if (!confirmed) return;

    const token = sessionStorage.getItem("access_token");

    if (!token) {
      router.push("/login");
      return;
    }

    setUpdatingUserId(user.id);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/admin/users/${user.id}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to update user.");
      }

      setMessage(`User ${action}d successfully.`);
      setMessageType("success");

      await loadUsers();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to connect to the server."
      );
      setMessageType("error");
    } finally {
      setUpdatingUserId(null);
    }
  }

  // User statistics
  const totalUsers = users.length;

  const activeUsers = users.filter(
    (user) => user.is_active
  ).length;

  const inactiveUsers = users.filter(
    (user) => !user.is_active
  ).length;

  const agentUsers = users.filter(
    (user) => user.role === "agent"
  ).length;

  // Search and filter users
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());

    const matchesRole =
      roleFilter === "All" || user.role === roleFilter;

    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Active" && user.is_active) ||
      (statusFilter === "Inactive" && !user.is_active);

    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-6 md:flex md:flex-col">

          <Link href="/" className="mb-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
              H
            </div>

            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Help Desk
              </h1>
              <p className="text-xs text-slate-500">
                Support Management
              </p>
            </div>
          </Link>

          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-2">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 transition hover:bg-slate-100"
            >
              <span>▦</span>
              Dashboard
            </Link>

            <Link
              href="/admin"
              className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 font-semibold text-indigo-700"
            >
              <span>⚙</span>
              Manage Users
            </Link>

            <Link
              href="/admin/assign-tickets"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 transition hover:bg-slate-100"
            >
              <span>↗</span>
              Assign Tickets
            </Link>
          </nav>

          <div className="mt-auto rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              Logged in as
            </p>

            <p className="mt-1 font-semibold text-slate-800">
              Administrator
            </p>

            <p className="text-xs text-indigo-600">
              Admin
            </p>

            <button
              onClick={() => {
                sessionStorage.removeItem("access_token");
                sessionStorage.removeItem("user_role");
                sessionStorage.removeItem("user_name");
                router.push("/login");
              }}
              className="mt-4 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">

          {/* Header */}
          <header className="flex flex-col gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-8 md:flex-row md:items-center md:justify-between">

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white md:hidden">
                H
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Admin Dashboard
                </h2>

                <p className="text-sm text-slate-500">
                  Manage users and control account access.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={loadUsers}
                disabled={loading}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                {loading ? "Refreshing..." : "↻ Refresh"}
              </button>

              <Link
                href="/admin/assign-tickets"
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Assign Tickets
              </Link>

              <Link
                href="/"
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Back to Home
              </Link>
            </div>
          </header>

          {/* Dashboard Body */}
          <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">

            {/* Overview */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                User Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Monitor user accounts and their access status.
              </p>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Total Users
                </p>

                <h3 className="mt-3 text-3xl font-bold text-slate-900">
                  {totalUsers}
                </h3>

                <p className="mt-2 text-xs text-slate-400">
                  All registered accounts
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Active Users
                </p>

                <h3 className="mt-3 text-3xl font-bold text-emerald-600">
                  {activeUsers}
                </h3>

                <p className="mt-2 text-xs text-slate-400">
                  Accounts with access
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Inactive Users
                </p>

                <h3 className="mt-3 text-3xl font-bold text-red-600">
                  {inactiveUsers}
                </h3>

                <p className="mt-2 text-xs text-slate-400">
                  Accounts without access
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Agents
                </p>

                <h3 className="mt-3 text-3xl font-bold text-indigo-600">
                  {agentUsers}
                </h3>

                <p className="mt-2 text-xs text-slate-400">
                  Registered support agents
                </p>
              </div>

            </section>

            {/* Manage Users */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              {/* Heading */}
              <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Manage Users
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    View accounts and manage user access.
                  </p>
                </div>

                <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
                  {filteredUsers.length} users
                </span>
              </div>

              {/* Message */}
              {message && (
                <div
                  className={`mx-5 mt-5 rounded-lg p-3 text-sm ${
                    messageType === "success"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}
                  role="status"
                >
                  {message}
                </div>
              )}

              {/* Search and Filters */}
              <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row">

                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="All">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="agent">Agent</option>
                  <option value="customer">Customer</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>

              </div>

              {/* Users Table */}
              <div className="overflow-x-auto">

                {loading ? (
                  <div className="p-12 text-center text-sm text-slate-500">
                    Loading users...
                  </div>
                ) : users.length === 0 ? (
                  <div className="p-12 text-center text-sm text-slate-500">
                    No users available.
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="p-12 text-center text-sm text-slate-500">
                    No users match your search or filters.
                  </div>
                ) : (
                  <table className="w-full min-w-[750px] text-left">

                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-4 font-semibold">User</th>
                        <th className="px-5 py-4 font-semibold">Email</th>
                        <th className="px-5 py-4 font-semibold">Role</th>
                        <th className="px-5 py-4 font-semibold">Status</th>
                        <th className="px-5 py-4 text-right font-semibold">Action</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">

                      {filteredUsers.map((user) => (
                        <tr
                          key={user.id}
                          className="transition hover:bg-slate-50"
                        >

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">

                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 font-bold uppercase text-indigo-600">
                                {user.name.charAt(0)}
                              </div>

                              <div>
                                <p className="font-semibold text-slate-800">
                                  {user.name}
                                </p>

                                <p className="text-xs text-slate-400">
                                  ID: {user.id}
                                </p>
                              </div>

                            </div>
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-600">
                            {user.email}
                          </td>

                          <td className="px-5 py-4">
                            <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold capitalize text-slate-700">
                              {user.role}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                user.is_active
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-red-50 text-red-700"
                              }`}
                            >
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  user.is_active
                                    ? "bg-emerald-500"
                                    : "bg-red-500"
                                }`}
                              />

                              {user.is_active ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-right">
                            <button
                              onClick={() => toggleUserStatus(user)}
                              disabled={
                                updatingUserId === user.id ||
                                loading
                              }
                              className={`rounded-lg px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                user.is_active
                                  ? "border border-red-200 bg-white text-red-600 hover:bg-red-50"
                                  : "border border-emerald-200 bg-white text-emerald-600 hover:bg-emerald-50"
                              }`}
                            >
                              {updatingUserId === user.id
                                ? "Updating..."
                                : user.is_active
                                ? "Deactivate"
                                : "Activate"}
                            </button>
                          </td>

                        </tr>
                      ))}

                    </tbody>
                  </table>
                )}

              </div>

              {/* Table Footer */}
              {!loading && users.length > 0 && (
                <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
                  Showing {filteredUsers.length} of {totalUsers} users
                </div>
              )}

            </section>

            <footer className="pb-4 text-center text-xs text-slate-400">
              Help Desk Assistant · Administration Panel
            </footer>

          </div>
        </main>
      </div>
    </div>
  );
}
