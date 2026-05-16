import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip } from 'lucide-react';
import type { KnowledgeBase, SearchMode, SearchModeOption } from '../types';

interface ComposerProps {
  knowledgeBases: KnowledgeBase[];
  selectedKB: string;
  searchMode: SearchMode;
  searchModeOptions: SearchModeOption[];
  sampleQuestions: string[];
  onSelectKB: (id: string) => void;
  onSearchModeChange: (mode: SearchMode) => void;
  onSend: (content: string) => void;
  onSampleClick: (question: string) => void;
  isLoading: boolean;
}

export const Composer = ({
  knowledgeBases,
  selectedKB,
  searchMode,
  searchModeOptions,
  sampleQuestions,
  onSelectKB,
  onSearchModeChange,
  onSend,
  onSampleClick,
  isLoading,
}: ComposerProps) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  const handleSubmit = () => {
    if (input.trim() && !isLoading) {
      onSend(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="composer">
      <div className="sample-questions">
        {sampleQuestions.map((question, index) => (
          <button
            key={index}
            className="sample-btn"
            onClick={() => onSampleClick(question)}
          >
            {question}
          </button>
        ))}
      </div>
      
      <div className="input-area">
        <div className="input-tools">
          <div className="tool-group">
            <button className="tool-btn" title="上传文件">
              <Paperclip size={16} />
            </button>
          </div>
          
          <div className="tool-group">
            <select 
              className="kb-select"
              value={selectedKB}
              onChange={(e) => onSelectKB(e.target.value)}
            >
              {knowledgeBases.map(kb => (
                <option key={kb.id} value={kb.id}>
                  {kb.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="tool-group">
            <select 
              className="mode-select"
              value={searchMode}
              onChange={(e) => onSearchModeChange(e.target.value as SearchMode)}
            >
              {searchModeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="input-wrapper">
          <textarea
            ref={textareaRef}
            className="input-field"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入问题，按 Enter 发送..."
            disabled={isLoading}
          />
          <button 
            className={`send-btn ${!input.trim() || isLoading ? 'disabled' : ''}`}
            onClick={handleSubmit}
            disabled={!input.trim() || isLoading}
          >
            {isLoading ? (
              <div className="loading-dots">
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
              </div>
            ) : (
              <Send size={18} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
