require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const http=require("http");
const {Server}=require("socket.io");
const messageRoutes = require("./routes/messageroutes");
const authRoutes = require("./routes/authroutes");
const classroomRoutes = require("./routes/classroomroutes");
const assignmentRoutes = require("./routes/assignmentroutes");
const submissionRoutes = require("./routes/submissionroutes");
const doubtRoutes = require("./routes/doubtroutes");
const attendanceRoutes = require("./routes/attendanceroutes");
const materialRoutes = require("./routes/materialroutes");
const uploadRoutes = require("./routes/uploadroutes");
connectDB();
const app = express();
const server=http.createServer(app);
const io=new Server(server,{
  cors:{
    origin:"*",
    methods:["GET","POST"]
  }
})
// middlewares


app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  })
);

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/classroom", classroomRoutes);


app.use("/api/assignments", assignmentRoutes);
app.use("/api/submissions", submissionRoutes);


app.use("/api/doubts", doubtRoutes);



app.use("/api/attendance", attendanceRoutes);

app.use("/api/materials", materialRoutes);
app.use("/api/upload", uploadRoutes);


// test route
app.get("/", (req, res) => {
  res.send("Virtual Classroom API running");
});

app.use("/api/messages", messageRoutes);

require("./sockets/classroomSockets")(io);
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


