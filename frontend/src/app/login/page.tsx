"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import API from "@/services/api";

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const res = await API.post("/auth/login", form);

    // 🔐 Store token
    localStorage.setItem("token", res.data.token);

    // 👤 Store user info (IMPORTANT)
    localStorage.setItem(
      "user",
      JSON.stringify({
        id: res.data._id,
        name: res.data.name,
        role: res.data.role,
      })
    );

    router.push("/dashboard");
  } catch (err: any) {
    alert(err.response?.data?.message || "Login failed");
  }
};

  return (
    <div className="flex h-screen items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="w-96 space-y-4 rounded border p-6"
      >
        <h2 className="text-xl font-bold">Login</h2>

        <input
          name="email"
          placeholder="Email"
          onChange={handleChange}
          className="w-full border p-2"
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          onChange={handleChange}
          className="w-full border p-2"
          required
        />

        <button className="w-full bg-black p-2 text-white">
          Login
        </button>
      </form>
    </div>
  );
}
