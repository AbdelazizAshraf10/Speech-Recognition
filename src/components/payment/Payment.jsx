import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Payment() {
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [message, setMessage] = useState({ text: "", type: "" });
  const UserID = localStorage.getItem("user_id");
  const token = localStorage.getItem("token");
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

  useEffect(() => {
    console.log("Payment: UserID:", UserID);
    console.log("Payment: token:", token);

    if (!UserID || !token) {
      console.error("Payment: Missing UserID or token");
      setMessage({ text: "Missing user ID or token. Please log in again.", type: "error" });
      navigate('/app/Login');
      return;
    }

    axios.get(`http://127.0.0.1:8000/api/show-payments/${UserID}`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
    })
    .then(function (response) {
      console.log("Payment: API Response:", response.data);
      const payments = response.data.payments || [];
      setPaymentHistory(payments);
       
      console.log("Payment: Set paymentHistory:", payments);
    })
    .catch(function (error) {
      console.error("Payment: API Error:", error);
      if (error.response?.status === 401) {
        setMessage({ text: "Unauthorized. Please log in again.", type: "error" });
        localStorage.clear();
        navigate('/app/Login');
      } else if (error.response?.status === 404) {
        setMessage({ text: "No payment history found for this user.", type: "error" });
        setPaymentHistory([]);
      } else if (error.response) {
        setMessage({ text: `Failed to load payment history (Status: ${error.response.status}). Please try again.`, type: "error" });
        setPaymentHistory([]);
      } else {
        setMessage({ text: "An unexpected error occurred. Please try again.", type: "error" });
        setPaymentHistory([]);
      }
    });
  }, [navigate]);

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
      <div className="flex justify-center items-center min-h-screen p-6">
        {/* Floating Message */}
        {message.text && (
          <div
            className={`floating-message ${message.type} ${message.text ? "" : "hide"}`}
          >
            {message.text}
          </div>
        )}

        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Payment History</h2>
          {paymentHistory.length === 0 ? (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">No Payment History Available</h2>
              <p className="text-gray-600">It looks like you haven’t made any payments yet.</p>
            </div>
          ) : (
            <motion.div
              className="flex flex-wrap gap-6 justify-center"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
              }}
            >
              {paymentHistory.map((payment, index) => (
                <motion.div
                  key={payment.payment_id}
                  className="w-auto p-6 border border-gray-200 rounded-lg shadow-md bg-white"
                  variants={{
                    hidden: { opacity: 0, x: -20 },
                    visible: { opacity: 1, x: 0 }
                  }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">First Name:</span>
                      <span className="text-gray-800">{payment.first_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Last Name:</span>
                      <span className="text-gray-800">{payment.last_name}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-gray-600 font-medium">Email:</span>
                      <span className="text-gray-800">{payment.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Phone:</span>
                      <span className="text-gray-800">{payment.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Currency:</span>
                      <span className="text-gray-800">{payment.payment_currency}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Status:</span>
                      <span className={`text-gray-800 capitalize ${payment.payment_status === "approved" ? "text-green-600" : payment.payment_status === "pending" ? "text-[#EFA600]" : "text-red-600"}`}>
                        {payment.payment_status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Time Ago:</span>
                      <span className="text-gray-800">{payment.time_ago}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
}

export default Payment;