import { useState } from 'react';
import { Bot, Send, PlusCircle, Sparkles } from 'lucide-react';
import { sendChatMessage } from '../services/api';

export default function TravelChatbot({ trip, onAddSuggestedActivity }) {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: `Hi! I'm your AI Travel Assistant for ${trip.name}. Ask me to check your budget, suggest a food spot, or recommend an activity!`,
      suggestedActivity: null,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (customText) => {
    const text = (customText || input).trim();
    if (!text) return;

    setMessages((prev) => [...prev, { sender: 'user', text }]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await sendChatMessage(trip._id, text);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: data.data.reply,
          suggestedActivity: data.data.suggestedActivity,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'Sorry, I could not reach the assistant right now.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel chat-box">
      <div className="panel-header">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem' }}>
          <Bot size={19} color="#818cf8" /> AI Travel Assistant
        </h3>
        <span className="badge badge-info">
          <Sparkles size={12} /> Context-Aware
        </span>
      </div>

      {/* Quick Prompts */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
        {['Check my budget', 'Suggest a food spot', 'Give me an activity idea', 'What should I pack?'].map((q) => (
          <button
            key={q}
            className="btn btn-secondary"
            style={{ padding: '6px 11px', fontSize: '0.78rem' }}
            onClick={() => handleSend(q)}
          >
            {q}
          </button>
        ))}
      </div>

      <div className="chat-messages">
        {messages.map((m, idx) => (
          <div key={idx} className={`chat-bubble ${m.sender}`}>
            <div>{m.text}</div>
            {m.suggestedActivity && (
              <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                  {m.suggestedActivity.title} — {trip.currency} {m.suggestedActivity.estimatedCost}
                </div>
                <button
                  className="btn btn-primary"
                  style={{ marginTop: '8px', padding: '6px 12px', fontSize: '0.8rem' }}
                  onClick={() => onAddSuggestedActivity(m.suggestedActivity)}
                >
                  <PlusCircle size={14} /> Add to Itinerary
                </button>
              </div>
            )}
          </div>
        ))}
        {loading && <div className="chat-bubble bot">Thinking...</div>}
      </div>

      <form
        className="chat-input-row"
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
      >
        <input
          className="form-control"
          style={{ flex: 1 }}
          placeholder="Ask about your budget, food, or itinerary..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          <Send size={15} /> Send
        </button>
      </form>
    </div>
  );
}