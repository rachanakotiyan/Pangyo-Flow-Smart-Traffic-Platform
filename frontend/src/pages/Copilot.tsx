import { useState } from "react";
import { ArrowUpRight, MessageSquareText } from "lucide-react";
import Card, { ErrorBox } from "../components/Card";
import Layout from "../components/Layout";
import { askCopilot, errorMessage } from "../api";

type Message = { sender: "user" | "assistant"; text: string };

const suggestedQuestions = [
  "Which links had the highest congestion share?",
  "What does the 15-minute speed MAE tell us?",
  "When was traffic volume highest in the sample?",
  "What are the limitations of the risk index?",
];

export default function Copilot() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (value: string) => {
    const prompt = value.trim();
    if (!prompt || loading) return;

    setError("");
    setLoading(true);
    setMessages((previous) => [...previous, { sender: "user", text: prompt }]);
    try {
      const result = await askCopilot(prompt);
      setMessages((previous) => [...previous, { sender: "assistant", text: result.response }]);
      setQuestion("");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="page-stack">
        <p className="notice">
          The assistant uses dataset summaries supplied by the backend. The
          underlying readings are historical, simulated Pangyo data—not live traffic.
        </p>
        <div className="section-grid">
          <Card
            title="Conversation"
            subtitle="Ask about dataset patterns, model results, or the meaning of the proxy indicators."
            className="span-8"
          >
            <div className="chat-thread" aria-live="polite">
              {messages.length === 0 && (
                <div className="flex items-start gap-3">
                  <span className="brand-mark shrink-0"><MessageSquareText size={17} /></span>
                  <p className="text-sm leading-6 text-[#77776C]">
                    Ask a question about the Pangyo traffic sample. Responses
                    depend on the configured assistant service and available dataset facts.
                  </p>
                </div>
              )}
              {messages.map((message, index) => (
                <div
                  key={`${message.sender}-${index}`}
                  className={`chat-message${message.sender === "user" ? " user" : ""}`}
                >
                  <p className="eyebrow mb-1">
                    {message.sender === "user" ? "You" : "Traffic assistant"}
                  </p>
                  <p>{message.text}</p>
                </div>
              ))}
              {loading && (
                <div className="chat-message" role="status">
                  <p className="eyebrow mb-1">Traffic assistant</p>
                  <p>Checking the dataset context…</p>
                </div>
              )}
            </div>
            {error && <div className="mt-4"><ErrorBox message={error} /></div>}
            <form
              className="flex gap-2 mt-4"
              onSubmit={(event) => {
                event.preventDefault();
                void send(question);
              }}
            >
              <textarea
                className="field-control min-h-[44px] resize-y"
                aria-label="Ask the traffic assistant"
                placeholder="Ask a question about the historical data…"
                value={question}
                maxLength={2000}
                rows={2}
                onChange={(event) => setQuestion(event.target.value)}
              />
              <button
                type="submit"
                className="button-primary self-end"
                aria-label="Send question"
                disabled={loading || !question.trim()}
              >
                <span>Send</span>
                <ArrowUpRight size={15} />
              </button>
            </form>
            <p className="panel-subtitle text-right mt-2">{question.length} / 2000</p>
          </Card>

          <div className="span-4 page-stack">
            <Card title="Suggested questions" subtitle="Select one to edit it before sending.">
              <div className="flex flex-col gap-2">
                {suggestedQuestions.map((suggestion) => (
                  <button
                    type="button"
                    key={suggestion}
                    className="button-secondary justify-between text-left"
                    onClick={() => setQuestion(suggestion)}
                  >
                    <span>{suggestion}</span>
                    <ArrowUpRight size={14} />
                  </button>
                ))}
              </div>
            </Card>
            <Card title="Dataset context">
              <dl className="space-y-3 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#77776C]">Coverage</dt>
                  <dd className="numeric">14 days</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#77776C]">Segments</dt>
                  <dd className="numeric">66</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#77776C]">Lanes</dt>
                  <dd className="numeric">6 per segment</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#77776C]">Sampling</dt>
                  <dd className="numeric">5 minutes</dd>
                </div>
              </dl>
              <p className="panel-subtitle mt-4">
                Model scores and proxy labels are demonstrations on the available
                dataset, not verified real-world outcomes.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
