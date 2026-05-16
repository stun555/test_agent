import { MessageSquare, Bot } from 'lucide-react';
import type { Message } from '../types';

interface MessageListProps {
  messages: Message[];
  onReferenceClick: (refId: string) => void;
}

export const MessageList = ({ messages, onReferenceClick }: MessageListProps) => {
  const renderContent = (content: string) => {
    const parts = content.split(/(\[(\d+)\])/g);
    return parts.map((part, index) => {
      if (part.match(/^\[(\d+)\]$/)) {
        const refIndex = parseInt(part.match(/\[(\d+)\]/)?.[1] || '0') - 1;
        return (
          <button
            key={index}
            className="reference-link"
            onClick={() => onReferenceClick(String(refIndex))}
          >
            {part}
          </button>
        );
      }
      if (part.startsWith('```') && part.endsWith('```')) {
        const match = part.match(/```(\w+)?\n([\s\S]*?)```/);
        const lang = match?.[1] || '';
        const code = match?.[2] || '';
        return (
          <pre key={index} className="code-block">
            <code className={`language-${lang}`}>{code}</code>
          </pre>
        );
      }
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('- ')) {
        return (
          <li key={index} className="list-item">
            {part.slice(2)}
          </li>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="message-list">
      {messages.map(message => (
        <div 
          key={message.id}
          className={`message-wrapper ${message.type}`}
        >
          <div className="message">
            <div className={`avatar ${message.type}`}>
              {message.type === 'user' ? (
                <MessageSquare size={20} />
              ) : (
                <Bot size={20} />
              )}
            </div>
            <div className="message-content">
              <div className="message-body">
                {renderContent(message.content)}
              </div>
              <div className="message-timestamp">{message.timestamp}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
