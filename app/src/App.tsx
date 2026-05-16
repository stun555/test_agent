import { useState, useEffect, useRef, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { MessageList } from './components/MessageList';
import { Composer } from './components/Composer';
import { SourcesPanel } from './components/SourcesPanel';
import { mockKnowledgeBases, searchModeOptions, sampleQuestions, createMessage } from './data/mockData';
import { api, convertToMessage, type SessionResponse } from './data/api';
import type { Message, SearchMode, Reference } from './types';

function App() {
  const [knowledgeBases] = useState(mockKnowledgeBases);
  const [selectedKB, setSelectedKB] = useState('1');
  const [searchMode, setSearchMode] = useState<SearchMode>('semantic');
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentReferences, setCurrentReferences] = useState<Reference[]>([]);
  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [panelVisible, setPanelVisible] = useState(true);
  const [sessions, setSessions] = useState<SessionResponse[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const messageListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = useCallback(async () => {
    try {
      const data = await api.sessions.getAll();
      setSessions(data);
      if (data.length > 0 && !currentSessionId) {
        setCurrentSessionId(data[0].session_id);
        loadSessionMessages(data[0].session_id);
      }
    } catch (error) {
      console.error('Failed to load sessions:', error);
    }
  }, [currentSessionId]);

  const loadSessionMessages = useCallback(async (sessionId: string) => {
    try {
      const session = await api.sessions.getById(sessionId);
      if (session.messages) {
        const loadedMessages = session.messages.map(msg => convertToMessage(msg));
        setMessages(loadedMessages);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error('Failed to load session messages:', error);
    }
  }, []);

  const currentKB = knowledgeBases.find(kb => kb.id === selectedKB);

  const handleSelectKB = (id: string) => {
    setSelectedKB(id);
  };

  const handleSearchModeChange = (mode: SearchMode) => {
    setSearchMode(mode);
  };

  const handleSend = async (content: string) => {
    const userMessage = createMessage('user', content);
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      let sessionId = currentSessionId;
      if (!sessionId) {
        const newSession = await api.sessions.create('新会话');
        sessionId = newSession.session_id;
        setCurrentSessionId(sessionId);
        await loadSessions();
      }

      const response = await api.chat.send(sessionId, content);
      const assistantMessage = convertToMessage(response);
      setMessages(prev => [...prev, assistantMessage]);
      setCurrentReferences([]);
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage = createMessage('assistant', '抱歉，暂时无法回答您的问题，请稍后重试。');
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSampleClick = (question: string) => {
    handleSend(question);
  };

  const handleRefresh = () => {
    if (messages.length === 0) return;
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  const handleClear = () => {
    setMessages([]);
    setCurrentReferences([]);
    setSelectedRef(null);
  };

  const handleTogglePanel = () => {
    setPanelVisible(prev => !prev);
  };

  const handleReferenceClick = (refIndex: string) => {
    if (currentReferences.length > 0) {
      const index = parseInt(refIndex);
      if (currentReferences[index]) {
        setSelectedRef(currentReferences[index].id);
      }
    }
  };

  const handleSelectRef = (id: string) => {
    setSelectedRef(selectedRef === id ? null : id);
  };

  const handleCreateSession = async () => {
    try {
      const newSession = await api.sessions.create('新会话');
      setCurrentSessionId(newSession.session_id);
      setMessages([]);
      setCurrentReferences([]);
      await loadSessions();
    } catch (error) {
      console.error('Failed to create session:', error);
    }
  };

  const handleSelectSession = async (sessionId: string) => {
    setCurrentSessionId(sessionId);
    await loadSessionMessages(sessionId);
  };

  return (
    <div className="app-container">
      <Sidebar 
        knowledgeBases={knowledgeBases}
        selectedKB={selectedKB}
        onSelectKB={handleSelectKB}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={handleSelectSession}
        onCreateSession={handleCreateSession}
      />

      <main className="main-content">
        <TopBar 
          currentKB={currentKB}
          searchMode={searchMode}
          searchModeOptions={searchModeOptions}
          onSearchModeChange={handleSearchModeChange}
          onRefresh={handleRefresh}
          onClear={handleClear}
          onTogglePanel={handleTogglePanel}
          panelVisible={panelVisible}
        />

        <div className="chat-area" ref={messageListRef}>
          {messages.length === 0 ? (
            <div className="empty-chat">
              <div className="empty-icon">
                <span className="logo-text">DM</span>
              </div>
              <h2>欢迎使用 DeepMemo</h2>
              <p>智能知识库问答助手，快速检索和理解文档内容</p>
            </div>
          ) : (
            <MessageList 
              messages={messages}
              onReferenceClick={handleReferenceClick}
            />
          )}
        </div>

        <Composer 
          knowledgeBases={knowledgeBases}
          selectedKB={selectedKB}
          searchMode={searchMode}
          searchModeOptions={searchModeOptions}
          sampleQuestions={sampleQuestions}
          onSelectKB={handleSelectKB}
          onSearchModeChange={handleSearchModeChange}
          onSend={handleSend}
          onSampleClick={handleSampleClick}
          isLoading={isLoading}
        />
      </main>

      {panelVisible && (
        <SourcesPanel 
          references={currentReferences}
          selectedRef={selectedRef}
          onSelectRef={handleSelectRef}
        />
      )}
    </div>
  );
}

export default App;
