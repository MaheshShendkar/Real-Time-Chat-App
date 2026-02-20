
import React, { useState, useEffect, useRef } from "react";
import music from "./iphone-sms-tone-original-mp4-5732.mp3";

const Chat = ({ socket, username, room }) => {
  const [currentMessage, setCurrentMessage] = useState("");
  const [messageList, setMessageList] = useState([]);
  const [typingUser, setTypingUser] = useState("");

  const notification = new Audio(music);

  // SEND MESSAGE
  const sendMessage = async () => {
    if (currentMessage !== "") {
      const messageData = {
        id: Math.random(),
        room: room,
        author: username,
        message: currentMessage,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      await socket.emit("send_message", messageData);

      setMessageList((list) => [...list, messageData]);
      setCurrentMessage("");
    }
  };

  // RECEIVE MESSAGE
  useEffect(() => {
    const handleReceiveMsg = (data) => {
      setMessageList((list) => [...list, data]);
      notification.play();
    };

    socket.on("receive_message", handleReceiveMsg);

    return () => {
      socket.off("receive_message", handleReceiveMsg);
    };
  }, [socket]);

  // USER JOINED
  useEffect(() => {
    socket.on("user_joined", (data) => {
      setMessageList((list) => [...list, data]);
    });

    return () => socket.off("user_joined");
  }, [socket]);

  // USER LEFT
  useEffect(() => {
    socket.on("user_left", (data) => {
      setMessageList((list) => [...list, data]);
    });

    return () => socket.off("user_left");
  }, [socket]);

  // TYPING INDICATOR
  useEffect(() => {
    socket.on("show_typing", (data) => {
      if (data.author !== username) {
        setTypingUser(data.author);

        setTimeout(() => {
          setTypingUser("");
        }, 1500);
      }
    });

    return () => socket.off("show_typing");
  }, [socket, username]);

  // AUTO SCROLL
  const containRef = useRef(null);

  useEffect(() => {
    if (containRef.current) {
      containRef.current.scrollTop = containRef.current.scrollHeight;
    }
  }, [messageList]);

  return (
    <>
      <div className="chat_container">
        <h1>Welcome {username}</h1>

        <div className="chat_box">
          <div
            className="auto-scrolling-div"
            ref={containRef}
            style={{
              height: "450px",
              overflowY: "auto",
              border: "2px solid yellow",
            }}
          >
            {/* Typing Indicator */}
            {typingUser && (
              <p style={{ fontStyle: "italic", color: "lightgray" }}>
                {typingUser} is typing...
              </p>
            )}

            {messageList.map((data, index) => (
              <div
                key={index}
                className="message_content"
                id={username === data.author ? "you" : "other"}
              >
                <div>
                  <div
                    className="msg"
                    id={username === data.author ? "y" : "b"}
                  >
                    <p>{data.message}</p>
                  </div>

                  <div className="msg_detail">
                    <p>{data.author}</p>
                    <p>{data.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="chat_body">
            <input
              value={currentMessage}
              type="text"
              placeholder="Type your message"
              onChange={(e) => {
                setCurrentMessage(e.target.value);

                socket.emit("typing", {
                  room: room,
                  author: username,
                });
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMessage();
                }
              }}
            />

            <button onClick={sendMessage}>&#9658;</button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Chat;

