import { useState } from 'react';

export default function ChatInput({ onSend, loading }) {
  const [value, setValue] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const text = value.trim();
    if (!text || loading) return;
    onSend(text);
    setValue('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit(e);
    }
  };

  return (
    <div className="chat-input-container">
      <form className="chat-input-form" onSubmit={submit}>
        <div className="input-wrapper">
          <textarea
            className="chat-input"
            placeholder="Type your message here..."
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            rows="1"
            style={{
              height: 'auto',
              minHeight: '50px'
            }}
            onInput={(e) => {
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
            }}
          />
        </div>
        <button 
          className="send-button" 
          type="submit" 
          disabled={loading || !value.trim()}
        >
          {loading ? (
            <div className="loading-spinner"></div>
          ) : (
            '→'
          )}
        </button>
      </form>
    </div>
  );
}
