import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

function Section({ sectionId, setFeedbackMessage, initialTranscription, initialTranslations, initialAudioPath }) {
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [transcriptions, setTranscriptions] = useState(initialTranscription ? [initialTranscription] : []); // [{ transcriptionId, text }]
  const [translations, setTranslations] = useState(initialTranslations || []); // [{ transcriptionId, language, languageCode, text }]
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [recognition, setRecognition] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioChunks, setAudioChunks] = useState([]);
  const [selectedFile, setSelectedFile] = useState(initialAudioPath ? { name: initialAudioPath.split('/').pop() } : null);
  const [isLocked, setIsLocked] = useState(!!initialTranscription); // Lock if initial transcription exists
  const [languages, setLanguages] = useState([]);

  const API_KEY = "AIzaSyBhAU-eylAZ_iZflmOuwCRiwnu9LZqI10E";

  // Auto-dismiss message after 6 seconds
  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => {
        setMessage({ text: "", type: "" });
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  // Fetch supported languages from Google Translate API
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await fetch(
          `https://translation.googleapis.com/language/translate/v2/languages?target=en&key=${API_KEY}`
        );
        const data = await response.json();
        if (response.ok && data.data && data.data.languages) {
          const sortedLanguages = data.data.languages.sort((a, b) =>
            a.name.localeCompare(b.name)
          );
          setLanguages(sortedLanguages);
        } else {
          throw new Error(data.error?.message || "Failed to fetch languages");
        }
      } catch (error) {
        console.error(`Fetch languages error [Section ${sectionId}]:`, error);
        setMessage({
          text: "Failed to load languages. Please try again.",
          type: "error",
        });
      }
    };
    fetchLanguages();
  }, [sectionId]);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recog = new SpeechRecognition();
      recog.continuous = true;
      recog.interimResults = true;
      recog.lang = "en-US";

      recog.onresult = () => {
        console.log(
          `Recognition result [Section ${sectionId}]: Local transcription disabled`
        );
      };

      recog.onerror = (event) => {
        console.error(
          `Speech recognition error [Section ${sectionId}]:`,
          event.error
        );
        setMessage({
          text: `Recognition error: ${event.error}`,
          type: "error",
        });
        setIsRecording(false);
      };

      recog.onend = () => {
        console.log(`Recognition ended [Section ${sectionId}]`);
        setIsRecording(false);
      };

      setRecognition(recog);
    } else {
      setMessage({
        text: "Speech recognition is not supported in this browser. Please use Google Chrome.",
        type: "error",
      });
    }
  }, [sectionId]);

  const startRecording = async () => {
    if (isLocked) {
      setMessage({
        text: "This section is locked. Please create a new section to transcribe new audio.",
        type: "error",
      });
      return;
    }

    if (recognition) {
      try {
        setTranscriptions([]);
        setTranslations([]);
        setMessage({ text: "", type: "" });
        setAudioChunks([]);
        setSelectedFile(null);
        setSelectedLanguage("");

        recognition.start();

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        const recorder = new MediaRecorder(stream);
        setMediaRecorder(recorder);

        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            setAudioChunks((prev) => [...prev, event.data]);
          }
        };

        recorder.onstop = () => {
          const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
          sendAudioToBackend(audioBlob, `recording_section_${sectionId}.webm`);
          stream.getTracks().forEach((track) => track.stop());
        };

        recorder.start();
        setIsRecording(true);
      } catch (err) {
        console.error(`Start recording failed [Section ${sectionId}]:`, err);
        setMessage({
          text: "Failed to start recording. Please check microphone permissions.",
          type: "error",
        });
        setIsRecording(false);
      }
    } else {
      setMessage({ text: "Recognition not initialized", type: "error" });
    }
  };

  const stopRecording = () => {
    if (recognition && mediaRecorder) {
      console.log(`Stopping recording [Section ${sectionId}]...`);
      recognition.stop();
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = (event) => {
    if (isLocked) {
      setMessage({
        text: "This section is locked. Please create a new section to transcribe new audio.",
        type: "error",
      });
      return;
    }

    const file = event.target.files[0];
    if (file) {
      const maxSize = 5_000_000; // 5MB in bytes
      if (file.size > maxSize) {
        setMessage({
          text: "Invalid file: Too large, must be 5MB or less.",
          type: "error",
        });
        setSelectedFile(null);
        return;
      }

      const validTypes = [
        "audio/mp3",
        "audio/mpeg",
        "audio/wav",
        "audio/ogg",
        "audio/flac",
        "audio/aac",
        "audio/x-m4a",
        "audio/webm",
        "audio/mp4",
        "video/mp4",
      ];
      if (validTypes.includes(file.type)) {
        setSelectedFile(file);
        setMessage({ text: "", type: "" });
        setTranscriptions([]);
        setTranslations([]);
        setSelectedLanguage("");
        sendAudioToBackend(file, file.name);
      } else {
        setMessage({
          text: "Invalid file format. Please upload MP3, WAV, OGG, FLAC, AAC, ALAC, WEBM, or MP4.",
          type: "error",
        });
        setSelectedFile(null);
      }
    }
  };

  const sendAudioToBackend = async (audioBlob, fileName) => {
    try {
      const token = localStorage.getItem("token");
      const user_id = localStorage.getItem("user_id");
      const screen_id = localStorage.getItem("selectedChatId");
      console.log(`User ID [Section ${sectionId}]:`, user_id);
      console.log(`Screen ID [Section ${sectionId}]:`, screen_id);
      if (!token) {
        setMessage({
          text: "You must be logged in to transcribe audio.",
          type: "error",
        });
        navigate("/app/Login");
        return;
      }
      if (!user_id || !screen_id) {
        setMessage({ text: "User ID or Screen ID is missing.", type: "error" });
        navigate("/app/Home");
        return;
      }

      const formData = new FormData();
      formData.append("audio", audioBlob, fileName);
      formData.append("user_id", user_id);
      formData.append("screen_id", screen_id);

      console.log(`Sending audio to backend [Section ${sectionId}]:`, {
        fileName,
        user_id,
        screen_id,
      });

      const response = await fetch("http://127.0.0.1:8000/api/transcribe", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      console.log(`Transcription response [Section ${sectionId}]:`, data);

      if (response.status === 200) {
        setTranscriptions([
          {
            transcriptionId: data.transcription_id,
            text: data.text_content || "No transcription available",
          },
        ]);
        setMessage({ text: "Transcription successful!", type: "success" });
      } else {
        throw new Error(data.error || `HTTP ${response.status}`);
      }
    } catch (error) {
      console.error(`Upload error [Section ${sectionId}]:`, error.message);
      if (
        error.message.includes("Unauthorized") ||
        error.message.includes("401")
      ) {
        setMessage({
          text: "Unauthorized. Please log in again.",
          type: "error",
        });
        localStorage.clear();
        navigate("/app/Login");
      } else if (error && error.status === 404) {
        console.log(error.response);
      } else if (error && error.status === 400) {
        console.log(error.response);
      } else if (
        error &&
        (error.status === 403 || error.status === 406 || error.status === 409)
      ) {
        setMessage({
          text: `Failed to transcribe audio: ${error.message}`,
          type: "error",
        });
      } else {
        setMessage({
          text: `Failed to transcribe audio: ${error.message}`,
          type: "error",
        });
      }
    }
  };

  const translateText = async (transcriptionId, targetLangCode, targetLang) => {
    try {
      const token = localStorage.getItem("token");
      const user_id = localStorage.getItem("user_id");
      if (!token) {
        setMessage({
          text: "You must be logged in to translate.",
          type: "error",
        });
        navigate("/app/Login");
        return;
      }
      if (!user_id) {
        setMessage({ text: "User ID is missing.", type: "error" });
        navigate("/app/Home");
        return;
      }

      const response = await fetch("http://127.0.0.1:8000/api/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: parseInt(user_id),
          transcription_id: transcriptionId,
          target_language_code: targetLangCode,
          target_language: targetLang,
        }),
      });

      const data = await response.json();
      console.log(`Translation response [Section ${sectionId}]:`, data);

      if (response.ok) {
        setTranslations((prev) => [
          ...prev,
          {
            transcriptionId,
            language: targetLang,
            languageCode: targetLangCode,
            text: data.translatedText || "No translation available",
          },
        ]);
        setMessage({ text: "Translation successful!", type: "success" });
      } else {
        throw new Error(data.error || `HTTP ${response.status}`);
      }
    } catch (error) {
      console.error(`Upload error [Section ${sectionId}]:`, error.message);
      if (
        error.message.includes("Unauthorized") ||
        error.message.includes("401")
      ) {
        setMessage({
          text: "Unauthorized. Please log in again.",
          type: "error",
        });
        localStorage.clear();
        navigate("/app/Login");
      } else if (error && error.status === 404) {
        console.log(error.response);
      } else if (
        error &&
        (error.status === 403 || error.status === 406 || error.status === 409)
      ) {
        setMessage({
          text: `Failed to transcribe audio: ${error.message}`,
          type: "error",
        });
      } else {
        setMessage({
          text: `Failed to transcribe audio: ${error.message}`,
          type: "error",
        });
      }
    }
  };

  const handleLanguageChange = (e) => {
    const langCode = e.target.value;
    if (!langCode || transcriptions.length === 0) return;

    const lang = languages.find((l) => l.language === langCode);
    if (!lang) return;

    setSelectedLanguage(langCode);
    const currentTranscription = transcriptions[0];
    translateText(currentTranscription.transcriptionId, langCode, lang.name);
  };

  const currentTranscription =
    transcriptions.length > 0 ? transcriptions[0] : null;
  const currentTranslations = translations.filter(
    (t) => t.transcriptionId === (currentTranscription?.transcriptionId || -1)
  );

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
      <motion.div
        className="bg-[#EFF0F2] border text-center justify-center space-y-7 items-center p-6 rounded-lg shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Floating Message */}
        {message.text && (
          <div
            className={`floating-message ${message.type} ${
              message.text ? "" : "hide"
            }`}
          >
            {message.text}
          </div>
        )}

        <h2 className="text-xl font-bold text-black mb-4">
          Convert Speech to Text
        </h2>
        <div className="flex gap-4 justify-center mb-4">
          <motion.button
            className={`flex gap-2 ${
              isRecording ? "bg-green-800" : "bg-green-600"
            } hover:bg-green-500 text-white px-4 py-2 rounded ${
              isLocked ? "opacity-50 cursor-not-allowed" : ""
            }`}
            onClick={startRecording}
            disabled={isRecording || isLocked}
            whileHover={{ scale: isLocked ? 1 : 1.05 }}
            whileTap={{ scale: isLocked ? 1 : 0.95 }}
          >
            <span>🎙️</span> Start Recording
          </motion.button>
          <motion.button
            className="flex gap-2 bg-gray-300 hover:bg-gray-400 text-black px-4 py-2 rounded"
            onClick={stopRecording}
            disabled={!isRecording}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-red-600">●</span> Stop Recording
          </motion.button>
        </div>
        <div className="mb-4">
          <motion.label
            className={`bg-gray-200 text-black px-4 py-2 rounded ${
              isLocked ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
            }`}
            whileHover={{
              scale: isLocked ? 1 : 1.05,
              transition: { type: "spring", stiffness: 300 },
            }}
          >
            Choose Audio File
            <input
              type="file"
              accept="audio/mp3,audio/mpeg,audio/wav,audio/ogg,audio/flac,audio/aac,audio/x-m4a,audio/webm,audio/mp4,video/mp4"
              onChange={handleFileUpload}
              className="hidden"
              disabled={isLocked}
            />
            <span className="text-gray-500 ml-2">
              {selectedFile ? selectedFile.name : "No file chosen"}
            </span>
          </motion.label>
        </div>
        <div className="mb-4">
          <select
            className="bg-gray-200 text-black px-4 py-2 rounded"
            value={selectedLanguage}
            onChange={handleLanguageChange}
            disabled={!currentTranscription}
          >
            <option value="">Select Language</option>
            {languages.map((lang) => (
              <option key={lang.language} value={lang.language}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
        <motion.div
          className="bg-gray-100 p-4 border-2 border-gray-300 rounded-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h3 className="text-lg font-semibold text-black mb-2">
            Transcribed Text:
          </h3>
          <p className="text-gray-700">
            {currentTranscription?.text || "Text will appear here..."}
          </p>
        </motion.div>
        {currentTranslations.map((translation, index) => (
          <motion.div
            key={index}
            className="bg-gray-100 p-4 border-2 border-gray-300 rounded-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-lg font-semibold text-black mb-2">
              Translated Text ({translation.language}):
            </h3>
            <p className="text-gray-700">{translation.text}</p>
          </motion.div>
        ))}
      </motion.div>
    </>
  );
}

function SpeechToTextPage() {
  const [sections, setSections] = useState([]); // Dynamically populated from fetched data
  const [rating, setRating] = useState(0); // Initial rating from fetched data
  const [hoverRating, setHoverRating] = useState(0); // State for hover effect
  const [feedbackMessage, setFeedbackMessage] = useState({
    text: "",
    type: "",
  }); // State for feedback messages
  const [screenName, setScreenName] = useState(""); // Screen name from fetched data
  const [fetchedTranscriptions, setFetchedTranscriptions] = useState([]); // Store fetched transcriptions
  const [screenId, setScreenId] = useState(localStorage.getItem("selectedChatId")); // Track screenId changes
  const navigate = useNavigate();

  // Update screenId when localStorage changes
  useEffect(() => {
    const checkScreenId = () => {
      const currentScreenId = localStorage.getItem("selectedChatId");
      if (currentScreenId !== screenId) {
        setScreenId(currentScreenId);
      }
    };

    // Check immediately and set up interval
    checkScreenId();
    const interval = setInterval(checkScreenId, 500); // Poll every 500ms

    return () => clearInterval(interval); // Cleanup on unmount
  }, [screenId]);

  // Fetch screen data whenever screenId changes
  useEffect(() => {
    const fetchScreenData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setFeedbackMessage({
            text: "You must be logged in to view this screen.",
            type: "error",
          });
          navigate("/app/Login");
          return;
        }

        if (!screenId) {
          setFeedbackMessage({ text: "Screen ID is missing.", type: "error" });
          navigate("/app/Home");
          return;
        }

        // Reset state before fetching new data
        setSections([]);
        setScreenName("");
        setRating(0);
        setFetchedTranscriptions([]);
        setFeedbackMessage({ text: "", type: "" });

        const response = await fetch(`http://127.0.0.1:8000/api/show-screen/${screenId}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();
        console.log("Fetched screen data:", data);

        if (response.ok) {
          setScreenName(data.screen_name || "Unnamed Chat");
          setFetchedTranscriptions(data.transcriptions || []);
          setRating(data.feedback || 0); // Set initial rating from fetched feedback

          // Map transcriptions to sections
          const transcriptionSections = (data.transcriptions || []).map((transcription, index) => ({
            sectionId: index + 1,
            initialTranscription: {
              transcriptionId: transcription.transcription_id,
              text: transcription.text_content,
            },
            initialTranslations: (transcription.translations || []).map((translation) => ({
              transcriptionId: transcription.transcription_id,
              language: translation.target_language,
              languageCode: translation.target_language, // Assuming language code same as name for simplicity
              text: translation.translated_text,
            })),
            initialAudioPath: transcription.audio_path,
          }));

          setSections(transcriptionSections);
        } else {
          throw new Error(data.error || `HTTP ${response.status}`);
        }
      } catch (error) {
        console.error("Fetch screen data error:", error.message);
        if (
          error.message.includes("Unauthorized") ||
          error.message.includes("401")
        ) {
          setFeedbackMessage({
            text: "Unauthorized. Please log in again.",
            type: "error",
          });
          localStorage.clear();
          navigate("/app/Login");
        } else if(error.message.includes("404")){ (
          console.log(error.response) 
          
        )
        } else {
          setFeedbackMessage({
            text: `Failed to fetch screen data: ${error.message}`,
            type: "error",
          });
        }
      }
    };

    fetchScreenData();
  }, [screenId, navigate]); // Re-run when screenId changes

  const addNewSection = () => {
    setSections((prev) => [
      ...prev,
      { sectionId: prev.length + 1, initialTranscription: null, initialTranslations: [], initialAudioPath: null },
    ]);
  };

  // Auto-dismiss feedback message after 6 seconds
  useEffect(() => {
    if (feedbackMessage.text) {
      const timer = setTimeout(() => {
        setFeedbackMessage({ text: "", type: "" });
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [feedbackMessage]);

  const submitFeedback = async (selectedRating) => {
    try {
      const token = localStorage.getItem("token");
      const screen_id = localStorage.getItem("selectedChatId");
      console.log("Submitting feedback with screen_id:", screen_id);

      if (!token) {
        setFeedbackMessage({
          text: "You must be logged in to submit feedback.",
          type: "error",
        });
        navigate("/app/Login");
        return;
      }

      if (!screen_id) {
        setFeedbackMessage({ text: "Screen ID is missing.", type: "error" });
        navigate("/app/Home");
        return;
      }

      const response = await fetch("http://127.0.0.1:8000/api/leave-feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          screen_id: parseInt(screen_id),
          feedback: selectedRating,
        }),
      });

      const data = await response.json();
      console.log("Feedback response:", data);

      if (response.ok) {
        setFeedbackMessage({ text: "Feedback submitted!", type: "success" });
        setHoverRating(0); // Reset hover effect only
      } else {
        throw new Error(data.error || `HTTP ${response.status}`);
      }
    } catch (error) {
      console.error("Feedback submission error:", error.message);
      if (
        error.message.includes("Unauthorized") ||
        error.message.includes("401")
      ) {
        setFeedbackMessage({
          text: "Unauthorized. Please log in again.",
          type: "error",
        });
        localStorage.clear();
        navigate("/app/Login");
      } else if(error.message.includes("404") || error.message.includes("400")){
        {
        console.log(error.response)
      }
      } else {
        setFeedbackMessage({
          text: `Failed to submit feedback: ${error.message}`,
          type: "error",
        });
      }
    }
  };

  const handleStarClick = (star) => {
    setRating(star); // Set the rating
    submitFeedback(star); // Immediately submit the feedback
  };

  return (
    <div className="space-y-6 p-4">
      {/* Floating Feedback Message */}
      {feedbackMessage.text && (
        <div
          className={`floating-message ${feedbackMessage.type} ${
            feedbackMessage.text ? "" : "hide"
          }`}
        >
          {feedbackMessage.text}
        </div>
      )}

      {/* Screen Name at Top Left */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-black">{screenName}</h1>
      </div>

      {sections.map((section) => (
        <Section
          key={section.sectionId}
          sectionId={section.sectionId}
          setFeedbackMessage={setFeedbackMessage}
          initialTranscription={section.initialTranscription}
          initialTranslations={section.initialTranslations}
          initialAudioPath={section.initialAudioPath}
        />
      ))}
      <div className="flex justify-center">
        <motion.button
          className="bg-[#242645] hover:bg-[#C7C7C7] hover:text-[#242645] text-white px-4 py-2 rounded flex items-center gap-2"
          onClick={addNewSection}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <span>+</span> Add New Section
        </motion.button>
      </div>
      <div>
        {/* Feedback Section */}
        <div className="flex flex-col items-center mt-20">
          <h3 className="text-lg font-semibold text-black mb-2">
            Rate Your Experience
          </h3>
          <div className="flex gap-1 mb-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`text-2xl cursor-pointer transition-colors ${
                  star <= (hoverRating || rating)
                    ? "text-yellow-500"
                    : "text-gray-300"
                } hover:text-yellow-500`}
                onClick={() => handleStarClick(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
              >
                ★
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SpeechToTextPage;