"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/app/_utility/api";
import type { LoginRequest, AuthResponse } from "@/app/_types/auth";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const router = useRouter();

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setSuccess(false);

    const payload: LoginRequest = { username, password };

    const res = await apiFetch<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!res) {
      setError("Login failed (network or server error).");
      return;
    }

    // api returns token + username on success; if res.message exists show it
    if ((res as any).message) {
      // sometimes register returns message etc.
    }
    
    setSuccess(true);
    // Redirect to user todos (match your flow)
    router.push("/user"); // adjust route if different; simpler: "/user"
  };

  return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-md w-full max-w-md space-y-5">
        <h2 className="text-2xl font-bold text-center text-gray-800">Sign in</h2>

        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-center">{error}</div>}
        {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded text-center">Logged in!</div>}

        <div>
          <label htmlFor="username" className="block text-gray-700 font-medium mb-1">Username</label>
          <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} type="text"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
        </div>

        <div>
          <label htmlFor="password" className="block text-gray-700 font-medium mb-1">Password</label>
          <input id="password" value={password} onChange={(e) => setPassword(e.target.value)} type="password"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
        </div>

        <div className="flex items-center">
          <input id="remember" type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="mr-2" />
          <label htmlFor="remember" className="text-gray-700 text-sm">Remember me</label>
        </div>

        <div>
          <button type="submit" className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition">Login</button>
        </div>

        <p className="text-center text-sm text-gray-500">
          Don’t have an account? <a href="/register" className="text-blue-600 hover:underline">Register here</a>
        </p>
      </form>
    </div>
  );
}

