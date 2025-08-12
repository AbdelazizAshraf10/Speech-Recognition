import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

function Help() {
  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Help Content */}
      <motion.main
        className="help-container max-w-3xl mx-auto p-8 mt-10 bg-white rounded-lg shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          How to Use SpeechFlow
        </h1>
        <p className="text-gray-600 mb-4">
          <strong className="text-gray-800">SpeechFlow</strong> is a web-based
          application that converts your voice into written text using modern AI
          technology. It's fast, accurate, and very easy to use. Here's how it
          works:
        </p>

        <ol className="list-decimal pl-5 mb-6 text-gray-600 space-y-2">
          <li>
            <strong className="text-gray-800">Sign up</strong> for a free
            account to get started.
          </li>
          <li>
            <strong className="text-gray-800">Login</strong> to your dashboard.
          </li>
          <li>
            Click on the{" "}
            <strong className="text-gray-800">"Start Recording"</strong> button
            and begin speaking.
          </li>
          <li>Watch your speech instantly convert into text.</li>

        </ol>

        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Features:</h2>
        <ul className="list-disc pl-5 mb-6 text-gray-600 space-y-2">
          <li>🎙️ Real-time voice to text conversion</li>
          <li>🌍 Supports multiple languages</li>
          <li>💾 Export transcripts as .txt or .pdf</li>
          <li>🔒 Your data is private and secure</li>
        </ul>

        <p className="text-gray-600 text-center">
          If you need more help, feel free to{" "}
          <a
            href="#"
            className="text-blue-500 hover:underline"
            onClick={(e) => e.preventDefault()} // Placeholder for contact support
          >
            contact our support team
          </a>
          .
        </p>
      </motion.main>
    </div>
  );
}

export default Help;
