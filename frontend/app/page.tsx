
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type Ticket = {
  id: number;
  title: string;
  description: string;
  status?: string;
};

export default function Home() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [userRole, setUserRole] = useState("");
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load tickets from backend
  useEffect(() => {
    async function loadTickets() {
      setUserRole(sessionStorage.getItem("user_role") || "");
      setUserName(sessionStorage.getItem("user_name") || "");

      try {
        const token = sessionStorage.getItem("access_token");

        if (!token) {
          window.location.href = "/login";
          return;
        }

        const response = await fetch(`${API_URL}/tickets`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          sessionStorage.removeItem("access_token");
          sessionStorage.removeItem("user_role");
          sessionStorage.removeItem("user_name");

          window.location.href = "/login";
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to fetch tickets");
        }

        const data = await response.json();
        setTickets(data);
      } catch (error) {
        console.error("Error fetching tickets:", error);
        setError("Unable to load tickets. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadTickets();
  }, []);

  // Logout function
  async function handleLogout() {
    try {
      const token = sessionStorage.getItem("access_token");

      await fetch(`${API_URL}/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      sessionStorage.removeItem("access_token");
      sessionStorage.removeItem("user_role");
      sessionStorage.removeItem("user_name");

      window.location.href = "/login";
    }
  }

  // Search and status filtering
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.title.toLowerCase().includes(search.toLowerCase()) ||
      ticket.description.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      ticket.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Dashboard statistics
  const totalTickets = tickets.length;

  const openTickets = tickets.filter(
    (ticket) => ticket.status === "open"
  ).length;

  const inProgressTickets = tickets.filter(
    (ticket) => ticket.status === "in_progress"
  ).length;

  const closedTickets = tickets.filter(
    (ticket) => ticket.status === "closed"
  ).length;

  // Status badge styling
  function getStatusStyle(status?: string) {
    switch (status) {
      case "open":
        return "bg-blue-50 text-blue-700 ring-blue-200";

      case "in_progress":
        return "bg-amber-50 text-amber-700 ring-amber-200";

      case "closed":
        return "bg-emerald-50 text-emerald-700 ring-emerald-200";

      default:
        return "bg-gray-100 text-gray-600 ring-gray-200";
    }
  }

  function getStatusLabel(status?: string) {
    switch (status) {
      case "in_progress":
        return "In Progress";

      case "open":
        return "Open";

      case "closed":
        return "Closed";

      default:
        return status || "Unknown";
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Main layout */}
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
              className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 font-semibold text-indigo-700"
            >
              <span>▦</span>
              Dashboard
            </Link>

            <Link
              href="/create-ticket"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600"
            >
              <span>＋</span>
              Create Ticket
            </Link>

            {userRole === "admin" && (
              <Link
                href="/admin"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600"
              >
                <span>⚙</span>
                Admin Panel
              </Link>
            )}

          </nav>

          <div className="mt-auto rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              Logged in as
            </p>

            <p className="mt-1 truncate font-semibold capitalize text-slate-800">
              {userName || userRole || "User"}
            </p>

            <p className="text-xs capitalize text-indigo-600">
              {userRole}
            </p>

            <button
              onClick={handleLogout}
              className="mt-4 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1">

          {/* Header */}
          <header className="flex flex-col gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-8 md:flex-row md:items-center md:justify-between">

            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white md:hidden">
                  H
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Dashboard
                  </h2>

                  <p className="text-sm text-slate-500">
                    Welcome back, {userName || userRole || "User"}!
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">

              {userRole === "admin" && (
                <Link
                  href="/admin"
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 md:hidden"
                >
                  Admin Panel
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 md:hidden"
              >
                Logout
              </button>

              <Link
                href="/create-ticket"
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                + Create Ticket
              </Link>

            </div>
          </header>

          {/* Dashboard content */}
          <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">

            {/* Page introduction */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Track and manage your support tickets in one place.
              </p>
            </section>

            {/* Statistics cards */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Total Tickets
                </p>

                <div className="mt-3 flex items-end justify-between">
                  <h3 className="text-3xl font-bold text-slate-900">
                    {totalTickets}
                  </h3>

                  <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xl text-indigo-600">
                    ▦
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Open Tickets
                </p>

                <div className="mt-3 flex items-end justify-between">
                  <h3 className="text-3xl font-bold text-slate-900">
                    {openTickets}
                  </h3>

                  <span className="rounded-lg bg-blue-50 px-3 py-2 text-xl text-blue-600">
                    ○
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  In Progress
                </p>

                <div className="mt-3 flex items-end justify-between">
                  <h3 className="text-3xl font-bold text-slate-900">
                    {inProgressTickets}
                  </h3>

                  <span className="rounded-lg bg-amber-50 px-3 py-2 text-xl text-amber-600">
                    ◷
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Closed Tickets
                </p>

                <div className="mt-3 flex items-end justify-between">
                  <h3 className="text-3xl font-bold text-slate-900">
                    {closedTickets}
                  </h3>

                  <span className="rounded-lg bg-emerald-50 px-3 py-2 text-xl text-emerald-600">
                    ✓
                  </span>
                </div>
              </div>

            </section>

            {/* Tickets section */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              {/* Section heading */}
              <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    All Tickets
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    View and manage your support requests.
                  </p>
                </div>

                <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
                  {filteredTickets.length} tickets
                </span>

              </div>

              {/* Search and filter */}
              <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row">

                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search tickets by title or description..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="All">All Statuses</option>
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="closed">Closed</option>
                </select>

              </div>

              {/* Ticket list */}
              <div className="p-5">

                {loading ? (
                  <div className="py-12 text-center">
                    <p className="text-sm text-slate-500">
                      Loading tickets...
                    </p>
                  </div>
                ) : error ? (
                  <div className="rounded-xl bg-red-50 p-5 text-center text-sm text-red-600">
                    {error}
                  </div>
                ) : filteredTickets.length === 0 ? (
                  <div className="py-12 text-center">

                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl text-slate-400">
                      ▦
                    </div>

                    <h3 className="font-semibold text-slate-800">
                      No tickets found
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Try changing your search or status filter.
                    </p>

                    <Link
                      href="/create-ticket"
                      className="mt-5 inline-block rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      Create Your First Ticket
                    </Link>

                  </div>
                ) : (
                  <div className="space-y-3">

                    {filteredTickets.map((ticket) => (
                      <Link
                        href={`/${ticket.id}`}
                        key={ticket.id}
                        className="block rounded-xl border border-slate-200 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/30 hover:shadow-sm sm:p-5"
                      >

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                          <div className="min-w-0">
                            <h3 className="font-semibold text-slate-900 transition hover:text-indigo-600">
                              {ticket.title}
                            </h3>

                            <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                              {ticket.description}
                            </p>

                            <p className="mt-2 text-xs font-medium text-slate-400">
                              Ticket #{ticket.id}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">

                            <span
                              className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(ticket.status)}`}
                            >
                              {getStatusLabel(ticket.status)}
                            </span>

                            <span className="text-sm font-medium text-indigo-600">
                              View details →
                            </span>

                          </div>

                        </div>

                      </Link>
                    ))}

                  </div>
                )}

              </div>

            </section>

            {/* Footer */}
            <footer className="pb-4 text-center text-xs text-slate-400">
              Help Desk Assistant · Support Management System
            </footer>

          </div>
        </main>
      </div>
    </div>
  );
}
