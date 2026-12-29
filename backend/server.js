require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

const connectDB = require("./config/db");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

app.set("io", io);

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Roomie API is running!" });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/discovery", require("./routes/discoveryRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));

// Authenticate socket connections
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    socket.userId = String(decoded.userId);
    next();
  } catch {
    next(new Error("Authentication failed"));
  }
});

io.on("connection", (socket) => {
  socket.join(socket.userId);

  console.log("Chat connected:", socket.userId);

  socket.on("disconnect", () => {
    console.log("Chat disconnected");
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Roomie API running on port ${PORT}`);
  });
};

startServer();