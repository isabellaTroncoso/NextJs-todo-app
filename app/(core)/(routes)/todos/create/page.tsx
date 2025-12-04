"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/app/_utility/api";

export default function TodoCreatePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError(null); // nollställ error innan submit

  try {
    const res = await apiFetch("/api/todos", {
      method: "POST",
      body: JSON.stringify({ title, description }),
    });
    router.push("/user");
  } catch (err: any) {
    if (err.body?.errors?.length > 0) {
      setError(err.body.errors[0].message);
      return;
    }
    setError(err.message || "Failed to create todo");
  }
};
  

  return (
    <div className="bg-gray-100 min-h-screen p-8 flex justify-center">
      <div className="bg-white p-6 rounded-2xl shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-gray-900">Create Todo</h1>
        {error && (
    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
      {error}
    </div>
  )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full border p-2 rounded text-gray-800"
            required
          />
          <textarea
            placeholder="Description"
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full border p-2 rounded text-gray-800"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Create
          </button>
        </form>
      </div>
    </div>
  );
}

