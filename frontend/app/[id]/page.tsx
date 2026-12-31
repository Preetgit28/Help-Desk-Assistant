
"use client";

import { useParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type Ticket = {
  id: number;
  title: string;
  description: string;
  status?: string;
};

type Comment = {
  id: number;
  content: string;
  ticket_id: number;
  user_id: number;
  user_name: string;
  created_at: string;
};

function TicketDetailsContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");

  // Load ticket details
  useEffect(() => {
    async function loadTicket() {
      try {
        const token = sessionStorage.getItem("access_token");

        const response = await fetch(
          `${API_URL}/tickets/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch ticket details");
        }

        const data = await response.json();
        setTicket(data);

      } catch (error) {
        console.error("Error loading ticket:", error);
      }
    }

    loadTicket();
  }, [id]);

  // Load comments from backend
  async function loadComments() {
    try {
      const token = sessionStorage.getItem("access_token");

      const response = await fetch(
        `${API_URL}/tickets/${id}/comments`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load comments");
      }

      const data = await response.json();
      setComments(data);

    } catch (error) {
      console.error("Error loading comments:", error);
    }
  }

  // Load comments when ticket ID changes
  useEffect(() => {
    loadComments();
  }, [id]);

  // Update ticket status
  async function updateStatus(newStatus: string) {
    try {
      const token = sessionStorage.getItem("access_token");

      const response = await fetch(
        `${API_URL}/tickets/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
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

  // Add a new comment
  async function addComment() {
    if (newComment.trim() === "") {
      alert("Please enter a comment.");
      return;
    }

    try {
      const token = sessionStorage.getItem("access_token");

      const response = await fetch(
        `${API_URL}/tickets/${id}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            content: newComment,
          }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Failed to add comment");
      }

      setNewComment("");

      // Reload comments from database
      await loadComments();

    } catch (error) {
      console.error("Error adding comment:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Could not add comment."
      );
    }
  }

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
        value={ticket.status || "open"}
        onChange={(e) => updateStatus(e.target.value)}
      >
        <option value="open">Open</option>
        <option value="in_progress">In Progress</option>
        <option value="closed">Closed</option>
      </select>

      <h2>Comments</h2>

      {comments.length === 0 ? (
        <p>No comments yet.</p>
      ) : (
        comments.map((comment) => (
          <div key={comment.id}>
            <h3>{comment.user_name}</h3>
            <p>{comment.content}</p>
            <small>
              {new Date(comment.created_at).toLocaleString()}
            </small>
          </div>
        ))
      )}

      <textarea
        placeholder="Write your comment..."
        value={newComment}
        onChange={(e) => setNewComment(e.target.value)}
      />

      <button onClick={addComment}>
        Add Comment
      </button>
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
