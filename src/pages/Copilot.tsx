import Layout from "../components/Layout";
import { useState } from "react";
import { Send } from "lucide-react";

export default function Copilot() {
  const [question, setQuestion] = useState("");

  return (
    <Layout>
      <div className="grid grid-cols-3 gap-6">

        {/* LEFT SIDE */}

        <div className="col-span-2 bg-white rounded-3xl shadow-sm p-6">

          <h1 className="text-4xl font-bold mb-2">
            AI Cognitive Copilot
          </h1>

          <p className="text-gray-500 mb-8">
            Query network health using natural language.
          </p>

          {/* Chat Area */}

          <div className="h-[500px] overflow-y-auto bg-[#f7f7fb] rounded-3xl p-6 space-y-6">

            {/* User */}

            <div className="flex justify-end">

              <div className="bg-[#625ca8] text-white rounded-3xl px-6 py-4 max-w-[70%]">
                Which segment is most risky?
              </div>

            </div>

            {/* AI */}

            <div className="flex justify-start">

              <div className="bg-white border rounded-3xl px-6 py-4 max-w-[70%]">

                <h3 className="font-bold mb-3">
                  AI Response
                </h3>

                <p>
                  Link 42 currently has the highest
                  accident risk score of 8.1 due to
                  high speed variance and queue tail
                  formation.
                </p>

              </div>

            </div>

            {/* User */}

            <div className="flex justify-end">

              <div className="bg-[#625ca8] text-white rounded-3xl px-6 py-4 max-w-[70%]">
                Summarize today's network health.
              </div>

            </div>

            {/* AI */}

            <div className="flex justify-start">

              <div className="bg-white border rounded-3xl px-6 py-4 max-w-[70%]">

                <h3 className="font-bold mb-3">
                  AI Summary
                </h3>

                <ul className="space-y-2">

                  <li>
                    🚦 Evening congestion expected.
                  </li>

                  <li>
                    ⚠ 7 critical segments detected.
                  </li>

                  <li>
                    🚍 Public transport intervention recommended.
                  </li>

                  <li>
                    🛣 Shoulder lane activation advised.
                  </li>

                </ul>

              </div>

            </div>

          </div>

          {/* Input */}

          <div className="mt-6 flex gap-4">

            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask the AI Copilot..."
              className="flex-1 border rounded-2xl px-6 py-4 text-lg"
            />

            <button className="bg-[#625ca8] text-white px-8 rounded-2xl hover:bg-[#4f498e]">

              <Send size={24} />

            </button>

          </div>

        </div>

        {/* RIGHT SIDE */}

        <div className="space-y-6">

          {/* Suggested Questions */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">

            <h2 className="text-2xl font-bold mb-6">
              Suggested Questions
            </h2>

            <div className="space-y-4">

              <button className="w-full text-left border rounded-2xl p-4 hover:bg-gray-50">
                Which segment is most risky?
              </button>

              <button className="w-full text-left border rounded-2xl p-4 hover:bg-gray-50">
                Why is Link 42 congested?
              </button>

              <button className="w-full text-left border rounded-2xl p-4 hover:bg-gray-50">
                Summarize today's network health.
              </button>

              <button className="w-full text-left border rounded-2xl p-4 hover:bg-gray-50">
                Suggest interventions for Link 17.
              </button>

            </div>

          </div>

          {/* AI Capabilities */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">

            <h2 className="text-2xl font-bold mb-6">
              AI Capabilities
            </h2>

            <ul className="space-y-4 text-lg">

              <li>
                🧠 Network Health Summaries
              </li>

              <li>
                🚦 Congestion Analysis
              </li>

              <li>
                ⚠ Safety Risk Interpretation
              </li>

              <li>
                📈 Forecast Explanations
              </li>

              <li>
                🚍 Optimization Strategies
              </li>

            </ul>

          </div>

        </div>

      </div>
    </Layout>
  );
}