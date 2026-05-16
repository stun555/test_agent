import { useState } from 'react';
import { 
  Database, 
  Clock, 
  Tag, 
  Settings, 
  Upload, 
  User,
  ChevronDown,
  ChevronRight,
  Plus
} from 'lucide-react';
import type { KnowledgeBase } from '../types';
import type { SessionResponse } from '../data/api';

interface SidebarProps {
  knowledgeBases: KnowledgeBase[];
  selectedKB: string;
  onSelectKB: (id: string) => void;
  sessions?: SessionResponse[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onCreateSession: () => void;
}

export const Sidebar = ({ 
  knowledgeBases, 
  selectedKB, 
  onSelectKB,
  sessions = [],
  currentSessionId,
  onSelectSession,
  onCreateSession
}: SidebarProps) => {
  const [expandedSections, setExpandedSections] = useState({
    knowledge: true,
    history: true,
    tags: false,
  });

  const toggleSection = (section: 'knowledge' | 'history' | 'tags') => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  const formatSessionDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return `今天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days}天前`;
    } else {
      return `${date.getMonth() + 1}/${date.getDate()}`;
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1 className="product-name">DeepMemo</h1>
        <span className="env-tag">开发环境</span>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">
          <button 
            className="section-header"
            onClick={() => toggleSection('knowledge')}
          >
            <Database className="icon" size={16} />
            <span>知识库</span>
            {expandedSections.knowledge ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          {expandedSections.knowledge && (
            <ul className="kb-list">
              {knowledgeBases.map(kb => (
                <li 
                  key={kb.id}
                  className={`kb-item ${selectedKB === kb.id ? 'selected' : ''}`}
                  onClick={() => onSelectKB(kb.id)}
                >
                  <div className="kb-info">
                    <span className="kb-name">{kb.name}</span>
                    <span className="kb-meta">{kb.documentCount} 文档 · 更新于 {formatDate(kb.updatedAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="nav-section">
          <button 
            className="section-header"
            onClick={() => toggleSection('history')}
          >
            <Clock className="icon" size={16} />
            <span>会话列表</span>
            {expandedSections.history ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          {expandedSections.history && (
            <div className="history-container">
              <button 
                className="new-session-btn"
                onClick={onCreateSession}
              >
                <Plus size={14} />
                <span>新建会话</span>
              </button>
              <ul className="history-list">
                {sessions.map(session => (
                  <li 
                    key={session.session_id}
                    className={`history-item ${currentSessionId === session.session_id ? 'selected' : ''}`}
                    onClick={() => onSelectSession(session.session_id)}
                  >
                    <div className="session-info">
                      <span className="session-name">{session.session_name}</span>
                      <span className="session-meta">{formatSessionDate(session.updated_at)}</span>
                    </div>
                  </li>
                ))}
                {sessions.length === 0 && (
                  <li className="empty-history">暂无会话</li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="nav-section">
          <button 
            className="section-header"
            onClick={() => toggleSection('tags')}
          >
            <Tag className="icon" size={16} />
            <span>标签筛选</span>
            {expandedSections.tags ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          {expandedSections.tags && (
            <ul className="tags-list">
              <li className="tag-item">技术</li>
              <li className="tag-item">产品</li>
              <li className="tag-item">FAQ</li>
            </ul>
          )}
        </div>
      </nav>

      <div className="sidebar-footer">
        <button className="footer-btn">
          <Upload size={16} />
          <span>数据导入</span>
        </button>
        <button className="footer-btn">
          <Settings size={16} />
          <span>设置</span>
        </button>
        <button className="footer-btn user-btn">
          <User size={16} />
          <span>用户中心</span>
        </button>
      </div>
    </aside>
  );
};
