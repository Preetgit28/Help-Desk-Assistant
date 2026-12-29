
"use client";

import { useParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";

type Ticket = {
  id: number;
  title: string;
  description: string;
  status?: string;
};

function TicketDetailsContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [newComment, setNewComment] = useState("");
  function addComment() {
  if (newComment.trim() === "") {
    alert("Please enter a comment.");
    return;
  }

  const comment = {
    id: Date.now(),
    author: "Preet",
    message: newComment,
  };

  setComments((previousComments) => [
    ...previousComments,
    comment,
  ]);

  setNewComment("");
}


  const [ticket, setTicket] = useState<Ticket | null>(null);

  const [comments, setComments] = useState([
  {
    id: 1,
    author: "Preet",
    message: "I am still facing the login issue.",
  },
  {
    id: 2,
    author: "Support Team",
    message: "We are investigating the issue.",
  },
]);


  async function updateStatus(newStatus: string) {
    try {
      const response = await fetch(
        `http://localhost:8000/tickets/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update status");
      }

      const updatedTicket = await response.json();

      setTicket(updatedTicket);

      alert("Status updated successfully!");

    } catch (error) {
      console.error("Error updating status:", error);
      alert("Could not update ticket status.");
    }
}

  useEffect(() => {
    async function loadTicket() {
      try {
        const response = await fetch(
          `http://localhost:8000/tickets/${id}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch ticket details");
        }

        const data = await response.json();
        setTicket(data);

      } catch (error) {
        console.error("Error:", error);
      }
    }

    loadTicket();
  }, [id]);

  if (!ticket) {
    return <p>Loading ticket details...</p>;
  }

  return (
    <main>
      <h1>Ticket Details</h1>
      <h2>{ticket.title}</h2>
      <p>Ticket ID: {ticket.id}</p>
      <p>{ticket.description}</p>

      <label>Ticket Status</label>
      <select
        value={ticket.status || "Open"}
        onChange={(e) => updateStatus(e.target.value)}
      >
        <option value="Open">Open</option>
        <option value="In Progress">In Progress</option>
        <option value="Closed">Closed</option>
    </select>
      <h2>Comments</h2>

      {comments.map((comment) => (
        <div key={comment.id}>
          <h3>{comment.author}</h3>
          <p>{comment.message}</p>
        </div>
      ))}
      <textarea
        placeholder="Write your comment..."
        value={newComment}
        onChange={(e) => setNewComment(e.target.value)}
      />
      <button onClick={addComment}>Add Comment</button>
    </main>
  );
}

export default function TicketDetails() {
  return (
    <Suspense fallback={<p>Loading ticket page...</p>}>
      <TicketDetailsContent />
    </Suspense>
  );
}
