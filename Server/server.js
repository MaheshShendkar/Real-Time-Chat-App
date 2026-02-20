
import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import http from "http";

const app = express();
const server = http.createServer(app);

app.use(cors());

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

// Store user-room mapping
const users = {};

io.on("connection", (socket) => {
  console.log("User Connected:", socket.id);

  // JOIN ROOM
  socket.on("join_room", (data) => {
    const { room, username } = data;

    socket.join(room);

    // Save user info
    users[socket.id] = { username, room };

    console.log(`${username} joined room: ${room}`);

    // Notify others in room
    socket.to(room).emit("user_joined", {
      message: `${username} joined the chat`,
      author: "System",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
  });

  // SEND MESSAGE
  socket.on("send_message", (data) => {
    console.log("Message:", data);

    socket.to(data.room).emit("receive_message", data);
  });

  // TYPING INDICATOR
  socket.on("typing", (data) => {
    socket.to(data.room).emit("show_typing", data);
  });

  // DISCONNECT
  socket.on("disconnect", () => {
    const user = users[socket.id];

    if (user) {
      socket.to(user.room).emit("user_left", {
        message: `${user.username} left the chat`,
        author: "System",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      });

      delete users[socket.id];
    }

    console.log("User Disconnected:", socket.id);
  });
});

server.listen(3000, () => {
  console.log("Server is running on port 3000");
});
