"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/app/_utility/api";
import type { Todo, CustomUser } from "@/app/_types/auth";
import Link from "next/link";

export default function UserPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [users, setUsers] = useState<CustomUser[]>([]);
  const [currentUser, setCurrentUser] = useState<CustomUser | null>(null);

  // Hämtar data
  useEffect(() => {
    const fetchData = async () => {
      const me = await apiFetch<CustomUser>("/api/auth/user");
      setCurrentUser(me);
      if (!me) return;

      if (me.roles.includes("USER")) {
        const todosData = await apiFetch<Todo[]>("/api/todos");
        setTodos(todosData ?? []);
      }

      if (me.roles.includes("ADMIN")) {
        const usersData = await apiFetch<CustomUser[]>("/api/admin/users");
        setUsers(usersData ?? []);
      }
    };
    fetchData();
  }, []);
  
  // Toggle todo completed
  const handleToggle = async (id: string) => {
    const updated = await apiFetch<Todo>(`/api/todos/${id}/toggle`, { method: "PATCH" });
    if (updated) setTodos(todos.map(t => t.id === id ? updated : t));
  };

  // Delete todo
  const handleDeleteTodo = async (id: string) => {
    if (!confirm("Delete this todo?")) return;
    await apiFetch(`/api/todos/${id}`, { method: "DELETE" });
    setTodos(todos.filter(t => t.id !== id));
  };

  // Logout
  const handleLogout = async () => {
    await apiFetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  // Admin: make user admin
  const handleMakeAdmin = async (id: string) => {
    await apiFetch(`/api/admin/make-admin/${id}`, { method: "POST" });
    setUsers(users.map(u => u.id === id ? { ...u, roles: [...u.roles, "ADMIN"] } : u));
  };

  // Admin: delete user
const handleDeleteUser = async (id: string) => {
  if (!confirm("Delete this user?")) return;

  try {
    const res = await apiFetch<{ success: boolean; message: string }>(
      `/api/admin/delete-user/${id}`,
      { method: "DELETE" }
    );

    alert(res.message || "User deleted successfully");

    // Uppdatera state om deletion lyckades
    if (res.success) {
      setUsers(users.filter(u => u.id !== id));
    }
  } catch (err: any) {
    // Hantera fel från backend
    if (err.body?.message) {
      alert(err.body.message);
    } else {
      alert(err.message || "Failed to delete user");
    }
  }
};
  

  if (!currentUser) return <div className="p-8">Loading…</div>;
  
  return (
    <div className="bg-gray-100 min-h-screen p-8">
      <div className="flex justify-end mb-4">
        <button className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* USER Todos */}
      {currentUser.roles.includes("USER") && (
        <div className="mb-10 bg-white p-6 rounded-2xl shadow-md">
          <h1 className="text-2xl font-bold mb-6 text-gray-900">Todos for {currentUser.username}</h1>
          <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden mb-6">
            <thead className="bg-gray-200">
              <tr>
                <th className="px-4 py-2 border border-gray-300 text-gray-900">Done</th>
                <th className="px-4 py-2 border border-gray-300 text-gray-900">Title</th>
                <th className="px-4 py-2 border border-gray-300 text-gray-900">Description</th>
                <th className="px-4 py-2 border border-gray-300 text-gray-900">Edit</th>
                <th className="px-4 py-2 border border-gray-300 text-gray-900">Delete</th>
              </tr>
            </thead>
            <tbody>
              {todos.map(todo => (
                <tr key={todo.id} className="bg-white hover:bg-gray-50">
                  <td className="px-4 py-2 border border-gray-300 text-gray-800 text-center">
                    <input type="checkbox" checked={todo.completed} onChange={() => handleToggle(todo.id)} />
                  </td>
                  <td className="px-4 py-2 border border-gray-300 text-gray-800">{todo.title}</td>
                  <td className="px-4 py-2 border border-gray-300 text-gray-800">{todo.description}</td>
                  <td className="px-4 py-2 border border-gray-300 text-center">
                    <Link href={`/todos/edit?id=${todo.id}`} className="text-blue-600 hover:underline">Edit</Link>
                  </td>
                  <td className="px-4 py-2 border border-gray-300 text-center">
                    <button onClick={() => handleDeleteTodo(todo.id)} className="text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Link href="/todos/create" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Create new Todo
          </Link>
        </div>
      )}

      {/* ADMIN Dashboard */}
      {currentUser.roles.includes("ADMIN") && (
        <div className="mt-10 bg-white p-6 rounded-2xl shadow-md">
          <h1 className="text-2xl font-bold mb-6 text-gray-900">Admin Dashboard</h1>
          <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden mb-6">
            <thead className="bg-gray-200">
              <tr>
                <th className="px-4 py-2 border border-gray-300 text-gray-900">Username</th>
                <th className="px-4 py-2 border border-gray-300 text-gray-900">Roles</th>
                <th className="px-4 py-2 border border-gray-300 text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} className="bg-white hover:bg-gray-50">
                  <td className="px-4 py-2 border border-gray-300 text-gray-800">{user.username}</td>
                  <td className="px-4 py-2 border border-gray-300 text-gray-800">{user.roles.join(", ")}</td>
                  <td className="px-4 py-2 border border-gray-300 text-center">
                    {!user.roles.includes("ADMIN") && (
                      <button onClick={() => handleMakeAdmin(user.id)} className="text-green-600 hover:underline mr-2">Make Admin</button>
                    )}
                    {user.id !== currentUser.id && (
                      <button onClick={() => handleDeleteUser(user.id)} className="text-red-600 hover:underline">Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}


