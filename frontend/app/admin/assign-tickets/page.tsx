
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type Ticket = {
  id: number;
  title: string;
  description: string;
  status: string;
  assigned_to: number | null;
};

type Agent = {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
};

export default function AssignTicketsPage() {
  const router = useRouter();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedAgents, setSelectedAgents] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [assigningTicketId, setAssigningTicketId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [assignmentFilter, setAssignmentFilter] = useState("All");

  // Load tickets and agents
  useEffect(() => {
    async function loadData() {
      try {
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

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [ticketResponse, agentResponse] = await Promise.all([
          fetch(`${API_URL}/tickets`, { headers }),
          fetch(`${API_URL}/admin/agents`, { headers }),
        ]);

        if (
          ticketResponse.status === 401 ||
          agentResponse.status === 401
        ) {
          sessionStorage.removeItem("access_token");
          sessionStorage.removeItem("user_role");
          sessionStorage.removeItem("user_name");
          router.push("/login");
          return;
        }

        if (
          ticketResponse.status === 403 ||
          agentResponse.status === 403
        ) {
          setMessage("You are not authorized to access this page.");
          setMessageType("error");
          return;
        }

        if (!ticketResponse.ok || !agentResponse.ok) {
          throw new Error("Failed to load tickets or agents.");
        }

        const [ticketData, agentData] = await Promise.all([
          ticketResponse.json(),
          agentResponse.json(),
        ]);

        setTickets(ticketData);
        setAgents(agentData);
      } catch (error) {
        console.error("Error loading data:", error);
        setMessage("Unable to load tickets and agents.");
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [router]);

  // Assign ticket to an agent
  async function assignTicket(ticketId: number) {
    const agentId = selectedAgents[ticketId];

    if (!agentId) {
      setMessage("Please select an agent first.");
      setMessageType("error");
      return;
    }

    const token = sessionStorage.getItem("access_token");

    if (!token) {
      router.push("/login");
      return;
    }

    setAssigningTicketId(ticketId);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/tickets/${ticketId}/assign?agent_id=${agentId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Ticket assignment failed.");
      }

      setTickets((previousTickets) =>
        previousTickets.map((ticket) =>
          ticket.id === ticketId
            ? { ...ticket, assigned_to: Number(agentId) }
            : ticket
        )
      );

      setMessage("Ticket assigned successfully!");
      setMessageType("success");
    } catch (error) {
      console.error("Assignment error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
      setMessageType("error");
    } finally {
      setAssigningTicketId(null);
    }
  }

  // Statistics
  const totalTickets = tickets.length;

  const assignedTickets = tickets.filter(
    (ticket) => ticket.assigned_to !== null
  ).length;

  const unassignedTickets = totalTickets - assignedTickets;

  const activeAgents = agents.filter(
    (agent) => agent.is_active
  ).length;

  // Search and filtering
  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesSearch =
        ticket.title.toLowerCase().includes(search.toLowerCase()) ||
        ticket.description.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || ticket.status === statusFilter;

      const matchesAssignment =
        assignmentFilter === "All" ||
        (assignmentFilter === "Assigned" && ticket.assigned_to !== null) ||
        (assignmentFilter === "Unassigned" && ticket.assigned_to === null);

      return matchesSearch && matchesStatus && matchesAssignment;
    });
  }, [tickets, search, statusFilter, assignmentFilter]);

  function getStatusStyle(status: string) {
    switch (status) {
      case "open":
        return "bg-blue-50 text-blue-700";

      case "in_progress":
        return "bg-amber-50 text-amber-700";

      case "closed":
        return "bg-emerald-50 text-emerald-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  }

  function getStatusLabel(status: string) {
    switch (status) {
      case "in_progress":
        return "In Progress";
      case "open":
        return "Open";
      case "closed":
        return "Closed";
      default:
        return status;
    }
  }

  function getAssignedAgent(ticket: Ticket) {
    return agents.find((agent) => agent.id === ticket.assigned_to);
  }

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
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 transition hover:bg-slate-100"
            >
              <span>⚙</span>
              Manage Users
            </Link>

            <Link
              href="/admin/assign-tickets"
              className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 font-semibold text-indigo-700"
            >
              <span>↗</span>
              Assign Tickets
            </Link>
          </nav>

          <div className="mt-auto rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Logged in as</p>
            <p className="mt-1 font-semibold text-slate-800">
              Administrator
            </p>
            <p className="text-xs text-indigo-600">Admin</p>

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
                  Ticket Assignment
                </h2>
                <p className="text-sm text-slate-500">
                  Assign support tickets to your agents.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => router.push("/admin")}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Back to Admin
              </button>

              <button
                onClick={() => window.location.reload()}
                disabled={loading}
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                ↻ Refresh
              </button>
            </div>
          </header>

          {/* Dashboard Content */}
          <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">

            <section>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Assignment Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Monitor ticket distribution and manage agent assignments.
              </p>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Total Tickets
                </p>
                <h3 className="mt-3 text-3xl font-bold text-slate-900">
                  {totalTickets}
                </h3>
                <p className="mt-2 text-xs text-slate-400">
                  All support requests
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Assigned Tickets
                </p>
                <h3 className="mt-3 text-3xl font-bold text-emerald-600">
                  {assignedTickets}
                </h3>
                <p className="mt-2 text-xs text-slate-400">
                  Tickets with an agent
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Unassigned Tickets
                </p>
                <h3 className="mt-3 text-3xl font-bold text-amber-600">
                  {unassignedTickets}
                </h3>
                <p className="mt-2 text-xs text-slate-400">
                  Waiting for assignment
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Active Agents
                </p>
                <h3 className="mt-3 text-3xl font-bold text-indigo-600">
                  {activeAgents}
                </h3>
                <p className="mt-2 text-xs text-slate-400">
                  Available active accounts
                </p>
              </div>

            </section>

            {/* Assignment Message */}
            {message && (
              <div
                role="status"
                className={`rounded-xl p-4 text-sm font-medium ${
                  messageType === "success"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {message}
              </div>
            )}

            {/* Tickets */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Manage Assignments
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Select an agent to assign each support ticket.
                  </p>
                </div>

                <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
                  {filteredTickets.length} tickets
                </span>
              </div>

              {/* Search and Filters */}
              <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row">

                <input
                  type="text"
                  placeholder="Search tickets..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="All">All Statuses</option>
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="closed">Closed</option>
                </select>

                <select
                  value={assignmentFilter}
                  onChange={(e) => setAssignmentFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="All">All Assignments</option>
                  <option value="Assigned">Assigned</option>
                  <option value="Unassigned">Unassigned</option>
                </select>

              </div>

              {/* Ticket Cards */}
              <div className="space-y-4 p-5">

                {loading ? (
                  <div className="py-12 text-center text-sm text-slate-500">
                    Loading tickets and agents...
                  </div>
                ) : tickets.length === 0 ? (
                  <div className="py-12 text-center text-sm text-slate-500">
                    No tickets available.
                  </div>
                ) : filteredTickets.length === 0 ? (
                  <div className="py-12 text-center text-sm text-slate-500">
                    No tickets match your filters.
                  </div>
                ) : (
                  filteredTickets.map((ticket) => {
                    const assignedAgent = getAssignedAgent(ticket);

                    return (
                      <div
                        key={ticket.id}
                        className="rounded-xl border border-slate-200 p-5 transition hover:border-indigo-200 hover:shadow-sm"
                      >

                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">

                          <div className="min-w-0 flex-1">

                            <div className="flex flex-wrap items-center gap-3">
                              <h3 className="text-base font-bold text-slate-900">
                                {ticket.title}
                              </h3>

                              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(ticket.status)}`}>
                                {getStatusLabel(ticket.status)}
                              </span>
                            </div>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                              {ticket.description}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400">
                              <span>Ticket #{ticket.id}</span>

                              <span>
                                {assignedAgent
                                  ? `Assigned to: ${assignedAgent.name}`
                                  : ticket.assigned_to
                                  ? `Assigned to agent #${ticket.assigned_to}`
                                  : "Not assigned yet"}
                              </span>
                            </div>

                          </div>

                          <div className="w-full rounded-xl bg-slate-50 p-4 lg:w-80">

                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Select Support Agent
                            </label>

                            <select
                              value={selectedAgents[ticket.id] || ""}
                              onChange={(e) =>
                                setSelectedAgents((previous) => ({
                                  ...previous,
                                  [ticket.id]: e.target.value,
                                }))
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            >
                              <option value="">
                                Choose an agent
                              </option>

                              {agents
                                .filter((agent) => agent.is_active)
                                .map((agent) => (
                                  <option
                                    key={agent.id}
                                    value={agent.id}
                                  >
                                    {agent.name} ({agent.email})
                                  </option>
                                ))}
                            </select>

                            <button
                              onClick={() => assignTicket(ticket.id)}
                              disabled={
                                assigningTicketId === ticket.id ||
                                loading ||
                                !agents.some((agent) => agent.is_active)
                              }
                              className="mt-3 w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {assigningTicketId === ticket.id
                                ? "Assigning..."
                                : "Assign Ticket"}
                            </button>

                            {agents.filter((agent) => agent.is_active).length === 0 && (
                              <p className="mt-2 text-xs text-red-500">
                                No active agents available.
                              </p>
                            )}

                          </div>

                        </div>

                      </div>
                    );
                  })
                )}

              </div>

              <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
                Showing {filteredTickets.length} of {totalTickets} tickets
              </div>

            </section>

            <footer className="pb-4 text-center text-xs text-slate-400">
              Help Desk Assistant · Ticket Assignment
            </footer>

          </div>
        </main>
      </div>
    </div>
  );
}
