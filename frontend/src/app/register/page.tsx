"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import API from "@/services/api";

export default function Register() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const res = await API.post("/auth/register", form);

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
    console.error(err);
    alert(err.response?.data?.message || "Registration failed");
  }
};


  return (
    <div className="flex h-screen items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="w-96 space-y-4 rounded border p-6"
      >
        <h2 className="text-xl font-bold">Register</h2>

        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          className="w-full border p-2"
          required
        />

        <input
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          className="w-full border p-2"
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          className="w-full border p-2"
          required
        />

        <label className="block text-sm font-medium">Role</label>
        <select
          name="role"
          value={form.role}
          onChange={handleChange}
          className="w-full border p-2"
          aria-label="Role selection"
        >
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
        </select>

        {/* 🚨 type="submit" is IMPORTANT */}
        <button type="submit" className="w-full bg-black p-2 text-white">
          Register
        </button>
      </form>
    </div>
  );
}
