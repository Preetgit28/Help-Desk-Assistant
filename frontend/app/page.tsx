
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
  // Filter tickets based on search and status
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch = ticket.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      ticket.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Load tickets from backend
  useEffect(() => {
    async function loadTickets() {
      setUserRole(sessionStorage.getItem("user_role") || "");
      try {
        const token = sessionStorage.getItem("access_token");

        if (!token) {
          window.location.href = "/login";
          return;
        }

        const response = await fetch(
          `${API_URL}/tickets`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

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

  return (
    <main>
      <h1>Help Desk</h1>
      {userRole === "admin" && (
      <Link href="/admin">
        <button>Admin Panel</button>
      </Link>
)}
      <p>
        Logged in as: <strong>{userRole}</strong>
      </p>

      {/* Logout button */}
      <button onClick={handleLogout}>
        Logout
      </button>

      <input
        type="text"
        placeholder="Search tickets..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Status filter */}
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
      >
        <option value="All">All</option>
        <option value="open">Open</option>
        <option value="in_progress">In Progress</option>
        <option value="closed">Closed</option>
      </select>

      <p>You are searching for "{search}"</p>

      <p className="subtitle">
        Manage your support tickets
      </p>

      <Link href="/create-ticket">
        <button>Create New Ticket</button>
      </Link>

      <h2>All Tickets</h2>

      {filteredTickets.length === 0 ? (
        <p>No tickets found.</p>
      ) : (
        filteredTickets.map((ticket) => (
          <Link href={`/${ticket.id}`} key={ticket.id}>
            <div className="ticket">
              <h3>{ticket.title}</h3>
              <p>{ticket.description}</p>
              <p>Status: {ticket.status}</p>
            </div>
          </Link>
        ))
      )}
    </main>
  );
}
