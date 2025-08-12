import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";

function CheckOut() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { planId: planIdFromState, planPrice: planPriceFromState } = location.state || {};
  const [message, setMessage] = useState({ text: "", type: "" });

  const chosenPlan = JSON.parse(localStorage.getItem("chosenPlan")) || {};
  const planId = planIdFromState || id || chosenPlan.plan_id || 1;
  const planPrice = planPriceFromState || chosenPlan.plan_price || "0 EGP";

  const UserID = localStorage.getItem("user_id") ;
  const token = localStorage.getItem("token");
  console.log("UserID:", UserID);
  console.log("token:", token);

  // Auto-dismiss message after 12 seconds
  useEffect(() => {
    if (message.text) {
      console.log("CheckOut: Displaying message:", message.text);
      const timer = setTimeout(() => {
        console.log("CheckOut: Clearing message after 12 seconds");
        setMessage({ text: "", type: "" });
      }, 5000);
      return () => {
        console.log("CheckOut: Cleaning up timer");
        clearTimeout(timer);
      };
    }
  }, [message]);

  useEffect(() => {
    console.log("CheckOut: Chosen Plan ID:", planId);
    console.log("CheckOut: Chosen Plan Price:", planPrice);
  }, [planId, planPrice]);

  const validationSchema = Yup.object().shape({
    firstName: Yup.string().required("First Name is required"),
    lastName: Yup.string().required("Last Name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    phoneNumber: Yup.string().required("Phone Number is required"),
  });

  const formik = useFormik({
    initialValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
    },
    validationSchema,
    onSubmit: (values) => {
      axios
        .post(
          "http://127.0.0.1:8000/api/payment-process",
          {
            user_id: UserID,
            plan_id: planId,
            first_name: values.firstName,
            last_name: values.lastName,
            email: values.email,
            phone_number: values.phoneNumber,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        )
        .then((response) => {
          if (response.status === 200) {
            localStorage.setItem("paymentId", response.data.payment_id);
            localStorage.setItem("planId", planId);
            localStorage.setItem("planPrice", planPrice);
            window.open(response.data.payment_url, "_blank");
            navigate("/app/pending");
          } else {
            console.warn("CheckOut: Unexpected status:", response.status);
            setMessage({
              text: "Payment process failed. Try again.",
              type: "error",
            });
          }
        })
        .catch((error) => {
          if (error.response.status === 404) {
            console.error("Invalid Payment ID", error);
          }else if (error.response.status === 400) {
          console.error("you are subscribed already", error);
          setMessage({
            text: "You are subscribed already",
            type: "error",
          }); }
          else if (error.response.status === 401) {
            console.error("Unauthorized user", error);
            setMessage({ text: 'Unauthorized. Please log in again.', type: 'error' });
            localStorage.clear();
            navigate('/app/Login');

          } else if(error.response.status === 422) {
            console.error("Invalid data", error);

          }
          else {
            console.error("CheckOut: Error during payment process:", error);

          }
        });
    },
  });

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
      <div>
        {message.text && (
          <div
            className={`floating-message ${message.type} ${message.text ? "" : "hide"}`}
          >
            {message.text}
          </div>
        )}
        <motion.div
          className="max-w-md mx-auto mt-10 p-6 space-y-10 bg-white rounded-lg shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-2xl font-bold text-center text-[#242645] mb-6">CheckOut Details</h2>
          <form onSubmit={formik.handleSubmit} className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm font-bold text-gray-600 mb-1">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={formik.values.firstName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="w-full p-2 border-b border-gray-300 focus:outline-none focus:border-[#242645] text-black"
                  placeholder="First Name"
                />
                {formik.touched.firstName && formik.errors.firstName && (
                  <div className="text-sm text-red-500 mt-1">{formik.errors.firstName}</div>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-sm font-bold text-gray-600 mb-1">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={formik.values.lastName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="w-full p-2 border-b border-gray-300 focus:outline-none focus:border-[#242645] text-black"
                  placeholder="Last Name"
                />
                {formik.touched.lastName && formik.errors.lastName && (
                  <div className="text-sm text-red-500 mt-1">{formik.errors.lastName}</div>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-600 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full p-2 border-b border-gray-300 focus:outline-none focus:border-[#242645] text-black"
                placeholder="Email"
              />
              {formik.touched.email && formik.errors.email && (
                <div className="text-sm text-red-500 mt-1">{formik.errors.email}</div>
              )}
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-600 mb-1">Phone Number</label>
              <input
                type="tel"
                name="phoneNumber"
                value={formik.values.phoneNumber}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full p-2 border-b border-gray-300 focus:outline-none focus:border-[#242645] text-black"
                placeholder="Phone Number"
              />
              {formik.touched.phoneNumber && formik.errors.phoneNumber && (
                <div className="text-sm text-red-500 mt-1">{formik.errors.phoneNumber}</div>
              )}
            </div>
            <div className="flex justify-between text-sm font-bold text-[#242645] mt-9 border-2 border-[#C7C7C7] bg-[#C7C7C7] rounded-lg py-4 px-5">
              <span>Total Amount:</span>
              <span>{planPrice}</span>
            </div>
            <motion.button
              type="submit"
              className="w-full bg-[#242645] font-bold text-white py-3 mt-3 rounded-lg hover:bg-[#A1A1A1] hover:text-[#242645] transition duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              CheckOut
            </motion.button>
          </form>
        </motion.div>
      </div>
    </>
  );
}

export default CheckOut;