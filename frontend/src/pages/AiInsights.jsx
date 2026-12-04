import { useState } from "react";
import { api } from "../api/client.js";
import ErrorMessage from "../components/ErrorMessage.jsx";

const EXAMPLES = [
  "Summarize my last five orders",
  "Which of my orders are still not delivered?",
  "How much did I spend this week?",
  "Which food items have I ordered most frequently?",
];

function AiInsights() {
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function ask(text) {
    const cleaned = text.trim();

    if (cleaned.length < 3) {
      setError("Please type a question of at least 3 characters");
      return;
    }

    setError("");
    setResult(null);
    setLoading(true);
    try {
      const data = await api("/ai/insights", {
        method: "POST",
        body: JSON.stringify({ question: cleaned }),
      });
      setResult(data);
      setAsked(cleaned);
    } catch (err) {
      // rate limits, an unavailable AI service and so on arrive as friendly messages
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    ask(question);
  }

  function handleExample(text) {
    setQuestion(text);
    ask(text);
  }

  return (
    <div>
      <h1>AI order insights</h1>
      <p className="muted">Ask a question about your own order history.</p>

      <form className="search-bar" onSubmit={handleSubmit}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="For example: How much did I spend this week?"
          maxLength={500}
        />
        <button className="btn btn-inline" type="submit" disabled={loading}>
          {loading ? "Thinking..." : "Ask"}
        </button>
      </form>

      <div className="chips">
        {EXAMPLES.map((text) => (
          <button key={text} className="chip" disabled={loading} onClick={() => handleExample(text)}>
            {text}
          </button>
        ))}
      </div>

      <ErrorMessage message={error} />

      {loading && <p className="muted">Looking through your orders...</p>}

      {result && (
        <div className="answer-box">
          <p className="muted">You asked: {asked}</p>
          <p className="answer-text">{result.answer}</p>
          {result.orders_considered > 0 && (
            <p className="muted">Based on your last {result.orders_considered} orders</p>
          )}
        </div>
      )}
    </div>
  );
}

export default AiInsights;