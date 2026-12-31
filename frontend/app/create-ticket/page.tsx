
"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function CreateTicket() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const cleanTitle = title.trim();
    const cleanDescription = description.trim();

    if (!cleanTitle || !cleanDescription) {
      setError("Please enter both a title and description.");
      return;
    }

    if (cleanTitle.length > 100) {
      setError("Ticket title cannot exceed 100 characters.");
      return;
    }

    const token = sessionStorage.getItem("access_token");

    if (!token) {
      router.push("/login");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/tickets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: cleanTitle,
          description: cleanDescription,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          sessionStorage.clear();
          router.push("/login");
          return;
        }

        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || "Failed to create ticket.")
        );
      }

      router.push("/");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while creating the ticket."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              HelpDesk
            </h1>
            <p className="text-xs text-slate-500">
              Ticket management workspace
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            ← Back to Dashboard
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8">
          <p className="text-sm font-medium text-indigo-600">
            Dashboard / Create Ticket
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight">
            Create a new ticket
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Tell us what you're experiencing. Our support team will review
            your request and help you resolve it.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2 sm:p-8">
            <div className="mb-7 border-b border-slate-100 pb-5">
              <h3 className="text-lg font-bold">
                Support request information
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Fill in the details below to submit your ticket.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor="title"
                    className="text-sm font-semibold text-slate-800"
                  >
                    Ticket title
                  </label>

                  <span className="text-xs text-slate-400">
                    {title.length}/100
                  </span>
                </div>

                <input
                  id="title"
                  type="text"
                  name="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={100}
                  placeholder="Example: Unable to access my account"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Write a short title that explains your issue.
                </p>
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Describe your issue
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain what happened, what you were trying to do, and any error messages you received..."
                  rows={7}
                  required
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Include enough information to help the support team
                  understand your problem.
                </p>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => router.push("/")}
                  disabled={loading}
                  className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Creating ticket..." : "Submit Ticket →"}
                </button>
              </div>
            </form>
          </section>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-xl">
                <span>💬</span>
              </div>

              <h3 className="font-bold text-indigo-950">
                Need support?
              </h3>

              <p className="mt-2 text-sm leading-6 text-indigo-800">
                Our team will review your request. You can follow its
                progress and communicate with the team through ticket
                comments.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-slate-900">
                Tips for a better request
              </h3>

              <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
                <li className="flex gap-2">
                  <span className="font-bold text-indigo-600">✓</span>
                  Use a clear and specific title.
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-indigo-600">✓</span>
                  Explain the problem step by step.
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-indigo-600">✓</span>
                  Include any error messages.
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-indigo-600">✓</span>
                  Avoid sharing passwords or private credentials.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
