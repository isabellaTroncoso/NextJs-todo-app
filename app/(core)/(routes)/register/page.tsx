"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/app/_utility/api";
import type { RegisterRequest } from "@/app/_types/auth";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const router = useRouter();

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setSuccess(false);

    const payload: RegisterRequest = { username, password };

    const res = await apiFetch<{ success?: boolean; message?: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!res) {
      setError("Registration failed (server or network).");
      return;
    }

    if ((res as any).success === false) {
      setError((res as any).message ?? "Registration failed");
      return;
    }

    setSuccess(true);
    // Redirect to login after short delay
    setTimeout(() => router.push("/login"), 800); // or router.push("/login")
  };
  
  return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-md w-full max-w-md space-y-5">
        <h2 className="text-2xl font-bold text-center text-gray-800">Register</h2>

        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-center">{error}</div>}
        {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded text-center">Registered! Redirecting to login...</div>}
        
        <div>
          <label className="block text-gray-700 font-medium mb-1">Username</label>
          <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
        </div>
        
        <div>
          <label className="block text-gray-700 font-medium mb-1">Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
        </div>

        <button type="submit" className="w-full bg-green-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-green-700 transition">Register</button>
      </form>
    </div>
  );
}

