import Layout from "../components/Layout";
import { useState } from "react";
import { Send } from "lucide-react";

import { askCopilot }
from "../services/copilotService";

export default function Copilot() {

  const [question, setQuestion] = useState("");

  const [messages, setMessages] = useState<{ sender: string; text: string }[]>([
    {
      sender: "ai",
      text:
        "Hello! I am Pangyo Flow AI Copilot. Ask me anything about congestion, forecasting, network health or traffic risk."
    }
  ]);

  const handleAsk = async () => {

    if (!question.trim()) return;

    const userMessage = {
      sender: "user",
      text: question
    };

    setMessages(prev => [
      ...prev,
      userMessage
    ]);

    try {

      const result =
        await askCopilot(question);

      const aiMessage = {
        sender: "ai",
        text: result.response
      };

      setMessages(prev => [
        ...prev,
        aiMessage
      ]);

    } catch (error) {

      console.log(error);

      setMessages(prev => [
        ...prev,
        {
          sender: "ai",
          text:
            "Sorry, I could not process your request."
        }
      ]);
    }

    setQuestion("");
  };

  return (

    <Layout>

      <div className="grid grid-cols-[2fr_1fr] gap-6 min-h-[80vh]">

        {/* CHAT SECTION */}

        <div className="bg-white rounded-3xl p-6 shadow-sm flex flex-col">

          <h1 className="text-3xl font-bold mb-2">
            AI Traffic Copilot
          </h1>

          <p className="text-gray-500 mb-6">
            Ask questions about traffic conditions,
            congestion and network health.
          </p>

          {/* Chat Messages */}

          <div className="flex-1 overflow-y-auto bg-[#f7f7fb] rounded-3xl p-6 space-y-6">

            {messages.map((msg, index) => (

              <div
                key={index}
                className={
                  msg.sender === "user"
                    ? "flex justify-end"
                    : "flex justify-start"
                }
              >

                <div
                  className={
                    msg.sender === "user"
                      ? "bg-[#625ca8] text-white rounded-3xl px-6 py-4 max-w-[75%]"
                      : "bg-white border rounded-3xl px-6 py-4 max-w-[75%]"
                  }
                >

                  <p>{msg.text}</p>

                </div>

              </div>

            ))}

          </div>

          {/* Input Area */}

          <div className="flex gap-4 mt-6">

            <input
              type="text"
              placeholder="Ask the AI Copilot..."
              value={question}
              onChange={(e) =>
                setQuestion(e.target.value)
              }
              className="flex-1 border rounded-2xl px-5 py-4"
            />

            <button
              onClick={handleAsk}
              className="bg-[#625ca8] text-white px-8 rounded-2xl hover:bg-[#4f498e]"
            >

              <Send size={24} />

            </button>

          </div>

        </div>

        {/* RIGHT PANEL */}

        <div className="space-y-6">

          <div className="bg-white rounded-3xl p-6 shadow-sm">

            <h2 className="text-2xl font-bold mb-5">
              Suggested Questions
            </h2>

            <div className="space-y-4">

              <button
                onClick={() =>
                  setQuestion(
                    "Which segment is most risky?"
                  )
                }
                className="w-full text-left border rounded-2xl p-4 hover:bg-gray-50"
              >
                Which segment is most risky?
              </button>

              <button
                onClick={() =>
                  setQuestion(
                    "Summarize network health."
                  )
                }
                className="w-full text-left border rounded-2xl p-4 hover:bg-gray-50"
              >
                Summarize network health.
              </button>

              <button
                onClick={() =>
                  setQuestion(
                    "How can congestion be reduced?"
                  )
                }
                className="w-full text-left border rounded-2xl p-4 hover:bg-gray-50"
              >
                How can congestion be reduced?
              </button>

              <button
                onClick={() =>
                  setQuestion(
                    "Give traffic intervention suggestions."
                  )
                }
                className="w-full text-left border rounded-2xl p-4 hover:bg-gray-50"
              >
                Give traffic intervention suggestions.
              </button>

            </div>

          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm">

            <h2 className="text-2xl font-bold mb-4">
              Copilot Capabilities
            </h2>

            <ul className="space-y-3">

              <li>🚦 Congestion Analysis</li>
              <li>⚠ Risk Assessment</li>
              <li>📈 Forecast Interpretation</li>
              <li>🛣 Traffic Optimization</li>
              <li>🤖 Smart Recommendations</li>

            </ul>

          </div>

        </div>

      </div>

    </Layout>

  );
}
