
import React, { useState } from "react";
import io from "socket.io-client";
import Chat from "./Chat";
import music from "./mixkit-tile-game-reveal-960.wav";

const socket = io.connect("http://localhost:3000");

const App = () => {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [showChat, setShowChat] = useState(false);

  const notification = new Audio(music);

  const joinChat = () => {
    if (username.trim() !== "" && room.trim() !== "") {
      socket.emit("join_room", { room, username });
      setShowChat(true);
      notification.play();
    } else {
      alert("Please enter username and room name");
    }
  };

  return (
    <>
      {!showChat ? (
        <div className="join_room">
          <h1>Join Chat</h1>

          <input
            type="text"
            placeholder="Enter your name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && joinChat()}
          />

          <input
            type="text"
            placeholder="Enter chat room"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && joinChat()}
          />

          <button onClick={joinChat}>Join</button>
        </div>
      ) : (
        <Chat socket={socket} username={username} room={room} />
      )}
    </>
  );
};

export default App;
