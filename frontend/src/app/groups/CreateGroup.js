'use client';

import { useState, useEffect } from "react";
import { MultiSelect } from "primereact/multiselect";
import { FetchAllUsers } from "../utils/FetchAllUsers"; // Use the working utility
import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import "./group.css";
//import { socket, WS_URL } from "../utils/ws";
import { FetchUserIDbySession } from "../utils/FetchUserIDbySession";
import { useWebSocket } from "../contexts/WebSocketContext";

export default function CreateGroupButton({ onGroupCreated }) {
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const maxChars = 80;
  const charCount = desc.length;
  const nearCharLimit = charCount > 60 && charCount < maxChars;
  const overCharLimit = charCount >= maxChars;
  

  const { socket } = useWebSocket();

  useEffect(() => {
    if (showModal) {
      const fetchUsers = async () => {
        try {
          setLoading(true);

          // Use the working approach from CreateGroup/page.js
          const users = await FetchAllUsers();
          const formatted = users.map((user) => ({
            ...user,
            label: `${user.first_name} ${user.last_name} (${user.email})`,
            value: user.id,
          }));
          setAllUsers(formatted);

        } catch (err) {
          console.error("Error loading users:", err);
        } finally {
          setLoading(false);
        }
      };
      fetchUsers();
    }
  }, [showModal]);

const handleSubmit = async (e) => {
  e.preventDefault();

  // Validate required fields
  if (!title.trim() || !desc.trim() || selectedUsers.length === 0) {
    alert(" Please fill in all fields before creating the group.");
    return;
  }

  const formData = {
    title,
    description: desc,
    invited_users: selectedUsers,
  };

  try {
    const data = await FetchUserIDbySession();
    const userID = data.UserID;

    const request = {
      type: "sendCreateGroup",
      title: formData.title,
      description: formData.description,
      invited_users: formData.invited_users,
      creator: userID,
    };

    socket.send(JSON.stringify(request));

    setShowModal(false);
    setTitle("");
    setDesc("");
    setSelectedUsers([]);

    if (onGroupCreated) {
      onGroupCreated();
    }
  } catch (err) {
    console.error("Error creating group:", err);
    alert("Group creation failed.");
  }
};


  return (
    <>
      <button className="create-btn" onClick={() => setShowModal(true)}>
        Create Group
      </button>
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <button className="close-button" onClick={() => setShowModal(false)}>✕</button>
            <h2>Create Group</h2>
            <form onSubmit={handleSubmit}>
              <label>
                Title:
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <label>
                Description:
                <textarea
                  className={`description-textarea ${overCharLimit ? "limit-exceeded" : nearCharLimit ? "near-limit" : ""
                    }`}
                  value={desc}
                  onChange={(e) => {
                    const input = e.target.value;
                    if (input.length <= maxChars) {
                      setDesc(input);
                    }
                  }}
                />
                <div
                  className={`char-counter ${overCharLimit ? "limit-exceeded" : nearCharLimit ? "near-limit" : ""
                    }`}
                >
                  {charCount}/{maxChars} characters
                </div>
              </label>


              <label>
                Invite Users:
                {loading ? (
                  <div>Loading users...</div>
                ) : (
                  <MultiSelect
                    value={selectedUsers}
                    onChange={(e) => setSelectedUsers(e.value)}
                    options={allUsers}
                    optionLabel="label"
                    optionValue="value"
                    placeholder="Select users"
                    display="chip"
                    style={{ width: "100%" }}
                  />
                )}
              </label>

              <button type="submit" className="submit-button">
                Create
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
