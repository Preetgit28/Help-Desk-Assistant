
"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function CreateTicket() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const title = String(formData.get("title") || "").trim();
    const description = String(formData.get("description") || "").trim();

    if (!title || !description) {
      alert("Please enter both title and description.");
      return;
    }

    // Get login token
    const token = sessionStorage.getItem("access_token");

    if (!token) {
      alert("Please login first.");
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
          title: title,
          description: description,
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
            : JSON.stringify(data.detail || "Failed to create ticket")
        );
      }

      console.log("Created Ticket:", data);

      alert("Ticket created successfully!");

      router.push("/");

    } catch (error) {
      console.error("Ticket creation error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong while creating the ticket."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Create New Ticket</h1>

      <p>Submit a new support request.</p>

      <form onSubmit={handleSubmit}>

        <label>Ticket Title</label>

        <input
          type="text"
          name="title"
          maxLength={100}
          placeholder="Enter ticket title"
          required
        />

        <label>Description</label>

        <textarea
          name="description"
          placeholder="Describe your issue..."
          rows={5}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating Ticket..." : "Create Ticket"}
        </button>

      </form>
    </main>
  );
}
