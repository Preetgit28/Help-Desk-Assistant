
"use client";

import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function CreateTicket() {
    const router = useRouter();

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

    try {
      const response = await fetch("http://localhost:8000/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title,
          description: description,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create ticket");
      }

      const data = await response.json();

      console.log("Created Ticket:", data);

      alert("Ticket created successfully!");

      router.push("/");

    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong while creating the ticket.");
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

        <button type="submit">
          Create Ticket
        </button>

      </form>
    </main>
  );
}
