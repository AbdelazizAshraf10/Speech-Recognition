import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Pending() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  console.log("token:", token);
  const paymentId = localStorage.getItem("paymentId");
  const planId = localStorage.getItem("planId");
  const planPrice = localStorage.getItem("planPrice");
  const [paymentWindow, setPaymentWindow] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Auto-dismiss error message after 12 seconds
  useEffect(() => {
    if (message.text) {
      console.log("Pending: Displaying message:", message.text);
      const timer = setTimeout(() => {
        console.log("Pending: Clearing message after 12 seconds");
        setMessage({ text: "", type: "" });
      }, 6000);
      return () => {
        console.log("Pending: Cleaning up timer");
        clearTimeout(timer);
      };
    }
  }, [message]);

  useEffect(() => {
    const windowRef = window.open("", "_blank");
    setPaymentWindow(windowRef);

    let attempts = 0;
    const maxAttempts = 24;

    const checkPaymentStatus = setInterval(async () => {
      attempts++;
      console.log(`Pending: Attempt ${attempts} of ${maxAttempts}`);
      try {
        const response = await axios.get(`http://127.0.0.1:8000/api/get-payment-status/${paymentId}`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 6000, // Timeout after 5 seconds
        });

        console.log("Pending: Payment Status:", response);

        if (response.status === 200) {
          clearInterval(checkPaymentStatus);
          if (paymentWindow) paymentWindow.close();
          console.log("Pending: Setting success message for Home");
          localStorage.setItem("paymentMessage", "Subscribed Successfully");
          navigate("/Home");
        } else if (response.status === 400 || attempts >= maxAttempts) {
          clearInterval(checkPaymentStatus);
          if (paymentWindow) paymentWindow.close();
          console.log("Pending: Setting failure message (status 400 or max attempts), redirecting with planId:", planId, "planPrice:", planPrice);
          setMessage({ text: "Payment Failed, Try Again", type: "error" });
          setTimeout(() => {
            navigate(`/app/CheckOut/${planId}`, { state: { planId, planPrice } });
          },5000 ); // Navigate after message clears
        }
      } catch (error) {
        console.error("Pending: Status error:", error);
        if (error.response.status === 401) {
          setMessage({ text: 'Unauthorized. Please log in again.', type: 'error' });
          localStorage.clear();
          navigate('/app/Login');
        }
        if (error.code === 'ECONNABORTED') {
          console.log("Pending: Request timed out after 5 seconds");
        }
        if ((error.response && error.response.status === 400) || attempts >= maxAttempts) {
          clearInterval(checkPaymentStatus);
          if (paymentWindow) paymentWindow.close();
          console.log("Pending: Setting failure message (error or max attempts), redirecting with planId:", planId, "planPrice:", planPrice);
          setMessage({ text: "Payment Failed, Try Again", type: "error" });
          setTimeout(() => {
            navigate(`/app/CheckOut/${planId}`, { state: { planId, planPrice } });
          },5000 ); // Navigate after message clears
        }
      }
    }, 5000); // Poll every 4 seconds

    return () => {
      console.log("Pending: Cleaning up interval");
      clearInterval(checkPaymentStatus);
      if (paymentWindow) paymentWindow.close();
    };
  }, [navigate, paymentId, planId, planPrice, token]);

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
      <div className="text-center mt-20">
        {message.text && (
          <div
            className={`floating-message ${message.type} ${message.text ? "" : "hide"}`}
          >
            {message.text}
          </div>
        )}
        <h2 className="text-2xl font-bold text-[#242645]">Please Complete Your Payment</h2>
        <p>The page will redirect automatically after 2 minutes if the payment isn’t completed.</p>
      </div>
    </>
  );
}

export default Pending;