"use client";
import {useState, useEffect} from "react";
import Link from "next/link";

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
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch = ticket.title.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  useEffect(() => {
    async function loadTickets() {
      try {
        const response = await fetch("http://localhost:8000/tickets");
        const data = await response.json();
        setTickets(data);
      } catch (error) {
        console.error("Error fetching tickets:", error);
      }
    }

    loadTickets();
  }, []);

  return (
    <main>
      <h1>Help Desk</h1>
      <input
        type="text"
        placeholder="Search tickets..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select 
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
      >
        <option value="All">All</option>
        <option value="Open">Open</option>
        <option value="In Progress">In Progress</option>
        <option value="Closed">Closed</option>
      </select>

      <p> You are searching for "{search}" </p>
      <p className="subtitle">Manage your support tickets</p>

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

