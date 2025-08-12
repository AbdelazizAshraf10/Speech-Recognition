import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Subscription() {
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });
  const UserID = localStorage.getItem("user_id");
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  console.log("UserID:", UserID);
  console.log("token:", token);

  // Auto-dismiss message after 9 seconds
  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => {
        setMessage({ text: "", type: "" });
      }, 9000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  useEffect(() => {
    console.log("Subscription: UserID:", UserID);
    console.log("Subscription: token:", token);

    if (!UserID || !token) {
      console.error("Subscription: Missing UserID or token");
      setMessage({ text: "Missing user ID or token. Please log in again.", type: "error" });
      navigate('/app/Login');
      return;
    }

    axios.get(`http://127.0.0.1:8000/api/show-subscription/${UserID}`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
    })
    .then(function (response) {
      if (response.status === 200) {
        console.log("Subscription: API Response:", response.data);
        const mappedData = {
          sub_id: response.data.subscription_id,
          sub_status: response.data.subscription_status,
          plan_transcription_limit: response.data.plan_transcription_limit,
          remain_transcription_limit: response.data.remain_transcription_limit,
          plan_translation_limit: response.data.plan_translation_limit,
          remain_translation_limit: response.data.remain_translation_limit,
          start_date: response.data.start_date,
          end_date: response.data.end_date,
          plan_name: response.data.plan_name,
          plan_price: response.data.plan_price,
        };
        setSubscriptionData(mappedData);
        setMessage({ text: "Subscription loaded successfully!", type: "success" });
        console.log("Subscription: Set subscriptionData:", mappedData);
      }
    })
    .catch(function (error) {
      if (error.response?.status === 401) {
        setMessage({ text: "Unauthorized. Please log in again.", type: "error" });
        localStorage.clear();
        navigate('/app/Login');
      } else if (error.response?.status === 404) {
        console.error("Subscription: Subscription not found", error);
        setMessage({ text: "No subscription found for this user.", type: "error" });
        setSubscriptionData(null);
      } else if (error.response) {
        console.error("Subscription: API Error Response:", error.response.data);
        console.error("Subscription: API Error Status:", error.response.status);
        setMessage({ text: `Failed to load subscription (Status: ${error.response.status}). Please try again.`, type: "error" });
        setSubscriptionData(null);
      } else {
        console.error("Subscription: API Error:", error);
        setMessage({ text: "An unexpected error occurred. Please try again.", type: "error" });
        setSubscriptionData(null);
      }
    });
  }, [navigate]);

  const subscriptionStatusStyle = {
    backgroundColor: subscriptionData?.sub_status === "active" ? "#D6F6D9" : "#FEE5E5",
    borderRadius: "0.25rem",
    padding: "0.30rem",
  };

  return (
    <>
      <style>
        {`
          @keyframes fadeIn {
            0% { opacity: 0; }
            100% { opacity: 1; }
          }

          @keyframes slideIn {
            0% { transform: translateY(-20px); opacity: 0; }
            100% { transform: translateY(0); opacity: 1; }
          }

          @keyframes slideOut {
            0% { transform: translateY(0); opacity: 1; }
            100% { transform: translateY(-20px); opacity: 0; }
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
      <div className="flex justify-center items-center min-h-screen">
        {/* Floating Message */}
        {message.text && (
          <div
            className={`floating-message ${message.type} ${message.text ? "" : "hide"}`}
          >
            {message.text}
          </div>
        )}

        {subscriptionData ? (
          <motion.div
            className="max-w-md mx-auto mt-10 p-6 border border-gray-200 rounded-lg shadow-md bg-white"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Subscription Details</h2>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600 font-medium">Status:</span>
                <span style={subscriptionStatusStyle} className="text-gray-800 capitalize">
                  {subscriptionData.sub_status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 font-medium">Plan Name:</span>
                <span className="text-gray-800">{subscriptionData.plan_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 font-medium">Plan Price:</span>
                <span className="text-gray-800">{subscriptionData.plan_price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 font-medium">Transcription Limit:</span>
                <span className="text-gray-800">{subscriptionData.plan_transcription_limit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 font-medium">Remaining Transcription:</span>
                <span className="text-gray-800">{subscriptionData.remain_transcription_limit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 font-medium">Translation Limit:</span>
                <span className="text-gray-800">{subscriptionData.plan_translation_limit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 font-medium">Remaining Translation:</span>
                <span className="text-gray-800">{subscriptionData.remain_translation_limit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 font-medium">Start Date:</span>
                <span className="text-gray-800">{subscriptionData.start_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 font-medium">End Date:</span>
                <span className="text-gray-800">{subscriptionData.end_date}</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">No Subscription Found</h2>
            <p className="text-gray-600">It looks like you don’t have an active subscription. Subscribe to a plan to get started!</p>
          </div>
        )}
      </div>
    </>
  );
}

export default Subscription;