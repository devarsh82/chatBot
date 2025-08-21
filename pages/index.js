import { useEffect, useRef, useState } from 'react';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';
import { personalInfo } from '../config/personal';

export default function Home() {
  const [messages, setMessages] = useState([
    { 
      role: 'assistant', 
      content: `Hi! I'm ${personalInfo.name}, a ${personalInfo.profession} from ${personalInfo.location}. 

I specialize in ${personalInfo.skills.slice(0, 3).join(', ')} and I'm ${personalInfo.availability.toLowerCase()}.

Feel free to ask me about:
• My technical skills and experience
• Services I can offer
• Current projects I'm working on
• How I can help with your project

What would you like to know?` 
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { 
    endRef.current?.scrollIntoView({ behavior: 'smooth' }); 
  }, [messages, isTyping]);

  async function ask(question) {
    const nextMessages = [...messages, { role: 'user', content: question }];
    setMessages(nextMessages);
    setLoading(true);
    setIsTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setIsTyping(false);
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      
    } catch (e) {
      console.error('Error:', e);
      setIsTyping(false);
      setMessages(prev => [...prev, { role: 'assistant', content: `Sorry, I encountered an error: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
     <div className="header"> <h1>{personalInfo.name}&apos;s AI Assistant</h1> <p>{personalInfo.profession} - {personalInfo.location} - {personalInfo.availability}</p> </div>
      
      <div className="chat-container">
        <div className="chat-header">
          <div className="status-indicator"></div>
          <div>
            <h3>{personalInfo.name}</h3>
            <span>{loading ? 'Typing...' : 'Online & Available'}</span>
          </div>
        </div>
        
        <div className="chat">
          {messages.map((m, idx) => (
            <ChatMessage 
              key={idx} 
              role={m.role === 'assistant' ? 'ai' : 'user'} 
              content={m.content}
              isLatest={idx === messages.length - 1}
            />
          ))}
          
          {isTyping && (
            <div className="message ai">
              <div className="message-avatar">{personalInfo.name.split(' ').map(n => n[0]).join('')}</div>
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          )}
          
          <div ref={endRef} />
        </div>
        
        <ChatInput onSend={ask} loading={loading} />
      </div>
    </div>
  );
}
