import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Logo from "../../assets/question.png";
function HomeNav() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [user, setUser] = useState({
    firstName:
      localStorage.getItem("FirstName") || localStorage.getItem("first_name"),
    lastName:
      localStorage.getItem("LastName") || localStorage.getItem("last_name"),
    transcriptionLimit: 0,
    translationLimit: 0,
  });

  const [message, setMessage] = useState({ text: "", type: "" });
  const navigate = useNavigate();

  // Handle logout with proper API fetch
  const handlelogout = async () => {
    try {
      const token = localStorage.getItem("token");
      const user_id = localStorage.getItem("user_id");

      if (!token || !user_id) {
        localStorage.clear();
        navigate("/app/Login", {
          state: {
            message: "No user session found. Please log in.",
            type: "error",
          },
        });
        return;
      }

      const response = await axios.post(
        "http://127.0.0.1:8000/api/logout",
        { user_id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 200) {
        console.log("Logout successful");
        // Clear localStorage after successful logout
        localStorage.removeItem("token");
        localStorage.removeItem("user_id");
        localStorage.removeItem("FirstName");
        localStorage.removeItem("LastName");
        localStorage.removeItem("first_name");
        localStorage.removeItem("last_name");
        // Navigate to login page with success message
        navigate("/app/Login", {
          state: { message: "Logged out successfully", type: "success" },
        });
      }
    } catch (error) {
      console.error("Error during logout:", error);
      if (error.response) {
        const { status } = error.response;
        if (status === 401) {
          localStorage.clear();
          navigate("/app/Login", {
            state: {
              message: "Unauthorized. Please log in again.",
              type: "error",
            },
          });
        } else if (status === 404) {
          navigate("/app/Login", {
            state: { message: "User not found.", type: "error" },
          });
        } else {
          navigate("/app/Login", {
            state: {
              message: `Logout failed (Status: ${status}). Please try again.`,
              type: "error",
            },
          });
        }
      } else if (error.request) {
        navigate("/app/Login", {
          state: {
            message: "Network error. No response from server.",
            type: "error",
          },
        });
      } else {
        navigate("/app/Login", {
          state: {
            message: "An unexpected error occurred. Please try again.",
            type: "error",
          },
        });
      }
    }
  };

  console.log(user.firstName, user.lastName);

  // Auto-dismiss message after 9 seconds (not used since message is passed to login page)
  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => {
        setMessage({ text: "", type: "" });
      }, 9000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const UserID = localStorage.getItem("user_id");
  const token = localStorage.getItem("token");
  console.log("UserID:", UserID);
  console.log("token:", token);

  // Fetch user limits from API
  const fetchUserData = async () => {
    try {
      const response = await axios.get(
        `http://127.0.0.1:8000/api/show-limits/${UserID}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = response.data;

      if (response.status === 200) {
        setUser((prev) => ({
          ...prev,
          transcriptionLimit: data.remain_transcription_limit,
          translationLimit: data.remain_translation_limit,
        }));
        console.log(
          "User data fetched successfully:",
          data.remain_transcription_limit,
          data.remain_translation_limit
        );
      }
    } catch (error) {
      console.error("Error fetching user data:", error);

      if (error.response) {
        const { status, data } = error.response;
        console.error("Error response status:", status);
        console.error("Error response data:", data);

        if (status === 401) {
          localStorage.clear();
          navigate("/app/Login", {
            state: {
              message: "Unauthorized. Please log in again.",
              type: "error",
            },
          });
        } else if (status === 404) {
          setMessage({
            text: "User not found",
            type: "error",
          });
        } else {
          setMessage({
            text: `Unexpected error (Status: ${status}). Please try again.`,
            type: "error",
          });
        }
      } else if (error.request) {
        console.error("No response received from server:", error.request);
        setMessage({
          text: "Network error. No response from server.",
          type: "error",
        });
      } else {
        console.error("Error setting up request:", error.message);
        setMessage({
          text: "An unexpected error occurred. Please try again.",
          type: "error",
        });
      }
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  // Get initials from first and last name
  const initials = `${user.firstName?.[0] || ""}${
    user.lastName?.[0] || ""
  }`.toUpperCase();

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <motion.div
      className="flex items-center justify-between bg-[#F8F8F8] p-7 w-full box-border border-b-2 border-[#D9D9D9]"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Left side */}
      <div className=" justify-end ml-60">
        <button onClick={() => navigate("/app/Help")}>
          <img src={Logo} alt="Logo" className="w-9 scale-100 h-9" />
        </button>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-10 mr-10">
        {/* Remaining Limits */}
        <div className="flex flex-col text-sm font-bold text-gray-600">
          <span>Transcriptions: {user.transcriptionLimit}</span>
          <span>Translations: {user.translationLimit}</span>
        </div>

        <div>
          <Link to={"/app/Plans"}>
            <motion.button
              className="bg-[#242645] text-white px-8 py-2 rounded-lg text-sm font-semibold hover:bg-[#201A23] transition duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Upgrade
            </motion.button>
          </Link>
        </div>

        {/* User Initials with Dropdown */}
        <div className="relative">
          <motion.div
            className="relative w-10 h-10 bg-black text-white rounded-full flex items-center justify-center cursor-pointer"
            onClick={toggleDropdown}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <span className="text-lg font-semibold">{initials}</span>
            {/* Purple notification dot */}
          </motion.div>
          {isDropdownOpen && (
            <motion.div
              className="absolute right-0 mt-4 w-64 bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-10"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex flex-col items-start gap-4">
                {/* User Name */}
                <div className="items-center justify-center text-center w-full">
                  <div className="flex items-center justify-center mb-6">
                    <div className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center">
                      <span className="text-lg font-semibold">{initials}</span>
                    </div>
                  </div>
                  <span className="text-md font-bold text-black">
                    {user.firstName} {user.lastName}
                  </span>
                </div>
                <div className="w-full border-b-2 border-gray-300 mb-1"></div>

                <Link to={"/app/Payment"} className="w-full">
                  <motion.button
                    className="text-sm bg-[#201A23] font-semibold border border-[#D9D9D9] hover:bg-[#D9D9D9] hover:text-white px-4 py-2 rounded-lg text-white w-full text-left"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Payment History
                  </motion.button>
                </Link>

                <Link to={"/app/Subscription"} className="w-full">
                  <motion.button
                    className="text-sm bg-[#201A23] border font-semibold border-[#D9D9D9] hover:bg-[#D9D9D9] hover:text-white px-4 py-2 rounded-lg text-white w-full text-left"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Your Subscription
                  </motion.button>
                </Link>

                {/* Logout with Icon */}
                <motion.div
                  className="flex gap-2 text-sm font-semibold bg-[#201A23] border border-[#D9D9D9] hover:bg-[#D9D9D9] hover:text-white px-4 py-2 rounded-lg text-white w-full text-left"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handlelogout}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  Logout
                </motion.div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default HomeNav;
