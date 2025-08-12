import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Plans() {
  const [plansData, setPlansData] = useState([]);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;
  const navigate = useNavigate();

  // Auto-dismiss message after 9 seconds
  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => {
        setMessage({ text: "", type: "" });
      }, 9000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const fetchPlans = async () => {
    try {
      const token = localStorage.getItem("token");
      console.log("Token being used:", token);

      if (!token) {
        throw new Error("No authentication token found.");
      }

      const response = await axios.get("http://127.0.0.1:8000/api/show-plans", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 200) {
        console.log("Raw response.data:", response.data);

        if (!response.data.plans || !Array.isArray(response.data.plans)) {
          throw new Error("API response does not contain a valid plans array.");
        }

        const mappedPlans = response.data.plans.map(plan => ({
          plan_id: plan.plan_id,
          plan_name: plan.plan_name,
          plan_price: plan.plan_price,
          plan_period: plan.plan_period,
          plan_description: plan.plan_description,
          plan_transcription_limit: plan.plan_transcription_limit,
          plan_translation_limit: plan.plan_translation_limit,
        }));
        setPlansData(mappedPlans);
      }
    } catch (error) {
      console.error("Error fetching plans:", error);

      if (error.message === "No authentication token found.") {
        setMessage({ text: "Authentication token missing. Please log in again.", type: "error" });
        navigate("/app/Login");
      } else if (error.message === "API response does not contain a valid plans array.") {
        setMessage({ text: "Invalid data format from server. Please contact support.", type: "error" });
      } else if (error.response) {
        const { status } = error.response;
        if (status === 401) {
          setMessage({ text: "Unauthorized. Please log in again.", type: "error" });
          localStorage.clear();
          navigate("/app/Login");
        } else if (status === 404) {
          setMessage({ text: "Plans endpoint not found. Please contact support.", type: "error" });
        } else {
          setMessage({ text: `Failed to fetch plans (Status: ${status}). Please try again.`, type: "error" });
        }
      } else if (error.request) {
        if (retryCount < maxRetries) {
          setRetryCount(retryCount + 1);
          setTimeout(() => fetchPlans(), 2000);
          setMessage({ text: `Network error. Retrying... (${retryCount + 1}/${maxRetries})`, type: "error" });
          return;
        } else {
          setMessage({ text: "Network error. Please check your connection and try again.", type: "error" });
        }
      } else {
        setMessage({ text: "An unexpected error occurred. Please try again.", type: "error" });
      }
    } finally {
      if (retryCount >= maxRetries || !message.text || message.text.includes("Unauthorized")) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleChoosePlan = (plan) => {
    const chosenPlan = {
      plan_id: plan.plan_id,
      plan_price: plan.plan_price,
    };
    localStorage.setItem("chosenPlan", JSON.stringify(chosenPlan));
    console.log("Saved to localStorage:", chosenPlan);

    setMessage({ text: "Plan selected! Redirecting...", type: "success" });
    setTimeout(() => {
      navigate(`/app/CheckOut/${plan.plan_id}`, {
        state: { planPrice: plan.plan_price },
      });
    }, 1000);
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
      <div>
        {/* Floating Message */}
        {message.text && (
          <div
            className={`floating-message ${message.type} ${message.text ? "" : "hide"}`}
          >
            {message.text}
          </div>
        )}

        {loading && <div className="text-center mt-20">Loading plans...</div>}

        {!loading && plansData.length === 0 && (
          <div className="text-center mt-20">No plans available.</div>
        )}

        {!loading && plansData.length > 0 && (
          <div className="flex justify-center gap-20 mt-20 p-4 text-center">
            {plansData.map((plan, index) => (
              <motion.div
                key={index}
                className="border border-gray-200 rounded-lg p-6 w-80 shadow-md bg-white"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
              >
                <h2 className="text-xl font-bold text-gray-800">{plan.plan_name}</h2>
                <p className="text-gray-600 mt-2">{plan.plan_description}</p>

                <p className="text-3xl font-bold text-gray-800 mt-4">
                  {plan.plan_price}/{plan.plan_period}
                </p>
                <button
                  onClick={() => handleChoosePlan(plan)}
                  className="mt-4 w-full bg-[#242645] text-white py-2 rounded-lg hover:bg-[#D9D9D9] hover:text-[#242645] transition duration-300"
                >
                  Choose plan
                </button>

                <ul className="mt-4 space-y-2">
                  <li className="flex items-center text-gray-700">
                    <span className="text-green-500 mr-2">✔</span>
                    Up to {plan.plan_transcription_limit} Try of transcription
                  </li>
                  <li className="flex items-center text-gray-700">
                    <span className="text-green-500 mr-2">✔</span>
                    Up to {plan.plan_translation_limit} translated words
                  </li>
                  <li className="flex items-center text-gray-700">
                    <span className="text-green-500 mr-2">✔</span>
                    Standard support
                  </li>
                  <li className="flex items-center text-gray-700">
                    <span className="text-green-500 mr-2">✔</span>
                    Access to all languages
                  </li>
                </ul>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default Plans;