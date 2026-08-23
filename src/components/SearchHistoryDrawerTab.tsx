import React, { useState, useMemo } from 'react';
import { CommandHistoryItem, SecurityTierLevel } from '../types';
import { 
  Search, 
  Play, 
  RotateCcw, 
  Star, 
  Trash2, 
  Copy, 
  Check, 
  Clock, 
  ShieldAlert, 
  ShieldCheck, 
  Shield, 
  Terminal, 
  Mic, 
  Sparkles, 
  FileDown, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  ChevronDown, 
  ChevronUp, 
  Layers, 
  ArrowUpDown,
  Flame
} from 'lucide-react';
import { playSoundEffect } from '../utils/soundEffects';

interface SearchHistoryDrawerTabProps {
  history: CommandHistoryItem[];
  onReexecuteCommand: (command: string) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onClearHistory: () => void;
  onLoadSampleHistory: () => void;
  soundEnabled: boolean;
}

export const SearchHistoryDrawerTab: React.FC<SearchHistoryDrawerTabProps> = ({
  history,
  onReexecuteCommand,
  onToggleFavorite,
  onDeleteItem,
  onClearHistory,
  onLoadSampleHistory,
  soundEnabled,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'FAVORITES' | 'TIER_1' | 'TIER_2' | 'TIER_3' | 'COMPLETED'>('ALL');
  const [sortBy, setSortBy] = useState<'NEWEST' | 'OLDEST' | 'FAVORITES_FIRST'>('NEWEST');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [executingId, setExecutingId] = useState<string | null>(null);

  // Copy command to clipboard
  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    playSoundEffect('click', soundEnabled);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // Re-execute handler with audible feedback
  const handleReexecute = (item: CommandHistoryItem) => {
    setExecutingId(item.id);
    playSoundEffect('reexecute', soundEnabled);
    onReexecuteCommand(item.command);
    setTimeout(() => setExecutingId(null), 800);
  };

  // Export history to JSON file
  const handleExportHistory = () => {
    playSoundEffect('click', soundEnabled);
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `jarvis_command_history_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Filtered and sorted history items
  const filteredHistory = useMemo(() => {
    let result = [...history];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.command.toLowerCase().includes(q) ||
        (item.intent && item.intent.toLowerCase().includes(q)) ||
        (item.outputSummary && item.outputSummary.toLowerCase().includes(q))
      );
    }

    // Category Filter
    if (selectedFilter === 'FAVORITES') {
      result = result.filter(item => item.isFavorite);
    } else if (selectedFilter === 'TIER_1') {
      result = result.filter(item => item.securityTier === 'TIER_1_SAFE');
    } else if (selectedFilter === 'TIER_2') {
      result = result.filter(item => item.securityTier === 'TIER_2_VOICE_CONFIRM');
    } else if (selectedFilter === 'TIER_3') {
      result = result.filter(item => item.securityTier === 'TIER_3_CRITICAL_ADMIN');
    } else if (selectedFilter === 'COMPLETED') {
      result = result.filter(item => item.status === 'completed' || item.status === 'authorized');
    }

    // Sorting
    if (sortBy === 'NEWEST') {
      result.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } else if (sortBy === 'OLDEST') {
      result.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    } else if (sortBy === 'FAVORITES_FIRST') {
      result.sort((a, b) => {
        if (a.isFavorite === b.isFavorite) {
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        }
        return a.isFavorite ? -1 : 1;
      });
    }

    return result;
  }, [history, searchQuery, selectedFilter, sortBy]);

  const favoritesCount = useMemo(() => history.filter(h => h.isFavorite).length, [history]);
  const tier1Count = useMemo(() => history.filter(h => h.securityTier === 'TIER_1_SAFE').length, [history]);
  const tier2Count = useMemo(() => history.filter(h => h.securityTier === 'TIER_2_VOICE_CONFIRM').length, [history]);
  const tier3Count = useMemo(() => history.filter(h => h.securityTier === 'TIER_3_CRITICAL_ADMIN').length, [history]);

  return (
    <div className="space-y-4 font-mono">
      {/* Search Bar & Primary Actions */}
      <div className="bg-[#0a0a0f] border border-cyan-500/30 rounded-sm p-3.5 space-y-3 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Command Execution History
            </h3>
            <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-500/40 px-2 py-0.5 rounded-full font-bold">
              {filteredHistory.length} of {history.length}
            </span>
          </div>

          <div className="flex items-center space-x-1.5">
            <button
              onClick={handleExportHistory}
              disabled={history.length === 0}
              className="px-2 py-1 bg-[#050508] hover:bg-cyan-950/60 border border-white/10 hover:border-cyan-500/40 text-gray-300 hover:text-cyan-300 rounded text-[10px] flex items-center space-x-1 transition-all disabled:opacity-40"
              title="Export History to JSON"
            >
              <FileDown className="w-3 h-3 text-cyan-400" />
              <span className="hidden sm:inline">Export</span>
            </button>

            {history.length > 0 && (
              <button
                onClick={() => {
                  if (confirm("Are you sure you want to clear all command history logs?")) {
                    playSoundEffect('deny', soundEnabled);
                    onClearHistory();
                  }
                }}
                className="px-2 py-1 bg-[#050508] hover:bg-red-950/60 border border-white/10 hover:border-red-500/40 text-gray-400 hover:text-red-400 rounded text-[10px] flex items-center space-x-1 transition-all"
                title="Clear All History"
              >
                <Trash2 className="w-3 h-3" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Search Input Box */}
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-3 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search commands, intents, keywords (e.g., movies, memory, delete, report)..."
            className="w-full bg-[#050508] border border-white/10 focus:border-cyan-400 rounded-sm pl-9 pr-8 py-2 text-xs text-white placeholder-gray-500 outline-none transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 text-gray-500 hover:text-gray-300 text-xs px-1"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filter Chips & Sort Dropdown */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            <button
              onClick={() => setSelectedFilter('ALL')}
              className={`px-2 py-1 rounded transition-all flex items-center space-x-1 ${
                selectedFilter === 'ALL'
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold'
                  : 'bg-[#050508] text-gray-400 border border-white/5 hover:text-gray-200'
              }`}
            >
              <span>All</span>
              <span className="opacity-70">({history.length})</span>
            </button>

            <button
              onClick={() => setSelectedFilter('FAVORITES')}
              className={`px-2 py-1 rounded transition-all flex items-center space-x-1 ${
                selectedFilter === 'FAVORITES'
                  ? 'bg-amber-950 text-amber-300 border border-amber-500/50 font-bold'
                  : 'bg-[#050508] text-gray-400 border border-white/5 hover:text-gray-200'
              }`}
            >
              <Star className="w-3 h-3 text-amber-400 fill-amber-400/30" />
              <span>Starred</span>
              <span className="opacity-70">({favoritesCount})</span>
            </button>

            <button
              onClick={() => setSelectedFilter('TIER_1')}
              className={`px-2 py-1 rounded transition-all flex items-center space-x-1 ${
                selectedFilter === 'TIER_1'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50 font-bold'
                  : 'bg-[#050508] text-gray-400 border border-white/5 hover:text-gray-200'
              }`}
            >
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span>Tier 1 Safe</span>
              <span className="opacity-70">({tier1Count})</span>
            </button>

            <button
              onClick={() => setSelectedFilter('TIER_2')}
              className={`px-2 py-1 rounded transition-all flex items-center space-x-1 ${
                selectedFilter === 'TIER_2'
                  ? 'bg-amber-950 text-amber-300 border border-amber-500/50 font-bold'
                  : 'bg-[#050508] text-gray-400 border border-white/5 hover:text-gray-200'
              }`}
            >
              <Shield className="w-3 h-3 text-amber-400" />
              <span>Tier 2 Voice</span>
              <span className="opacity-70">({tier2Count})</span>
            </button>

            <button
              onClick={() => setSelectedFilter('TIER_3')}
              className={`px-2 py-1 rounded transition-all flex items-center space-x-1 ${
                selectedFilter === 'TIER_3'
                  ? 'bg-red-950 text-red-300 border border-red-500/50 font-bold'
                  : 'bg-[#050508] text-gray-400 border border-white/5 hover:text-gray-200'
              }`}
            >
              <ShieldAlert className="w-3 h-3 text-red-400" />
              <span>Tier 3 Admin</span>
              <span className="opacity-70">({tier3Count})</span>
            </button>
          </div>

          {/* Sort selector */}
          <div className="flex items-center space-x-1 text-[10px] text-gray-400">
            <ArrowUpDown className="w-3 h-3 text-cyan-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#050508] border border-white/10 rounded px-2 py-0.5 text-gray-300 text-[10px] outline-none focus:border-cyan-400"
            >
              <option value="NEWEST">Newest First</option>
              <option value="OLDEST">Oldest First</option>
              <option value="FAVORITES_FIRST">Starred First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Command List View */}
      {filteredHistory.length === 0 ? (
        <div className="bg-[#0a0a0f] border border-dashed border-white/10 rounded-sm p-6 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center mx-auto text-cyan-400">
            <Clock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-xs text-gray-300 font-bold">
              {searchQuery ? 'No matching command history found' : 'No commands in history yet'}
            </p>
            <p className="text-[10px] text-gray-500 max-w-sm mx-auto">
              Execute voice or text commands from the HUD, or load sample enterprise test workflows to test re-execution.
            </p>
          </div>
          <button
            onClick={() => {
              playSoundEffect('confirm', soundEnabled);
              onLoadSampleHistory();
            }}
            className="px-3 py-1.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 rounded text-xs inline-flex items-center space-x-1.5 transition-all shadow-[0_0_10px_rgba(34,211,238,0.2)]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Load Sample Command Suite</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[calc(100vh-290px)] overflow-y-auto pr-1">
          {filteredHistory.map((item) => {
            const isExpanded = expandedId === item.id;
            const isExecuting = executingId === item.id;
            const isCopied = copiedId === item.id;

            return (
              <div
                key={item.id}
                className={`bg-[#0a0a0f] border rounded-sm p-3 transition-all space-y-2 relative group ${
                  item.isFavorite
                    ? 'border-amber-500/30 bg-[#0d0d14]'
                    : item.securityTier === 'TIER_3_CRITICAL_ADMIN'
                    ? 'border-red-500/30 hover:border-red-500/60'
                    : item.securityTier === 'TIER_2_VOICE_CONFIRM'
                    ? 'border-amber-500/30 hover:border-amber-500/60'
                    : 'border-white/10 hover:border-cyan-500/40'
                }`}
              >
                {/* Card Top Row: Meta Tags & Actions */}
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <div className="flex items-center space-x-1.5 flex-wrap">
                    {/* Security Tier Badge */}
                    <span
                      className={`px-1.5 py-0.2 rounded font-bold uppercase ${
                        item.securityTier === 'TIER_1_SAFE'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                          : item.securityTier === 'TIER_2_VOICE_CONFIRM'
                          ? 'bg-amber-950 text-amber-300 border border-amber-500/30'
                          : 'bg-red-950 text-red-300 border border-red-500/30'
                      }`}
                    >
                      {item.securityTier === 'TIER_1_SAFE' ? 'Tier 1' : item.securityTier === 'TIER_2_VOICE_CONFIRM' ? 'Tier 2' : 'Tier 3'}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`px-1.5 py-0.2 rounded font-bold flex items-center space-x-1 ${
                        item.status === 'completed' || item.status === 'authorized'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20'
                          : item.status === 'awaiting_confirmation'
                          ? 'bg-amber-950 text-amber-400 border border-amber-500/20'
                          : 'bg-red-950 text-red-400 border border-red-500/20'
                      }`}
                    >
                      {item.status === 'completed' ? (
                        <>
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>COMPLETED</span>
                        </>
                      ) : item.status === 'authorized' ? (
                        <>
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>AUTHORIZED</span>
                        </>
                      ) : item.status === 'awaiting_confirmation' ? (
                        <>
                          <ShieldAlert className="w-2.5 h-2.5" />
                          <span>AWAITING AUTH</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-2.5 h-2.5" />
                          <span>REJECTED</span>
                        </>
                      )}
                    </span>

                    {/* Intent Tag */}
                    {item.intent && (
                      <span className="bg-[#050508] text-cyan-400 border border-white/10 px-1.5 py-0.2 rounded text-[9px]">
                        {item.intent}
                      </span>
                    )}

                    {/* Source Icon */}
                    {item.source === 'VOICE' && (
                      <span className="text-gray-400 flex items-center space-x-0.5 text-[9px]" title="Voice input">
                        <Mic className="w-2.5 h-2.5 text-cyan-400" />
                        <span>VOICE</span>
                      </span>
                    )}
                  </div>

                  {/* Timestamp & Card Action Buttons */}
                  <div className="flex items-center space-x-1.5 text-gray-500">
                    <span className="text-[9px] text-gray-500">{item.timestamp}</span>

                    {/* Favorite Star Button */}
                    <button
                      onClick={() => {
                        playSoundEffect('click', soundEnabled);
                        onToggleFavorite(item.id);
                      }}
                      className={`p-1 rounded transition-colors ${
                        item.isFavorite
                          ? 'text-amber-400 hover:text-amber-300'
                          : 'text-gray-500 hover:text-amber-400'
                      }`}
                      title={item.isFavorite ? 'Remove from favorites' : 'Star this command'}
                    >
                      <Star className={`w-3.5 h-3.5 ${item.isFavorite ? 'fill-amber-400' : ''}`} />
                    </button>

                    {/* Copy Button */}
                    <button
                      onClick={() => handleCopy(item.id, item.command)}
                      className="p-1 text-gray-500 hover:text-cyan-300 rounded transition-colors"
                      title="Copy command to clipboard"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>

                    {/* Delete item button */}
                    <button
                      onClick={() => {
                        playSoundEffect('deny', soundEnabled);
                        onDeleteItem(item.id);
                      }}
                      className="p-1 text-gray-500 hover:text-red-400 rounded transition-colors"
                      title="Delete from history"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Command Text */}
                <div className="bg-[#050508] p-2 rounded-sm border border-white/5 flex items-start justify-between gap-3">
                  <p className="text-xs text-gray-100 font-sans leading-relaxed break-words flex-1 selection:bg-cyan-500/30">
                    "{item.command}"
                  </p>

                  {/* Re-Execute Button */}
                  <button
                    onClick={() => handleReexecute(item)}
                    disabled={isExecuting}
                    className={`px-3 py-1 rounded text-[11px] font-bold flex items-center space-x-1.5 transition-all shrink-0 ${
                      isExecuting
                        ? 'bg-cyan-500 text-black animate-pulse'
                        : 'bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/50 hover:shadow-[0_0_12px_rgba(34,211,238,0.4)]'
                    }`}
                    title="Re-execute this command now"
                  >
                    <Play className={`w-3 h-3 text-cyan-400 ${isExecuting ? 'animate-spin' : ''}`} />
                    <span>{isExecuting ? 'Running...' : 'Re-run'}</span>
                  </button>
                </div>

                {/* Output Summary Section (Expandable) */}
                {item.outputSummary && (
                  <div className="space-y-1">
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="text-[10px] text-gray-400 hover:text-cyan-300 flex items-center space-x-1"
                    >
                      <span>Execution Result Details</span>
                      {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>

                    {isExpanded && (
                      <div className="bg-[#050508] p-2 rounded border border-cyan-500/20 text-[10px] text-emerald-200 whitespace-pre-wrap leading-relaxed max-h-32 overflow-y-auto font-sans">
                        {item.outputSummary}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
