export default function ChatMessage({ role, content }) {
    const isUser = role === 'user';
    return (
      <div className={`msg ${isUser ? 'user' : 'ai'}`}>
        <div className={`bubble ${isUser ? 'user' : 'ai'}`}>{content}</div>
      </div>
    );
  }
  