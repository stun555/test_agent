import { RefreshCw, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { KnowledgeBase, SearchMode, SearchModeOption } from '../types';

interface TopBarProps {
  currentKB: KnowledgeBase | undefined;
  searchMode: SearchMode;
  searchModeOptions: SearchModeOption[];
  onSearchModeChange: (mode: SearchMode) => void;
  onRefresh: () => void;
  onClear: () => void;
  onTogglePanel: () => void;
  panelVisible: boolean;
}

export const TopBar = ({
  currentKB,
  searchMode,
  searchModeOptions,
  onSearchModeChange,
  onRefresh,
  onClear,
  onTogglePanel,
  panelVisible,
}: TopBarProps) => {
  return (
    <header className="top-bar">
      <div className="top-bar-left">
        {currentKB && (
          <>
            <span className="kb-name">{currentKB.name}</span>
            <span className="kb-status">正常</span>
          </>
        )}
      </div>

      <div className="top-bar-center">
        <select 
          className="search-mode-select"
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

      <div className="top-bar-right">
        <button className="icon-btn" onClick={onRefresh} title="刷新">
          <RefreshCw size={18} />
        </button>
        <button className="icon-btn" onClick={onClear} title="清空会话">
          <Trash2 size={18} />
        </button>
        <button className="icon-btn" onClick={onTogglePanel} title={panelVisible ? '隐藏来源面板' : '显示来源面板'}>
          {panelVisible ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
    </header>
  );
};
