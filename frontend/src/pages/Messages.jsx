import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios"; // Agar axios use ho raha hai, nahi toh fetch API bhi use kar sakte hain
import "../styles/Messages.css";

const Messages = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // Logged-in user info get karein
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token"); // Auth token

  // =====================================================
  // FETCH CONVERSATIONS / CHAT HISTORY FROM BACKEND
  // =====================================================
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true);
        // Backend se chat list ya history laane ke liye API call (Apne route ke mutabiq endpoint check kar lein)
        const response = await axios.get("http://localhost:5000/api/messages/conversations", {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        let fetchedConversations = response.data || [];

        // Agar equipment details se owner payload aaya hai naya chat shuru karne ke liye
        if (location.state?.owner) {
          const owner = location.state.owner;
          const ownerId = owner._id || owner.id;

          const existing = fetchedConversations.find(
            (conv) => conv.ownerId === ownerId || conv.receiver?._id === ownerId
          );

          if (existing) {
            setSelectedConversation(existing);
          } else {
            const newConv = {
              id: `temp_${ownerId}`,
              ownerId,
              ownerName: owner.name || owner.fullName || "Equipment Owner",
              equipmentName: location.state?.equipmentName || "Agricultural Equipment",
              messages: []
            };
            fetchedConversations = [newConv, ...fetchedConversations];
            setSelectedConversation(newConv);
          }
        } else if (fetchedConversations.length > 0) {
          setSelectedConversation(fetchedConversations[0]);
        }

        setConversations(fetchedConversations);
      } catch (error) {
        console.error("Error fetching messages:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, [location.state, token]);

  // =====================================================
  // SELECT CONVERSATION
  // =====================================================
  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
  };

  // =====================================================
  // SEND MESSAGE TO BACKEND & DATABASE
  // =====================================================
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const recipientId = selectedConversation.ownerId || selectedConversation.receiver?._id;

      // Backend API call message save karne ke liye
      const res = await axios.post(
        "http://localhost:5000/api/messages/send",
        {
          recipientId: recipientId,
          content: newMessage.trim(),
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const sentMsg = res.data;

      const updatedMessages = [...(selectedConversation.messages || []), {
        id: sentMsg._id || Date.now(),
        sender: "FARMER",
        text: sentMsg.content || newMessage.trim(),
        createdAt: sentMsg.createdAt || new Date().toISOString()
      }];

      const updatedConversation = {
        ...selectedConversation,
        messages: updatedMessages,
        lastMessage: sentMsg.content || newMessage.trim()
      };

      setSelectedConversation(updatedConversation);
      setNewMessage("");

      // Conversations list update karein
      setConversations(prev => 
        prev.map(conv => (conv.id === selectedConversation.id ? updatedConversation : conv))
      );

    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  return (
    <div className="messages-page">
      <header className="messages-header">
        <button
          className="messages-back-dir"
          onClick={() => navigate(-1)}
          style={{ background: "none", border: "none", cursor: "pointer", color: "#2e6b45", fontWeight: "bold" }}
        >
          ← Back
        </button>

        <div>
          <h1>Messages</h1>
          <p>Communicate with equipment owners.</p>
        </div>
      </header>

      <main className="messages-container">
        {/* Sidebar Conversations List */}
        <aside className="conversation-list">
          <div className="conversation-list-header">
            <h2>Conversations</h2>
            <span>{conversations.length}</span>
          </div>

          {loading ? (
            <div style={{ padding: "20px", textAlign: "center" }}>Loading...</div>
          ) : conversations.length === 0 ? (
            <div className="no-conversations">
              <div>💬</div>
              <h3>No messages yet</h3>
              <p>Open an equipment listing and message the owner.</p>
              <button onClick={() => navigate("/equipment")}>
                Browse Equipment
              </button>
            </div>
          ) : (
            <div className="conversation-items">
              {conversations.map((conversation) => (
                <button
                  key={conversation.id || conversation._id}
                  className={
                    selectedConversation?.id === conversation.id
                      ? "conversation-item active"
                      : "conversation-item"
                  }
                  onClick={() => handleSelectConversation(conversation)}
                >
                  <div className="conversation-avatar">
                    {conversation.ownerName?.charAt(0).toUpperCase() || "O"}
                  </div>

                  <div className="conversation-preview">
                    <strong>{conversation.ownerName || conversation.receiver?.name}</strong>
                    <span>{conversation.equipmentName}</span>
                    <p>{conversation.lastMessage || "Start a conversation"}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </aside>

        {/* Chat Section */}
        <section className="chat-section">
          {!selectedConversation ? (
            <div className="chat-empty">
              <div className="chat-empty-icon">💬</div>
              <h2>Select a conversation</h2>
              <p>Choose an owner from the left to view messages.</p>
            </div>
          ) : (
            <>
              <div className="chat-header">
                <div className="chat-owner-avatar">
                  {selectedConversation.ownerName?.charAt(0).toUpperCase() || "O"}
                </div>
                <div>
                  <h2>{selectedConversation.ownerName || selectedConversation.receiver?.name}</h2>
                  <p>{selectedConversation.equipmentName}</p>
                </div>
              </div>

              <div className="chat-messages">
                {selectedConversation.messages?.length === 0 ? (
                  <div className="chat-start">
                    <div>👋</div>
                    <h3>Start the conversation</h3>
                    <p>Ask the owner about availability, price, pickup location or anything else.</p>
                  </div>
                ) : (
                  selectedConversation.messages?.map((message, index) => (
                    <div
                      key={index}
                      className={
                        message.sender === "FARMER" || message.sender === currentUser._id
                          ? "chat-message farmer"
                          : "chat-message owner"
                      }
                    >
                      <div className="message-bubble">
                        <p>{message.text || message.content}</p>
                        <small>
                          {new Date(message.createdAt || Date.now()).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </small>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form className="chat-input-area" onSubmit={handleSendMessage}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Write a message..."
                />
                <button type="submit" disabled={!newMessage.trim()}>
                  Send →
                </button>
              </form>
            </>
          )}
        </section>
      </main>
    </div>
  );
};

export default Messages; // ya export default Messages;