const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static("public"));

const JOIN_CODE = "BSTSTUDIOS01";

let players = {};

// 🧠 Player connection
io.on("connection", (socket) => {

  console.log("Player connected:", socket.id);

  // JOIN SYSTEM
  socket.on("join", (code, name) => {

    if (code !== JOIN_CODE) {
      socket.emit("errorMsg", "Wrong Join Code");
      return;
    }

    players[socket.id] = {
      name: name || "Player",
      x: Math.random() * 10,
      z: Math.random() * 10,
      health: 100
    };

    io.emit("players", players);
  });

  // MOVE SYSTEM
  socket.on("move", (data) => {
    if (players[socket.id]) {
      players[socket.id].x = data.x;
      players[socket.id].z = data.z;

      io.emit("players", players);
    }
  });

  // 🔫 SHOOT SYSTEM (ONE SHOT KILL)
  socket.on("shoot", (targetId, shooterId) => {

    if (!players[targetId] || !players[shooterId]) return;

    // kill instantly
    players[targetId].health = 0;

    // kill feed
    io.emit("killFeed", {
      killer: players[shooterId].name,
      victim: players[targetId].name
    });

    // respawn
    players[targetId].health = 100;
    players[targetId].x = Math.random() * 20;
    players[targetId].z = Math.random() * 20;

    io.emit("players", players);
  });

  // DISCONNECT
  socket.on("disconnect", () => {
    delete players[socket.id];
    io.emit("players", players);
  });

});

// 🌐 RENDER SAFE PORT (VERY IMPORTANT)
const PORT = process.env.PORT || 3000;

http.listen(PORT, "0.0.0.0", () => {
  console.log("NEXON.X server running on port", PORT);
});