"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiFetch } from "@/app/_utility/api";
import type { Todo } from "@/app/_types/auth";

export default function TodoEditPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const todoId = searchParams.get("id");

  const [todo, setTodo] = useState<Todo | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  

  useEffect(() => {
    if (!todoId) return;
    const fetchTodo = async () => {
      try {
        const data = await apiFetch<Todo>(`/api/todos/${todoId}`);
        if (data) {
          setTodo(data);
          setTitle(data.title);
          setDescription(data.description ?? "");
        }
      } catch (err: any) {
        setError(err.body?.errors?.[0]?.message || err.message || "Failed to fetch todo");
      }
    };
    fetchTodo();
  }, [todoId]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!todoId) return;

    try {
      const res = await apiFetch(`/api/todos/${todoId}`, {
        method: "PUT",
        body: JSON.stringify({ title, description }),
      });
      router.push("/user");
    } catch (err: any) {
      if (err.body?.errors?.length > 0) {
        setError(err.body.errors[0].message);
        return;
      }
      setError(err.message || "Failed to update todo");
    }
  };

  if (!todo) return <div className="p-8">Loading…</div>;

  return (
    <div className="bg-gray-100 min-h-screen p-8 flex justify-center">
      <div className="bg-white p-6 rounded-2xl shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-gray-900">Edit Todo</h1>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleUpdate} className="space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border p-2 rounded text-gray-800"
            required
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border p-2 rounded text-gray-800"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Update
          </button>
        </form>
      </div>
    </div>
  );
}


