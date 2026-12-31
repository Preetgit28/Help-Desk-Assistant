
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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
  const [message, setMessage] = useState("");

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

        if (ticketResponse.status === 401) {
          sessionStorage.removeItem("access_token");
          sessionStorage.removeItem("user_role");
          sessionStorage.removeItem("user_name");
          router.push("/login");
          return;
        }

        if (ticketResponse.status === 403 || agentResponse.status === 403) {
          setMessage("You are not authorized to access this page.");
          return;
        }

        if (!ticketResponse.ok || !agentResponse.ok) {
          throw new Error("Failed to load tickets or agents.");
        }

        const ticketData = await ticketResponse.json();
        const agentData = await agentResponse.json();

        setTickets(ticketData);
        setAgents(agentData);

      } catch (error) {
        console.error("Error loading data:", error);
        setMessage("Unable to load tickets and agents.");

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
      return;
    }

    try {
      setMessage("");

      const token = sessionStorage.getItem("access_token");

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

    } catch (error) {
      console.error("Assignment error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-6xl mx-auto">

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">
              Ticket Assignment
            </h1>

            <p className="text-gray-600 mt-2">
              Assign support tickets to available agents.
            </p>
          </div>

          <button
            onClick={() => router.push("/admin")}
            className="bg-gray-700 text-white px-4 py-2 rounded-lg"
          >
            Back to Admin
          </button>
        </div>

        {message && (
          <p className="mb-4 text-blue-700">
            {message}
          </p>
        )}

        {loading ? (
          <p>Loading tickets and agents...</p>
        ) : tickets.length === 0 ? (
          <p>No tickets available.</p>
        ) : (

          <div className="space-y-4">

            {tickets.map((ticket) => (

              <div
                key={ticket.id}
                className="bg-white rounded-xl shadow p-5"
              >

                <h2 className="text-xl font-bold">
                  {ticket.title}
                </h2>

                <p className="text-gray-600 mt-2">
                  {ticket.description}
                </p>

                <p className="mt-2">
                  Status: {ticket.status}
                </p>

                <p className="mt-2">
                  Assigned Agent ID: {ticket.assigned_to ?? "Not assigned"}
                </p>

                <div className="flex flex-wrap gap-3 mt-4">

                  <select
                    value={selectedAgents[ticket.id] || ""}
                    onChange={(e) =>
                      setSelectedAgents((previous) => ({
                        ...previous,
                        [ticket.id]: e.target.value,
                      }))
                    }
                    className="border rounded-lg p-2"
                  >
                    <option value="">Select an agent</option>

                    {agents.map((agent) => (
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
                    disabled={agents.length === 0}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                  >
                    Assign Ticket
                  </button>

                </div>

              </div>

            ))}

          </div>
        )}

      </div>

    </main>
  );
}
