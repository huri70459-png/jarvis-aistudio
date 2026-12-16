import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Zap,
  Sparkles,
  Command,
  FileText,
  FileDown,
  Terminal,
  Layers,
  Clock,
  Shield,
  ArrowRight,
  X,
  Sliders,
  Cpu,
  Bookmark,
  CheckCircle2,
  CornerDownLeft
} from 'lucide-react';
import {
  unifiedSearchIndex,
  SearchIndexCategory,
  SearchIndexItem,
  SearchQueryResult
} from '../utils/unifiedSearchIndex';
import { playSoundEffect } from '../utils/soundEffects';

interface UnifiedSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteCommand: (command: string) => void;
  onOpenAiDeck?: (tab?: string) => void;
  onOpenDownloadsDrawer?: () => void;
  soundEnabled: boolean;
}

export const UnifiedSearchModal: React.FC<UnifiedSearchModalProps> = ({
  isOpen,
  onClose,
  onExecuteCommand,
  onOpenAiDeck,
  onOpenDownloadsDrawer,
  soundEnabled
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SearchIndexCategory>('ALL');
  const [searchResult, setSearchResult] = useState<SearchQueryResult>(
    unifiedSearchIndex.search('', 'ALL')
  );
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      playSoundEffect('click', soundEnabled);
      return () => clearTimeout(timer);
    } else {
      setQuery('');
      setSelectedIndex(0);
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    }
  }, [isOpen, soundEnabled]);

  useEffect(() => {
    const res = unifiedSearchIndex.search(query, selectedCategory);
    setSearchResult(res);
    setSelectedIndex(0);
  }, [query, selectedCategory]);

  // Keyboard navigation + focus trap within [role="dialog"]
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      if (e.key === 'ArrowDown') {
        setSelectedIndex(prev => Math.min(searchResult.results.length - 1, prev + 1));
        e.preventDefault();
      } else if (e.key === 'ArrowUp') {
        setSelectedIndex(prev => Math.max(0, prev - 1));
        e.preventDefault();
      } else if (e.key === 'Enter') {
        if (searchResult.results[selectedIndex]) {
          handleItemAction(searchResult.results[selectedIndex]);
          e.preventDefault();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, searchResult, selectedIndex]);

  if (!isOpen) return null;

  const handleItemAction = (item: SearchIndexItem) => {
    playSoundEffect('confirm', soundEnabled);
    onClose();

    if (item.actionType === 'EXECUTE_COMMAND') {
      onExecuteCommand(item.actionPayload.command);
    } else if (item.actionType === 'RUN_MACRO') {
      onExecuteCommand(item.actionPayload.command);
    } else if (item.actionType === 'OPEN_AI_TOOL') {
      if (onOpenAiDeck) onOpenAiDeck(item.actionPayload.tab);
    } else if (item.actionType === 'OPEN_DOWNLOAD') {
      if (onOpenDownloadsDrawer) onOpenDownloadsDrawer();
    } else if (item.actionType === 'VIEW_BLUEPRINT') {
      onExecuteCommand(`review ${item.title}`);
    } else {
      onExecuteCommand(item.title);
    }
  };

  const getCategoryIcon = (category: SearchIndexCategory) => {
    switch (category) {
      case 'AI_TOOLS':
        return <Sparkles className="w-3.5 h-3.5 text-cyan-400" />;
      case 'BLUEPRINTS':
        return <FileText className="w-3.5 h-3.5 text-purple-400" />;
      case 'COMMANDS':
        return <Terminal className="w-3.5 h-3.5 text-emerald-400" />;
      case 'MACROS':
        return <Zap className="w-3.5 h-3.5 text-amber-400" />;
      case 'DOWNLOADS':
        return <FileDown className="w-3.5 h-3.5 text-blue-400" />;
      case 'MEMORIES':
        return <Bookmark className="w-3.5 h-3.5 text-rose-400" />;
      default:
        return <Layers className="w-3.5 h-3.5 text-gray-400" />;
    }
  };

  const categories: Array<{ id: SearchIndexCategory; label: string }> = [
    { id: 'ALL', label: 'All Items' },
    { id: 'AI_TOOLS', label: 'AI Studio' },
    { id: 'BLUEPRINTS', label: 'Blueprints' },
    { id: 'COMMANDS', label: 'Commands' },
    { id: 'MACROS', label: 'Macros' },
    { id: 'DOWNLOADS', label: 'Downloads' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Unified Command Search"
        className="w-full max-w-2xl bg-[#0a0a0f] border border-cyan-500/40 rounded-lg shadow-[0_0_50px_rgba(6,182,212,0.25)] overflow-hidden font-mono flex flex-col max-h-[80vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="p-3.5 border-b border-cyan-500/30 bg-black/40 flex items-center space-x-3">
          <div className="flex items-center space-x-2 shrink-0">
            <Command className="w-5 h-5 text-cyan-400 animate-pulse" aria-hidden="true" />
            <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-500/40 px-1.5 py-0.5 rounded uppercase font-bold hidden sm:inline-block">
              Quick Launcher
            </span>
          </div>
          <input
            ref={inputRef}
            type="text"
            aria-label="Search actions, commands, blueprints, and macros"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Type to search actions, switch views, run commands, or scrub artifacts..."
            className="w-full bg-transparent border-none text-white text-sm focus:outline-none placeholder-gray-500"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search query"
              onClick={() => setQuery('')}
              className="text-gray-400 hover:text-white text-xs p-1"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <div className="hidden sm:flex items-center space-x-1 shrink-0 text-[10px] text-gray-400">
            <span className="px-1.5 py-0.5 rounded bg-black border border-white/10">⌘K</span>
            <span className="px-1.5 py-0.5 rounded bg-black border border-white/10">Option+Space</span>
          </div>
        </div>

        {/* Category Pills & Performance Metrics */}
        <div className="px-3.5 py-2 border-b border-white/10 bg-black/20 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={selectedCategory === cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  playSoundEffect('click', soundEnabled);
                }}
                className={`px-2 py-1 rounded text-[10px] font-bold uppercase transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 shadow-sm'
                    : 'bg-black/40 text-gray-400 border border-white/10 hover:text-gray-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-2 text-[10px] text-gray-400">
            <span className="text-emerald-400 font-bold flex items-center space-x-1">
              <Zap className="w-3 h-3" />
              <span>{searchResult.lookupLatencyMs} ms</span>
            </span>
            <span>•</span>
            <span>{searchResult.totalMatches} matches</span>
          </div>
        </div>

        {/* Results List */}
        <div className="overflow-y-auto divide-y divide-white/5 max-h-[50vh] p-1.5">
          {searchResult.results.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-xs">
              No matching indexed items found for &quot;{query}&quot;
            </div>
          ) : (
            searchResult.results.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleItemAction(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`p-3 rounded transition-all cursor-pointer space-y-1 ${
                    isSelected
                      ? 'bg-cyan-950/70 border border-cyan-400/60 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                      : 'hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="p-1 rounded bg-black/60 border border-white/10">
                        {getCategoryIcon(item.category)}
                      </div>
                      <span className={`text-xs font-bold ${isSelected ? 'text-cyan-200' : 'text-gray-200'}`}>
                        {item.title}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      {item.securityTier && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/40 text-gray-400 border border-white/10">
                          {item.securityTier}
                        </span>
                      )}
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950/60 text-cyan-400 border border-cyan-500/30 uppercase">
                        {item.category}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-gray-400 font-sans line-clamp-1">
                    {item.subtitle || item.snippet}
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex flex-wrap gap-1">
                      {item.tags.slice(0, 4).map(tag => (
                        <span key={tag} className="text-[9px] text-gray-500">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {isSelected && (
                      <span className="text-[10px] text-cyan-300 font-bold flex items-center space-x-1">
                        <span>Press Enter to Open</span>
                        <CornerDownLeft className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Navigation Hints */}
        <div className="p-2.5 border-t border-white/10 bg-black/40 text-[10px] text-gray-400 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span><strong className="text-gray-200">↑↓</strong> Navigate</span>
            <span><strong className="text-gray-200">↵</strong> Select</span>
            <span><strong className="text-gray-200">ESC</strong> Close</span>
          </div>
          <span className="text-cyan-400/80 font-mono">Unified In-Memory Inverted Index</span>
        </div>
      </div>
    </div>
  );
};
