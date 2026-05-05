const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

const users = [
  { id: "1", name: "F003 ORLI", online: false },
  { id: "2", name: "CESAR", online: false }
];

let onlineUsers = {};

io.on("connection", (socket) => {
  console.log("Conectado:", socket.id);

  socket.on("login", (userId) => {
    onlineUsers[socket.id] = userId;

    const user = users.find(u => u.id === userId);
    if (user) user.online = true;

    io.emit("user_list", users);
  });

  socket.on("start_chat", ({ from, to }) => {
    const targetSocket = Object.keys(onlineUsers)
      .find(sid => onlineUsers[sid] === to);

    if (targetSocket) {
      io.to(targetSocket).emit("incoming_chat", { from });
    }
  });

  socket.on("ptt_start", ({ from, to }) => {
    const targetSocket = Object.keys(onlineUsers)
      .find(sid => onlineUsers[sid] === to);

    if (targetSocket) {
      io.to(targetSocket).emit("ptt_listen", { from });
    }
  });

  socket.on("ptt_end", ({ to }) => {
    const targetSocket = Object.keys(onlineUsers)
      .find(sid => onlineUsers[sid] === to);

    if (targetSocket) {
      io.to(targetSocket).emit("ptt_stop");
    }
  });

  socket.on("disconnect", () => {
    const userId = onlineUsers[socket.id];
    delete onlineUsers[socket.id];

    const user = users.find(u => u.id === userId);
    if (user) user.online = false;

    io.emit("user_list", users);
  });
});

server.listen(3000, () => console.log("Servidor rodando na porta 3000"));
