"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import API from "@/services/api";

type User = {
  id: string;
  name: string;
  role: "teacher" | "student";
};

type Classroom = {
  _id: string;
  title: string;
  description: string;
  classCode: string;
};

export default function Dashboard() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [joinCode, setJoinCode] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!storedUser || !token) {
      router.push("/login");
      return;
    }

    setUser(JSON.parse(storedUser));
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const res = await API.get("/classrooms/my");
      setClasses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const createClass = async () => {
    try {
      await API.post("/classrooms", { title, description });
      setTitle("");
      setDescription("");
      fetchClasses();
    } catch (err: any) {
      alert(err.response?.data?.message || "Error creating class");
    }
  };

  const joinClass = async () => {
    try {
      await API.post("/classrooms/join", { classCode: joinCode });
      setJoinCode("");
      fetchClasses();
    } catch (err: any) {
      alert(err.response?.data?.message || "Invalid class code");
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="mb-6 text-2xl font-bold">
        Welcome {user.name} ({user.role})
      </h1>

      {/* TEACHER SECTION */}
      {user.role === "teacher" && (
        <div className="mb-8 rounded bg-white p-6 shadow">
          <h2 className="mb-4 text-lg font-semibold">
            Create New Class
          </h2>

          <input
            placeholder="Class Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mb-3 w-full rounded border p-2"
          />

          <input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mb-3 w-full rounded border p-2"
          />

          <button
            onClick={createClass}
            className="rounded bg-green-600 px-4 py-2 text-white"
          >
            Create Class
          </button>
        </div>
      )}

      {/* STUDENT SECTION */}
      {user.role === "student" && (
        <div className="mb-8 rounded bg-white p-6 shadow">
          <h2 className="mb-4 text-lg font-semibold">
            Join Class
          </h2>

          <input
            placeholder="Enter Class Code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            className="mb-3 w-full rounded border p-2"
          />

          <button
            onClick={joinClass}
            className="rounded bg-blue-600 px-4 py-2 text-white"
          >
            Join
          </button>
        </div>
      )}

      {/* CLASS LIST */}
      <div className="rounded bg-white p-6 shadow">
        <h2 className="mb-4 text-lg font-semibold">
          My Classes
        </h2>

        {classes.length === 0 && (
          <p className="text-gray-500">
            No classes yet
          </p>
        )}

        <div className="space-y-3">
          {classes.map((c) => (
            <div
              key={c._id}
              className="cursor-pointer rounded border p-3 hover:bg-gray-50"
              onClick={() => router.push(`/classroom/${c._id}`)}
            >
              <h3 className="font-semibold">{c.title}</h3>
              <p className="text-sm text-gray-500">
                {c.description}
              </p>

              {user.role === "teacher" && (
                <p className="mt-1 text-xs text-gray-400">
                  Class Code: {c.classCode}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}