"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { connectSocket } from "@/services/socket";
import API from "@/services/api";

type User = {
  id: string;
  name: string;
  role: "teacher" | "student";
};

type Message = {
  type?: "SYSTEM" | "CHAT";
  userId?: string;
  name?: string;
  message?: string;
  fileUrl?: string;
  fileName?: string;
  fileType?: "pdf";
  createdAt?: string;
};

export default function ClassroomPage() {
  const { id: classId } = useParams();
  const router = useRouter();
  const socketRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [chatLocked, setChatLocked] = useState(false);
  const [students, setStudents] = useState<User[]>([]);

  /* ---------------- INIT ---------------- */
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!storedUser || !token) {
      router.push("/login");
      return;
    }

    const parsedUser: User = JSON.parse(storedUser);
    setUser(parsedUser);

    const socket = connectSocket(token);
    socketRef.current = socket;

    socket.emit("joinClass", { classId });

    socket.on("receiveMessage", (msg: Message) => {
      setMessages((prev) => [...prev, { ...msg, type: "CHAT" }]);
    });

    socket.on("studentsUpdate", (list: User[]) => {
      setStudents(list.filter((u) => u.role === "student"));
    });

    socket.on("systemMessage", (msg: Message) => {
      setMessages((prev) => [...prev, { ...msg, type: "SYSTEM" }]);
    });

    socket.on("chatLocked", (locked: boolean) => {
      setChatLocked(locked);
    });

    socket.on("error", (msg: string) => {
      alert(msg);
    });

    socket.on("kicked", () => {
      alert("You were removed from the class by the teacher");
      socket.disconnect();
      router.push("/dashboard");
    });

    return () => {
      socket.disconnect();
    };
  }, [classId, router]);

  /* ---------------- AUTO SCROLL ---------------- */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!user) return null;

  /* ---------------- ACTIONS ---------------- */
  const sendMessage = () => {
    if (!input.trim() || chatLocked) return;

    socketRef.current.emit("sendMessage", {
      classId,
      message: input,
    });

    setInput("");
  };

  const raiseHand = () => {
    socketRef.current.emit("raiseHand", { classId });
  };

  const muteStudent = (studentId: string) => {
    socketRef.current.emit("muteStudent", { classId, studentId });
  };

  const unmuteStudent = (studentId: string) => {
    socketRef.current.emit("unmuteStudent", { classId, studentId });
  };

  const kickStudent = (studentId: string) => {
    if (!confirm("Kick this student from class?")) return;
    socketRef.current.emit("kickStudent", { studentId });
  };

  const lockChat = () => {
    socketRef.current.emit("lockChat", { classId });
  };

  const unlockChat = () => {
    socketRef.current.emit("unlockChat", { classId });
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    const res = await API.post("/upload", formData);

    socketRef.current.emit("sendFile", {
      classId,
      fileUrl: res.data.fileUrl,
      fileName: res.data.fileName,
    });

    e.target.value = "";
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="flex h-screen flex-col bg-gradient-to-br from-gray-100 to-gray-200">

      {/* HEADER */}
      <div className="flex items-center justify-between bg-white px-6 py-4 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold">
            Virtual Classroom
          </h1>
          <p className="text-sm text-gray-500">
            {user.name} ({user.role})
          </p>
        </div>

        {user.role === "teacher" && (
          <div className="flex gap-2">
            <button
              onClick={lockChat}
              className="rounded-md bg-red-500 px-3 py-1 text-white hover:bg-red-600 transition"
            >
              Lock
            </button>
            <button
              onClick={unlockChat}
              className="rounded-md bg-green-500 px-3 py-1 text-white hover:bg-green-600 transition"
            >
              Unlock
            </button>
          </div>
        )}
      </div>

      {/* TEACHER PANEL */}
      {user.role === "teacher" && (
        <div className="bg-white px-6 py-3 shadow-sm border-t">
          <h2 className="mb-3 text-sm font-semibold">
            Students in Class
          </h2>

          {students.length === 0 ? (
            <p className="text-sm text-gray-500">
              No students joined yet
            </p>
          ) : (
            <div className="space-y-2">
              {students.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-lg bg-gray-50 p-3 shadow-sm"
                >
                  <span className="text-sm font-medium">
                    {s.name}
                  </span>

                  <div className="flex gap-2">
                    <button
                      onClick={() => muteStudent(s.id)}
                      className="rounded-md bg-yellow-500 px-3 py-1 text-xs text-white hover:bg-yellow-600 transition"
                    >
                      Mute
                    </button>

                    <button
                      onClick={() => unmuteStudent(s.id)}
                      className="rounded-md bg-green-500 px-3 py-1 text-xs text-white hover:bg-green-600 transition"
                    >
                      Unmute
                    </button>

                    <button
                      onClick={() => kickStudent(s.id)}
                      className="rounded-md bg-red-500 px-3 py-1 text-xs text-white hover:bg-red-600 transition"
                    >
                      Kick
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CHAT AREA */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((m, i) => {
          if (m.type === "SYSTEM") {
            return (
              <div
                key={i}
                className="text-center text-xs text-blue-600"
              >
                {m.message}
              </div>
            );
          }

          const isMe = m.userId === user.id;

          if (m.fileType === "pdf") {
            return (
              <div
                key={i}
                className={`flex ${isMe ? "justify-end" : "justify-start"}`}
              >
                <div className="max-w-sm rounded-2xl bg-blue-100 px-4 py-2 shadow-sm">
                  📄 {m.fileName}
                  <a
                    href={m.fileUrl}
                    target="_blank"
                    className="block text-blue-600 underline text-sm"
                  >
                    Download
                  </a>
                </div>
              </div>
            );
          }

          return (
            <div
              key={i}
              className={`flex ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-sm rounded-2xl px-4 py-2 shadow-sm ${
                  isMe
                    ? "bg-green-500 text-white rounded-br-none"
                    : "bg-white text-gray-800 rounded-bl-none"
                }`}
              >
                {!isMe && (
                  <p className="text-xs font-semibold mb-1">
                    {m.name}
                  </p>
                )}
                {m.message}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* INPUT BAR */}
      <div className="border-t bg-white px-6 py-3 shadow-inner">
        {user.role === "student" && (
          <button
            onClick={raiseHand}
            className="mb-2 rounded-md bg-yellow-400 px-3 py-1 text-sm hover:bg-yellow-500 transition"
          >
            ✋ Raise Hand
          </button>
        )}

        <div className="flex items-center gap-3">
          <label htmlFor="fileInput" className="cursor-pointer text-xl">
            📎
          </label>

          <input
            id="fileInput"
            type="file"
            accept="application/pdf"
            onChange={handleFileUpload}
            className="hidden"
          />

          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={chatLocked && user.role === "student"}
            placeholder={
              chatLocked
                ? "Chat locked by teacher"
                : "Type a message"
            }
            className="flex-1 rounded-full border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
          />

          <button
            onClick={sendMessage}
            disabled={chatLocked && user.role === "student"}
            className="rounded-full bg-green-500 px-4 py-2 text-white hover:bg-green-600 transition"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
