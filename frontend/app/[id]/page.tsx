
"use client";

import { useParams, useRouter } from "next/navigation";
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
  const router = useRouter();
  const id = params.id;

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [addingComment, setAddingComment] = useState(false);
  const [error, setError] = useState("");
  const [commentError, setCommentError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadTicket() {
      try {
        const token = sessionStorage.getItem("access_token");

        if (!token) {
          router.push("/login");
          return;
        }

        const response = await fetch(`${API_URL}/tickets/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Unable to load ticket details.");
        }

        const data = await response.json();
        setTicket(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadTicket();
  }, [id, router]);

  async function loadComments() {
    setCommentsLoading(true);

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
        throw new Error("Unable to load comments.");
      }

      const data = await response.json();
      setComments(data);
    } catch (err) {
      setCommentError(
        err instanceof Error ? err.message : "Could not load comments."
      );
    } finally {
      setCommentsLoading(false);
    }
  }

  useEffect(() => {
    loadComments();
  }, [id]);

  async function updateStatus(newStatus: string) {
    if (!ticket || newStatus === ticket.status) return;

    setUpdatingStatus(true);
    setSuccess("");
    setError("");

    try {
      const token = sessionStorage.getItem("access_token");

      const response = await fetch(`${API_URL}/tickets/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Could not update ticket status.");
      }

      const updatedTicket = await response.json();
      setTicket(updatedTicket);
      setSuccess("Ticket status updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function addComment() {
    if (!newComment.trim()) {
      setCommentError("Please write a comment first.");
      return;
    }

    setAddingComment(true);
    setCommentError("");
    setSuccess("");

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
            content: newComment.trim(),
          }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Failed to add comment.");
      }

      setNewComment("");
      setSuccess("Comment added successfully.");
      await loadComments();
    } catch (err) {
      setCommentError(
        err instanceof Error ? err.message : "Could not add comment."
      );
    } finally {
      setAddingComment(false);
    }
  }

  function getStatusStyle(status?: string) {
    switch (status) {
      case "closed":
        return "bg-emerald-100 text-emerald-700";
      case "in_progress":
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-blue-100 text-blue-700";
    }
  }

  function formatStatus(status?: string) {
    if (!status) return "Open";

    return status
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-medium text-slate-500">
          Loading ticket details...
        </p>
      </div>
    );
  }

  if (error && !ticket) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Unable to open ticket
          </h2>
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!ticket) return null;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              HelpDesk
            </h1>
            <p className="text-xs text-slate-500">
              Ticket management workspace
            </p>
          </div>

          <button
            onClick={() => router.push("/")}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            ← Back to Dashboard
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-8">
          <p className="text-sm font-medium text-indigo-600">
            Dashboard / Tickets / #{ticket.id}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">
                Ticket Details
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View ticket information and communicate with your support team.
              </p>
            </div>

            <span
              className={`rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(ticket.status)}`}
            >
              {formatStatus(ticket.status)}
            </span>
          </div>
        </div>

        {success && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        )}

        {error && ticket && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Ticket #{ticket.id}
                  </p>
                  <h3 className="mt-2 text-xl font-bold">
                    {ticket.title}
                  </h3>
                </div>

                <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                  Support Request
                </span>
              </div>

              <div className="pt-5">
                <h4 className="text-sm font-semibold text-slate-800">
                  Description
                </h4>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                  {ticket.description}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold">Comments</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Conversation about this ticket
                  </p>
                </div>

                <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
                  {comments.length}
                </span>
              </div>

              <div className="space-y-5">
                {commentsLoading ? (
                  <p className="text-sm text-slate-500">
                    Loading comments...
                  </p>
                ) : commentError && comments.length === 0 ? (
                  <p className="text-sm text-red-600">{commentError}</p>
                ) : comments.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
                    <p className="font-medium text-slate-700">
                      No comments yet
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Start the conversation by adding a comment below.
                    </p>
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div
                      key={comment.id}
                      className="flex gap-3 border-b border-slate-100 pb-5 last:border-0 last:pb-0"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                        {comment.user_name?.charAt(0).toUpperCase() || "U"}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-semibold text-slate-900">
                            {comment.user_name}
                          </h4>
                          <span className="text-xs text-slate-400">
                            {new Date(comment.created_at).toLocaleString()}
                          </span>
                        </div>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                          {comment.content}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Add a comment
                </label>

                <textarea
                  placeholder="Write your message here..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={4}
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />

                {commentError && (
                  <p className="mt-2 text-sm text-red-600">
                    {commentError}
                  </p>
                )}

                <div className="mt-3 flex justify-end">
                  <button
                    onClick={addComment}
                    disabled={addingComment || !newComment.trim()}
                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {addingComment ? "Posting..." : "Post Comment"}
                  </button>
                </div>
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold">Ticket Status</h3>
              <p className="mt-1 text-sm text-slate-500">
                Update the current ticket status.
              </p>

              <label className="mb-2 mt-5 block text-sm font-semibold text-slate-700">
                Current status
              </label>

              <select
                value={ticket.status || "open"}
                disabled={updatingStatus}
                onChange={(e) => updateStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 disabled:opacity-60"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="closed">Closed</option>
              </select>

              {updatingStatus && (
                <p className="mt-2 text-xs text-indigo-600">
                  Updating status...
                </p>
              )}

              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Ticket reference
                </p>
                <p className="mt-1 text-lg font-bold text-slate-800">
                  #{ticket.id}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-6">
              <h3 className="font-bold text-indigo-900">
                Need help?
              </h3>
              <p className="mt-2 text-sm leading-6 text-indigo-800">
                Use the comments section to communicate with your support team
                and share additional information about this request.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function TicketDetails() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="text-sm text-slate-500">
            Loading ticket page...
          </p>
        </div>
      }
    >
      <TicketDetailsContent />
    </Suspense>
  );
}
