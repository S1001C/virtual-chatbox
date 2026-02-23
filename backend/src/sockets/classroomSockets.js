const jwt = require("jsonwebtoken");
const Classroom = require("../models/classroom");
const Message = require("../models/Message");
const Attendance = require("../models/attendance");


module.exports = (io) => {
  /* ---------------- AUTH ---------------- */
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error("Auth error"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch {
      next(new Error("Auth error"));
    }
  });

  io.on("connection", (socket) => {
    /* ---------------- JOIN CLASS ---------------- */
    

    /* ---------------- SEND MESSAGE ---------------- */
    socket.on("sendMessage", async ({ classId, message }) => {
      const classroom = await Classroom.findById(classId);
      if (!classroom) return;

      // 🚫 Chat locked for students
      if (classroom.isChatLocked && socket.userRole === "student") {
        socket.emit("error", "Chat is locked by teacher");
        return;
      }

      // 🚫 Muted student
      if (
       classroom.mutedStudents.some((id) => id.toString() === socket.userId)
      ) {
        socket.emit("error", "You are muted");
        return;
      }

      const saved = await Message.create({
        classId,
        sender: socket.userId,
        content: message
      });

      io.to(classId).emit("receiveMessage", {
        userId: socket.userId,
        message: saved.content
      });
    });

    /* ---------------- RAISE HAND ---------------- */
    socket.on("raiseHand", ({ classId }) => {
      io.to(classId).emit("systemMessage", {
        message: "✋ A student raised hand"
      });
    });
// attendance 

socket.on("startAttendance", async ({ classId }) => {
  if (socket.userRole !== "teacher") return;

  // prevent multiple open sessions
  const existing = await Attendance.findOne({
    classId,
    isOpen: true
  });

  if (existing) {
    socket.emit("error", "Attendance already open");
    return;
  }

  const attendance = await Attendance.create({
    classId,
    startedBy: socket.userId
  });

  io.to(classId).emit("attendanceStarted");

  setTimeout(async () => {
    attendance.isOpen = false;
    attendance.closedAt = new Date();
    await attendance.save();

    io.to(classId).emit("attendanceClosed");
  }, 2 * 60 * 1000);
});

socket.on("markAttendance", async ({ classId }) => {
  if (socket.userRole !== "student") return;

  const attendance = await Attendance.findOne({
    classId,
    isOpen: true
  });

  if (!attendance) {
    socket.emit("error", "Attendance not open");
    return;
  }

  await Attendance.findByIdAndUpdate(attendance._id, {
    $addToSet: { presentStudents: socket.userId }
  });

  socket.emit("attendanceMarked");
});


    /* ---------------- LOCK / UNLOCK CHAT ---------------- */
    socket.on("lockChat", async ({ classId }) => {
      const classroom = await Classroom.findById(classId);
      if (!classroom || socket.userRole !== "teacher") return;

      classroom.isChatLocked = true;
      await classroom.save();

      io.to(classId).emit("chatLocked", true);
      io.to(classId).emit("systemMessage", {
        message: "🔒 Chat locked by teacher"
      });
    });
    socket.on("sendFile", async ({ classId, fileUrl, fileName }) => {
  const classroom = await Classroom.findById(classId);
  if (!classroom) return;

  // enforce chat lock + mute
  if (classroom.isChatLocked && socket.userRole === "student") return;
  if (classroom.mutedStudents.includes(socket.userId)) return;

  const saved = await Message.create({
    classId,
    sender: socket.userId,
    fileUrl,
    fileName,
    fileType: "pdf"
  });

  io.to(classId).emit("receiveMessage", {
    userId: socket.userId,
    fileUrl,
    fileName,
    fileType: "pdf",
    createdAt: saved.createdAt
  });
});
socket.on("joinClass", async ({ classId }) => {
  socket.join(classId);

  const classroom = await Classroom.findById(classId)
    .populate("students", "name role");

  io.to(classId).emit("studentsUpdate", classroom.students);

  io.to(classId).emit("systemMessage", {
    message: "A user joined the class"
  });
});


    socket.on("unlockChat", async ({ classId }) => {
      const classroom = await Classroom.findById(classId);
      if (!classroom || socket.userRole !== "teacher") return;

      classroom.isChatLocked = false;
      await classroom.save();

      io.to(classId).emit("chatLocked", false);
      io.to(classId).emit("systemMessage", {
        message: "🔓 Chat unlocked by teacher"
      });
    });

    /* ---------------- MUTE / UNMUTE ---------------- */
    socket.on("muteStudent", async ({ classId, studentId }) => {
      if (socket.userRole !== "teacher") return;

      await Classroom.findByIdAndUpdate(classId, {
        $addToSet: { mutedStudents: studentId }
      });

      io.to(classId).emit("systemMessage", {
        message: "🔇 A student was muted"
      });
    });

    socket.on("unmuteStudent", async ({ classId, studentId }) => {
      if (socket.userRole !== "teacher") return;

      await Classroom.findByIdAndUpdate(classId, {
        $pull: { mutedStudents: studentId }
      });

      io.to(classId).emit("systemMessage", {
        message: "🔊 A student was unmuted"
      });
    });
    

    /* ---------------- KICK STUDENT ---------------- */
    socket.on("kickStudent", ({ studentId }) => {
      io.to(studentId).emit("kicked");
    });

    /* ---------------- DISCONNECT ---------------- */
    socket.on("disconnect", () => {
      // optional presence handling
    });
  });
};
