"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation"; 
import { useWebSocket } from "../contexts/WebSocketContext";
import { FetchUserIDbySession } from "../utils/FetchUserIDbySession";
import ChatUser from "./ChatUser.js";
import "./ChatBox.css";
import { BsChatDotsFill } from "react-icons/bs";


export default function Chatbox() {
  const pathname = usePathname(); 
  const [isOpen, setIsOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const { socket } = useWebSocket();

  const handleGetUserList = async()=>{
    const data = await FetchUserIDbySession();
    socket.send(JSON.stringify({ type: "get_users", from: data.UserID }));
  }

  useEffect(() => {
    if (!socket) return;

    const handleMessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("Received message:", data);

        if (data.type === "allusers" && Array.isArray(data.allusers)) {
          setUsers(data.allusers);
        }
      } catch (err) {
        console.error("Failed to parse message", err);
      }
    };

    socket.onmessage = handleMessage;

    // Clean up on unmount or when socket changes
    return () => {
      socket.onmessage = null;
    };
  }, [socket]);

  useEffect(() => {
    if (isOpen && socket) {
        handleGetUserList();
    }
  }, [isOpen, socket, handleGetUserList]);

  if (pathname.startsWith("/auth")) return null;  // Don't render on login or auth page

  return (
    <>
      <div className={`chatbox-container ${isOpen ? "open" : ""}`}>
        <div className="chatbox-header">
          <span>Chat</span>
          <button className="close-btn" onClick={() => setIsOpen(false)}>
            ✖
          </button>
        </div>
        <div className="chatbox-body">
          {users.map((user) => (
            <ChatUser key={user} user={user} />
          ))}
        </div>
      </div>

      <button
        className="chatbox-toggle"
        onClick={() => setIsOpen(true)}
        aria-label="Open Chat"
      >
          <BsChatDotsFill />
      </button>
    </>
  );
}
