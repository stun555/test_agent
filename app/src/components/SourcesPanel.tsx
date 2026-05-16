import { FileText, Clock } from 'lucide-react';
import type { Reference } from '../types';

interface SourcesPanelProps {
  references: Reference[];
  selectedRef: string | null;
  onSelectRef: (id: string) => void;
}

export const SourcesPanel = ({ references, selectedRef, onSelectRef }: SourcesPanelProps) => {
  const getSimilarityColor = (similarity: string) => {
    switch (similarity) {
      case 'high':
        return 'similarity-high';
      case 'medium':
        return 'similarity-medium';
      case 'low':
        return 'similarity-low';
      default:
        return 'similarity-low';
    }
  };

  const getSimilarityLabel = (similarity: string) => {
    switch (similarity) {
      case 'high':
        return '高';
      case 'medium':
        return '中';
      case 'low':
        return '低';
      default:
        return '未知';
    }
  };

  return (
    <aside className="sources-panel">
      <div className="panel-header">
        <h3>引用来源</h3>
        <span className="ref-count">{references.length} 个来源</span>
      </div>

      {references.length === 0 ? (
        <div className="empty-state">
          <FileText size={32} />
          <p>等待回答后显示引用来源</p>
        </div>
      ) : (
        <div className="sources-list">
          {references.map((ref, index) => (
            <div
              key={ref.id}
              className={`source-card ${selectedRef === ref.id ? 'selected' : ''}`}
              onClick={() => onSelectRef(ref.id)}
            >
              <div className="source-header">
                <span className="source-index">[{index + 1}]</span>
                <span className="source-title">{ref.title}</span>
              </div>
              <div className="source-meta">
                <span className="source-file">{ref.fileName}</span>
                <span className={`similarity-tag ${getSimilarityColor(ref.similarity)}`}>
                  相似度 {getSimilarityLabel(ref.similarity)}
                </span>
              </div>
              <p className="source-snippet">{ref.snippet}</p>
              <div className="source-footer">
                <Clock size={12} />
                <span className="source-date">{ref.updatedAt}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
};
