import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import trash from "../../assets/trash.svg"; // Adjust path as needed
import SpeechToTextPage from "../../components/home/MainContent"; // Corrected path
import axios from "axios";

function Home() {
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [screenName, setScreenName] = useState("");
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Check localStorage for success message on mount
  useEffect(() => {
    const msg = localStorage.getItem("paymentMessage");
    if (msg) {
      console.log("Home: Displaying message:", msg);
      setMessage({ text: msg, type: "success" });
      localStorage.removeItem("paymentMessage");
    }
  }, []);

  // Auto-dismiss message after 6 seconds
  useEffect(() => {
    if (message.text) {
      console.log("Home: Displaying message:", message.text);
      const timer = setTimeout(() => {
        console.log("Home: Clearing message after 6 seconds");
        setMessage({ text: "", type: "" });
      }, 6000);
      return () => {
        console.log("Home: Cleaning up timer");
        clearTimeout(timer);
      };
    }
  }, [message]);

  // Fetch chats from API
  const fetchChats = async () => {
    const userId = localStorage.getItem("user_id");
    const token = localStorage.getItem("token");

    if (!userId || !token) {
      setMessage({ text: "You must be logged in to view chats", type: "error" });
      navigate("/app/Login");
      return;
    }

    try {
      const response = await axios.get(`http://127.0.0.1:8000/api/show-screens/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Home: Fetch screens response:", response.data);

      if (response.status === 200 || response.status === 204) {
        const fetchedChats = response.status === 200 && response.data && response.data.length > 0
          ? response.data.map((screen) => ({
              id: screen.screen_id,
              title: screen.screen_name,
              timeAgo: screen.time_ago,
            }))
          : [];
        setChats(fetchedChats);
      } else {
        setMessage({ text: "Failed to load chats. Please try again.", type: "error" });
      }
    } catch (error) {
      console.error("Home: Fetch screens error:", error.response?.data || error.message);
      if (error.response?.status === 401) {
        setMessage({ text: "Unauthorized. Please log in again.", type: "error" });
        localStorage.clear();
        navigate("/app/Login");
      } else if (error.response?.status === 404) {
        console.warn("No chats found for user:", userId);
        setChats([]); // Clear chats if none found
      } else {
        setMessage({ text: "Failed to load chats. Please try again.", type: "error" });
      }
    }
  };

  // Fetch chats on mount
  useEffect(() => {
    fetchChats();
  }, []);

  // Handle selecting a chat
  const handleSelectChat = (chatId) => {
    setSelectedChatId(chatId);
    localStorage.setItem('selectedChatId', chatId); // Save to localStorage
  };

  // Handle deleting a chat
  const handleDeleteChat = async (id) => {
    const token = localStorage.getItem("token");

    if (!token) {
      setMessage({ text: "You must be logged in to delete a chat", type: "error" });
      navigate("/app/Login");
      return;
    }

    try {
      const response = await axios.delete(`http://127.0.0.1:8000/api/delete-screen/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Home: Delete screen response:", response.data);

      if (response.status === 200) {
        setChats(chats.filter((chat) => chat.id !== id));
        if (selectedChatId === id) {
          setSelectedChatId(null);
          localStorage.removeItem('selectedChatId'); // Remove from localStorage
        }
        setMessage({ text: "Chat deleted successfully!", type: "success" });
      } else {
        setMessage({ text: "Failed to delete chat. Please try again.", type: "error" });
      }
    } catch (error) {
      console.error("Home: Delete screen error:", error.response?.data || error.message);
      if (error.response) {
        const { status } = error.response;
        if (status === 401) {
          setMessage({ text: "Unauthorized. Please log in again.", type: "error" });
          localStorage.clear();
          navigate("/app/Login");
        } else if (status === 404) {
          console.warn("Chat not found:", id);
        } else {
          console.error("Home: Delete screen error:", error.response?.data || error.message);
        }
      } else {
        setMessage({ text: "Network error. Please check your connection.", type: "error" });
      }
    }
  };

  // Handle creating a new chat
  const handleCreateChat = async () => {
    if (!screenName.trim()) {
      setMessage({ text: "Chat name cannot be empty", type: "error" });
      return;
    }

    const userId = localStorage.getItem("user_id");
    const token = localStorage.getItem("token");

    if (!userId || !token) {
      setMessage({ text: "You must be logged in to create a chat", type: "error" });
      navigate("/app/Login");
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/create-screen",
        {
          user_id: userId,
          screen_name: screenName,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log("Home: Create screen response:", response.data);

      if (response.status === 201) {
        setScreenName("");
        setIsModalOpen(false);
        setMessage({ text: "Chat created successfully!", type: "success" });
        await fetchChats();
        setSelectedChatId(response.data.screen_id); // Select the new chat
        localStorage.setItem('selectedChatId', response.data.screen_id); // Save to localStorage
      } else {
        setMessage({ text: "Failed to create chat. Please try again.", type: "error" });
      }
    } catch (error) {
      console.error("Home: Create screen error:", error.response?.data || error.message);
      if (error.response) {
        const { status } = error.response;
        if (status === 401) {
          setMessage({ text: 'Unauthorized. Please log in again.', type: 'error' });
          localStorage.clear();
          navigate('/app/Login');
        } else if (status === 422) {
          setMessage({ text: "Invalid chat name", type: "error" });
        } else if (status === 404) {
          setMessage({ text: "User not found", type: "error" });
        } else {
          setMessage({ text: "Failed to create chat. Please try again.", type: "error" });
        }
      } else {
        setMessage({ text: "Network error. Please check your connection.", type: "error" });
      }
    }
  };

  return (
    <>
      <style>
        {`
          @keyframes slideIn {
            0% {
              transform: translateY(-20px);
              opacity: 0;
            }
            100% {
              transform: translateY(0);
              opacity: 1;
            }
          }

          @keyframes slideOut {
            0% {
              transform: translateY(0);
              opacity: 1;
            }
            100% {
              transform: translateY(-20px);
              opacity: 0;
            }
          }

          .floating-message {
            position: fixed;
            top: 20px;
            left: 42%;
            transform: translateX(-50%);
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 500;
            z-index: 1000;
            animation: slideIn 0.3s ease-out forwards;
          }

          .floating-message.success {
            background-color: #4caf50;
            color: white;
          }

          .floating-message.error {
            background-color: #f44336;
            color: white;
          }

          .floating-message.hide {
            animation: slideOut 0.3s ease-out forwards;
          }
        `}
      </style>
      <div className="flex min-h-screen bg-[#FFFFFF] text-white">
        {message.text && (
          <div
            className={`floating-message ${message.type} ${message.text ? "" : "hide"}`}
          >
            {message.text}
          </div>
        )}
        {/* Side Menu - Fixed */}
        <motion.div
          className="w-64 bg-[#F8F8F8] border-r border-[#D9D9D9] p-4 flex flex-col fixed top-0 left-0 h-full"
          style={{ height: "100vh" }}
          initial={{ x: -64 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-lg font-semibold text-black mb-4">Chat History</h2>
          <div className="flex flex-col flex-1">
            <div className="space-y-4 overflow-y-auto flex-1">
              {chats.length === 0 ? (
                <p className="text-black font-semibold text-center text-sm  mt-4">
                  Create your first chat
                </p>
              ) : (
                chats.map((chat, index) => (
                  <motion.div
                    key={chat.id}
                    onClick={() => handleSelectChat(chat.id)}
                    className={`flex justify-between items-center p-2 border-black border bg-white rounded cursor-pointer ${
                      selectedChatId === chat.id ? "bg-gray-200" : ""
                    }`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div>
                      <p className="text-sm text-black font-medium">{chat.title}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-gray-400">{chat.timeAgo}</p>
                      <motion.button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteChat(chat.id);
                        }}
                        className="text-red-500 hover:text-red-400"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <img src={trash} alt="Delete" />
                      </motion.button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
            <motion.button
              onClick={() => setIsModalOpen(true)}
              className="w-full bg-[#242645] hover:bg-[#D9D9D9] hover:text-[#242645] text-white px-4 py-2 rounded mt-4"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Create New Chat
            </motion.button>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="flex-1 p-6 ml-64">
          {selectedChatId !== null ? (
            <SpeechToTextPage />
          ) : (
            <p className="text-black text-center text-xl font-bold font-sans">
              Select or create a chat to start.
            </p>
          )}
        </div>

        {/* Modal */}
        {isModalOpen && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="bg-gray-800 p-6 rounded-lg w-96"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-lg font-semibold mb-4">Enter Chat Name</h2>
              <input
                type="text"
                value={screenName}
                onChange={(e) => setScreenName(e.target.value)}
                className="w-full p-2 mb-4 bg-gray-700 text-white rounded border border-gray-600"
                placeholder="Chat Name"
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <motion.button
                  onClick={() => setIsModalOpen(false)}
                  className="bg-gray-600 hover:bg-gray-500 text-white px-4 py-2 rounded"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  onClick={handleCreateChat}
                  className="bg-[#201A23] text-white px-4 py-2 rounded"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Create
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </>
  );
}

export default Home;