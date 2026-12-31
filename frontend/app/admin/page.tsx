
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
};

export default function AdminPage() {
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);

  async function loadUsers() {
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

    try {
      const response = await fetch(`${API_URL}/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        sessionStorage.clear();
        router.push("/login");
        return;
      }

      if (response.status === 403) {
        router.push("/");
        return;
      }

      if (!response.ok) {
        setMessage("Unable to load users.");
        return;
      }

      const data = await response.json();
      setUsers(data);
    } catch (error) {
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function toggleUserStatus(user: User) {
    const action = user.is_active ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}?`
    );

    if (!confirmed) return;

    const token = sessionStorage.getItem("access_token");

    if (!token) {
      router.push("/login");
      return;
    }

    setUpdatingUserId(user.id);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/admin/users/${user.id}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "Unable to update user.");
        return;
      }

      setMessage(`User ${action}d successfully.`);
      await loadUsers();
    } catch (error) {
      setMessage("Unable to connect to the server.");
    } finally {
      setUpdatingUserId(null);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">

        <h1 className="mb-6 text-3xl font-bold text-gray-800">
          Admin Dashboard
        </h1>

        <div className="mb-6 flex flex-wrap gap-3">
          <button
            onClick={() => router.push("/")}
            className="rounded-lg bg-gray-600 px-4 py-2 text-white hover:bg-gray-700"
          >
            Back to Home
          </button>

          <button
            onClick={() => router.push("/admin/assign-tickets")}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Assign Tickets
          </button>
        </div>

        {message && (
          <p className="mb-4 rounded-lg bg-white p-3 text-gray-700">
            {message}
          </p>
        )}

        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          Manage Users
        </h2>

        {loading ? (
          <p className="text-gray-600">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="text-gray-600">No users found.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg bg-white shadow">
            <table className="w-full border-collapse text-left">
              <thead className="bg-gray-200">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t">
                    <td className="p-3">{user.id}</td>
                    <td className="p-3">{user.name}</td>
                    <td className="p-3">{user.email}</td>
                    <td className="p-3 capitalize">{user.role}</td>

                    <td className="p-3">
                      {user.is_active ? "Active" : "Inactive"}
                    </td>

                    <td className="p-3">
                      <button
                        onClick={() => toggleUserStatus(user)}
                        disabled={updatingUserId === user.id}
                        className={`rounded px-3 py-2 text-white disabled:opacity-50 ${
                          user.is_active
                            ? "bg-red-600 hover:bg-red-700"
                            : "bg-green-600 hover:bg-green-700"
                        }`}
                      >
                        {updatingUserId === user.id
                          ? "Updating..."
                          : user.is_active
                          ? "Deactivate"
                          : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </main>
  );
}
