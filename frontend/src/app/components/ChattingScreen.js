import React, { useState, useEffect, useRef } from 'react';
import { socket } from "../utils/ws";
import { FetchUserIDbySession } from '../utils/FetchUserIDbySession';
import './ChattingScreen.css';
import { useWebSocket } from "../contexts/WebSocketContext";

// Helper function to format date
const formatTimestamp = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

function ChattingScreen({ userName, onClose, chatHistory: initialChatHistory }) {
  const [messageText, setMessageText] = useState("");
  const [currentChatHistory, setCurrentChatHistory] = useState(initialChatHistory);
  const { socket } = useWebSocket();

  const messagesEndRef = useRef(null);

  useEffect(() => {
    setCurrentChatHistory(initialChatHistory);
  }, [initialChatHistory]);

  // Auto-scroll to bottom on update
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [currentChatHistory]);

  // Listen for new messages
  useEffect(() => {
    const handleNewMessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === "new" && (message.from === userName || message.to === userName)) {
        const formattedMessage = {
          ...message,
          createdat: message.createdat
            ? formatTimestamp(message.createdat)
            : formatTimestamp(new Date().toISOString()),
        };
        setCurrentChatHistory((prevHistory) => [...prevHistory, formattedMessage]);
      }
    };

    socket.addEventListener("message", handleNewMessage);
    return () => socket.removeEventListener("message", handleNewMessage);
  }, [userName]);

  // Send message
  const handleSend = async () => {
    if (!messageText.trim()) return;

    const data = await FetchUserIDbySession();
    const userID = data.UserID;
    const now = new Date().toISOString();
    const formattedNow = formatTimestamp(now);

    const payload = {
      type: "new_message",
      from: userID,
      to: userName,
      text: messageText,
      createdat: formattedNow,
    };

    socket.send(JSON.stringify(payload));
    setCurrentChatHistory((prevHistory) => [...prevHistory, { ...payload, from: userID }]);
    setMessageText("");
  };

  return (
    <div className="chatting-screen-overlay">
      <div className="chatting-screen-content">
        <div className="chatting-screen-header">
          <button onClick={onClose} className="back-button-chat">←</button>
          <div className="chat-title">
            <h2>Chatting with {userName}</h2>
          </div>
        </div>

        <div className="chatting-screen-body">
          {currentChatHistory && currentChatHistory.length > 0 ? (
            currentChatHistory.map((msg, index) => (
              <div
                key={index}
                className={`chat-message ${msg.from === userName ? 'received' : 'sent'}`}
              >
                <div className="message-meta">
                  <small>{msg.createdat}</small>
                </div>
                <div className="message-text">{msg.text}</div>
              </div>
            ))
          ) : (
            <div className='error-message-chats'>No chat history found with {userName}.</div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chatting-screen-footer">
          <textarea
            rows="1"
            placeholder="Type a message..."
            value={messageText}
            maxLength={200}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault(); // prevent newline
                handleSend();
              }
            }}
          />

          <button onClick={handleSend}>Send</button>
        </div>
      </div>
    </div>
  );
}

export default ChattingScreen;
