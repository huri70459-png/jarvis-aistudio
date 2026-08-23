import React, { useState, useEffect, useMemo } from 'react';
import { 
  Download, 
  Search, 
  FileText, 
  FileCode, 
  FileDown, 
  Printer, 
  Trash2, 
  Copy, 
  Check, 
  Clock, 
  ShieldCheck, 
  ShieldAlert, 
  Eye, 
  X, 
  RefreshCw, 
  Layers, 
  Sparkles, 
  HardDrive,
  Terminal,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Filter,
  Database,
  Zap,
  ScrollText,
  FolderArchive,
  Grid,
  List,
  Package,
  FolderDown,
  FileCheck2
} from 'lucide-react';
import { DownloadHistoryItem, DownloadFileCategory, ExportFileFormat } from '../types';
import { downloadTracker, downloadFile, resolveFileCategory } from '../utils/cardExporter';
import { artifactManager } from '../utils/artifactManager';
import { playSoundEffect } from '../utils/soundEffects';

interface DownloadsDrawerTabProps {
  soundEnabled: boolean;
  onPreviewItem?: (item: DownloadHistoryItem) => void;
}

export type CategoryFilter = 'ALL' | DownloadFileCategory;

interface CategoryConfig {
  id: DownloadFileCategory;
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ReactNode;
  activeClass: string;
  badgeClass: string;
  borderHoverClass: string;
  accentColor: string;
}

const CATEGORY_CONFIGS: Record<DownloadFileCategory, CategoryConfig> = {
  BLUEPRINTS: {
    id: 'BLUEPRINTS',
    label: 'Blueprints & Specs',
    shortLabel: 'Blueprints',
    description: 'Architectural specifications, system designs & cognitive graphs',
    icon: <Layers className="w-3.5 h-3.5" />,
    activeClass: 'bg-cyan-950 text-cyan-300 border-cyan-500/60 shadow-[0_0_10px_rgba(34,211,238,0.3)]',
    badgeClass: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40',
    borderHoverClass: 'hover:border-cyan-500/50',
    accentColor: '#22d3ee'
  },
  REPORTS: {
    id: 'REPORTS',
    label: 'Executive Reports & Briefings',
    shortLabel: 'Reports',
    description: 'Security audits, mission briefings & executive PDF evaluations',
    icon: <FileText className="w-3.5 h-3.5" />,
    activeClass: 'bg-indigo-950 text-indigo-300 border-indigo-500/60 shadow-[0_0_10px_rgba(99,102,241,0.3)]',
    badgeClass: 'bg-indigo-950/80 text-indigo-300 border-indigo-500/40',
    borderHoverClass: 'hover:border-indigo-500/50',
    accentColor: '#818cf8'
  },
  LOGS: {
    id: 'LOGS',
    label: 'Execution Traces & Logs',
    shortLabel: 'Logs',
    description: 'Runtime event traces, agent swarm sessions & terminal outputs',
    icon: <ScrollText className="w-3.5 h-3.5" />,
    activeClass: 'bg-emerald-950 text-emerald-300 border-emerald-500/60 shadow-[0_0_10px_rgba(16,185,129,0.3)]',
    badgeClass: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
    borderHoverClass: 'hover:border-emerald-500/50',
    accentColor: '#34d399'
  },
  TELEMETRY: {
    id: 'TELEMETRY',
    label: 'Telemetry & JSON Datasets',
    shortLabel: 'Telemetry',
    description: 'Realtime JSON snapshots, metric matrices & state machine configs',
    icon: <Database className="w-3.5 h-3.5" />,
    activeClass: 'bg-amber-950 text-amber-300 border-amber-500/60 shadow-[0_0_10px_rgba(245,158,11,0.3)]',
    badgeClass: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
    borderHoverClass: 'hover:border-amber-500/50',
    accentColor: '#fbbf24'
  },
  RUNBOOKS: {
    id: 'RUNBOOKS',
    label: 'Runbooks & Shell Scripts',
    shortLabel: 'Runbooks',
    description: 'Autonomous deployment bash scripts & OS actuation runbooks',
    icon: <Zap className="w-3.5 h-3.5" />,
    activeClass: 'bg-rose-950 text-rose-300 border-rose-500/60 shadow-[0_0_10px_rgba(244,63,94,0.3)]',
    badgeClass: 'bg-rose-950/80 text-rose-300 border-rose-500/40',
    borderHoverClass: 'hover:border-rose-500/50',
    accentColor: '#fb7185'
  }
};

export const DownloadsDrawerTab: React.FC<DownloadsDrawerTabProps> = ({
  soundEnabled,
  onPreviewItem
}) => {
  const [downloads, setDownloads] = useState<DownloadHistoryItem[]>(() => downloadTracker.getDownloads());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('ALL');
  const [selectedFormat, setSelectedFormat] = useState<'ALL' | ExportFileFormat>('ALL');
  const [sortBy, setSortBy] = useState<'NEWEST' | 'OLDEST' | 'LARGEST'>('NEWEST');
  const [viewMode, setViewMode] = useState<'GROUPED' | 'LIST'>('GROUPED');
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [redownloadId, setRedownloadId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<DownloadHistoryItem | null>(null);

  // Subscribe to live downloadTracker updates & sync artifacts on mount
  useEffect(() => {
    downloadTracker.syncArtifactsIfNeeded(artifactManager.getArtifacts());
    const unsub = downloadTracker.subscribe((items) => {
      setDownloads(items);
    });
    return unsub;
  }, []);

  const handleManualSync = () => {
    playSoundEffect('confirm', soundEnabled);
    downloadTracker.syncArtifactsIfNeeded(artifactManager.getArtifacts());
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Re-download file
  const handleRedownload = (item: DownloadHistoryItem) => {
    setRedownloadId(item.id);
    playSoundEffect('confirm', soundEnabled);
    const mimeType = item.format === 'JSON' 
      ? 'application/json;charset=utf-8;' 
      : item.format === 'SHELL' 
      ? 'application/x-sh;charset=utf-8;' 
      : 'text/markdown;charset=utf-8;';
    downloadFile(item.content, item.filename, mimeType);
    setTimeout(() => setRedownloadId(null), 1500);
  };

  // Copy content to clipboard
  const handleCopy = (item: DownloadHistoryItem) => {
    navigator.clipboard.writeText(item.content);
    setCopiedId(item.id);
    playSoundEffect('click', soundEnabled);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // Delete single download
  const handleDelete = (id: string) => {
    playSoundEffect('click', soundEnabled);
    downloadTracker.deleteDownload(id);
  };

  // Clear all downloads
  const handleClearAll = () => {
    playSoundEffect('click', soundEnabled);
    if (window.confirm('Clear all exported download history?')) {
      downloadTracker.clearDownloads();
    }
  };

  // Restore sample downloads
  const handleRestoreDefaults = () => {
    playSoundEffect('confirm', soundEnabled);
    downloadTracker.resetToSeed();
  };

  // Batch Export Manifest JSON
  const handleExportManifest = () => {
    playSoundEffect('confirm', soundEnabled);
    const manifest = {
      exportedAt: new Date().toISOString(),
      platform: 'J.A.R.V.I.S. Sovereign Microkernel v4.0',
      totalFiles: downloads.length,
      categoryCounts: categoryCounts,
      downloads: downloads.map(d => ({
        ...d,
        category: resolveFileCategory(d)
      }))
    };
    downloadFile(
      JSON.stringify(manifest, null, 2),
      `jarvis_downloads_manifest_${Date.now()}.json`,
      'application/json;charset=utf-8;'
    );
  };

  // Batch Download all files in a specific category
  const handleBatchDownloadCategory = (cat: DownloadFileCategory, items: DownloadHistoryItem[]) => {
    playSoundEffect('confirm', soundEnabled);
    items.forEach((item, index) => {
      setTimeout(() => {
        const mimeType = item.format === 'JSON' 
          ? 'application/json;charset=utf-8;' 
          : item.format === 'SHELL' 
          ? 'application/x-sh;charset=utf-8;' 
          : 'text/markdown;charset=utf-8;';
        downloadFile(item.content, item.filename, mimeType);
      }, index * 200);
    });
  };

  // Calculate live category counts across all items
  const categoryCounts = useMemo(() => {
    const counts: Record<DownloadFileCategory, number> = {
      BLUEPRINTS: 0,
      REPORTS: 0,
      LOGS: 0,
      TELEMETRY: 0,
      RUNBOOKS: 0
    };

    downloads.forEach(d => {
      const cat = resolveFileCategory(d);
      counts[cat] = (counts[cat] || 0) + 1;
    });

    return counts;
  }, [downloads]);

  // Filtered & Sorted items
  const filteredDownloads = useMemo(() => {
    let result = [...downloads];

    // Filter by Category
    if (selectedCategory !== 'ALL') {
      result = result.filter(item => resolveFileCategory(item) === selectedCategory);
    }

    // Filter by Format
    if (selectedFormat !== 'ALL') {
      result = result.filter(item => item.format === selectedFormat);
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => {
        const cat = resolveFileCategory(item).toLowerCase();
        return (
          item.filename.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.cardTitle.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q) ||
          cat.includes(q)
        );
      });
    }

    // Sorting
    if (sortBy === 'NEWEST') {
      // default insert order
    } else if (sortBy === 'OLDEST') {
      result.reverse();
    } else if (sortBy === 'LARGEST') {
      result.sort((a, b) => b.sizeBytes - a.sizeBytes);
    }

    return result;
  }, [downloads, selectedCategory, selectedFormat, searchQuery, sortBy]);

  // Grouped items by Category
  const groupedDownloads = useMemo(() => {
    const groups: Partial<Record<DownloadFileCategory, DownloadHistoryItem[]>> = {};
    const categories: DownloadFileCategory[] = ['BLUEPRINTS', 'REPORTS', 'LOGS', 'TELEMETRY', 'RUNBOOKS'];

    categories.forEach(cat => {
      groups[cat] = [];
    });

    filteredDownloads.forEach(item => {
      const cat = resolveFileCategory(item);
      if (!groups[cat]) groups[cat] = [];
      groups[cat]!.push(item);
    });

    return groups;
  }, [filteredDownloads]);

  const toggleCategoryCollapse = (cat: string) => {
    playSoundEffect('click', soundEnabled);
    setCollapsedCategories(prev => ({
      ...prev,
      [cat]: !prev[cat]
    }));
  };

  const getFormatBadge = (format: ExportFileFormat) => {
    switch (format) {
      case 'MARKDOWN':
        return {
          label: 'MARKDOWN',
          ext: '.md',
          badgeClass: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40',
          icon: <FileText className="w-3 h-3 text-cyan-400" />
        };
      case 'JSON':
        return {
          label: 'JSON DATA',
          ext: '.json',
          badgeClass: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
          icon: <FileCode className="w-3 h-3 text-amber-400" />
        };
      case 'PDF':
        return {
          label: 'PRINT PDF',
          ext: '.pdf',
          badgeClass: 'bg-indigo-950/80 text-indigo-300 border-indigo-500/40',
          icon: <Printer className="w-3 h-3 text-indigo-400" />
        };
      case 'SHELL':
        return {
          label: 'SHELL RUNBOOK',
          ext: '.sh',
          badgeClass: 'bg-rose-950/80 text-rose-300 border-rose-500/40',
          icon: <Terminal className="w-3 h-3 text-rose-400" />
        };
      default:
        return {
          label: format,
          ext: '.txt',
          badgeClass: 'bg-gray-900 text-gray-300 border-gray-700',
          icon: <FileText className="w-3 h-3 text-gray-400" />
        };
    }
  };

  // Render a Single Download Card Item
  const renderDownloadCard = (item: DownloadHistoryItem) => {
    const cat = resolveFileCategory(item);
    const catConfig = CATEGORY_CONFIGS[cat];
    const badge = getFormatBadge(item.format);
    const isRedownloading = redownloadId === item.id;
    const isCopied = copiedId === item.id;

    return (
      <div
        key={item.id}
        className={`p-3 rounded-lg bg-[#070913] border border-white/10 ${catConfig.borderHoverClass} transition-all space-y-2 group shadow-md relative overflow-hidden`}
      >
        {/* Subtle Category Color Left Accent Bar */}
        <div 
          className="absolute left-0 top-0 bottom-0 w-0.5 opacity-70 group-hover:opacity-100 transition-opacity"
          style={{ backgroundColor: catConfig.accentColor }}
        />

        {/* Top Row: Category Badge, Format badge, Timestamp */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
            {/* Visual Category Badge with Icon */}
            <span className={`px-2 py-0.5 rounded border text-[9px] font-bold flex items-center space-x-1.5 ${catConfig.badgeClass}`}>
              {catConfig.icon}
              <span>{catConfig.shortLabel}</span>
            </span>

            {/* Format Badge */}
            <span className={`px-1.5 py-0.5 rounded border text-[9px] font-mono flex items-center space-x-1 ${badge.badgeClass}`}>
              {badge.icon}
              <span>{badge.ext}</span>
            </span>

            <span className="text-[10px] text-gray-400 truncate max-w-[130px]" title={item.cardTitle}>
              {item.cardTitle}
            </span>
          </div>

          <div className="flex items-center space-x-1.5 text-[10px] text-gray-500 shrink-0">
            <Clock className="w-3 h-3 text-gray-500" />
            <span>{item.timestamp}</span>
          </div>
        </div>

        {/* Filename & Details */}
        <div>
          <div className="text-xs font-bold text-gray-100 group-hover:text-cyan-200 transition-colors break-all flex items-center space-x-1">
            <span>{item.filename}</span>
          </div>
          <div className="text-[10px] text-gray-400 flex items-center space-x-2 mt-0.5">
            <span>Size: {formatFileSize(item.sizeBytes)}</span>
            <span>•</span>
            <span className="font-mono text-cyan-400/80">{item.integrityHash}</span>
          </div>
        </div>

        {/* Action Controls Row */}
        <div className="flex items-center justify-between pt-1.5 border-t border-white/5 gap-1 text-[11px]">
          <div className="flex items-center space-x-1">
            {/* Quick Re-Download Button */}
            <button
              onClick={() => handleRedownload(item)}
              className={`px-2.5 py-1 rounded flex items-center space-x-1.5 font-bold transition-all ${
                isRedownloading
                  ? 'bg-emerald-950 border border-emerald-500 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                  : 'bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300'
              }`}
              title="Instant Re-Download File"
            >
              {isRedownloading ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-[10px]">Saved</span>
                </>
              ) : (
                <>
                  <Download className="w-3 h-3 text-cyan-400" />
                  <span className="text-[10px]">Re-Download</span>
                </>
              )}
            </button>

            {/* Preview & Verify Button */}
            <button
              onClick={() => {
                playSoundEffect('click', soundEnabled);
                setPreviewItem(item);
                if (onPreviewItem) onPreviewItem(item);
              }}
              className="px-2 py-1 rounded bg-black/60 hover:bg-black/90 border border-white/10 text-gray-300 hover:text-white flex items-center space-x-1 transition-all"
              title="Inspect & Verify File Content"
            >
              <Eye className="w-3 h-3 text-cyan-400" />
              <span className="text-[10px]">Verify</span>
            </button>

            {/* Copy Content Button */}
            <button
              onClick={() => handleCopy(item)}
              className="p-1 rounded bg-black/60 hover:bg-black/90 border border-white/10 text-gray-400 hover:text-gray-200 transition-all"
              title="Copy Raw Content to Clipboard"
            >
              {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            </button>
          </div>

          {/* Delete Single Item */}
          <button
            onClick={() => handleDelete(item.id)}
            className="p-1 rounded hover:bg-red-950/80 hover:text-red-400 text-gray-600 transition-colors"
            title="Remove from History"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-3.5 font-mono text-gray-200">
      {/* Top Header & Global Action Bar */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center shadow-[0_0_10px_rgba(34,211,238,0.2)]">
            <FolderArchive className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
              Categorized Export Archive
            </h4>
            <p className="text-[10px] text-gray-400">
              {downloads.length} staged exports across 5 structural categories
            </p>
          </div>
        </div>

        {/* Global Toolbar Controls */}
        <div className="flex items-center space-x-1.5">
          {/* View Mode Toggle */}
          <button
            onClick={() => {
              playSoundEffect('click', soundEnabled);
              setViewMode(viewMode === 'GROUPED' ? 'LIST' : 'GROUPED');
            }}
            className="p-1.5 rounded bg-black/60 hover:bg-black/90 border border-white/10 text-gray-300 hover:text-cyan-300 text-xs transition-all"
            title={viewMode === 'GROUPED' ? 'Switch to Flat Chronological List' : 'Switch to Grouped Category View'}
          >
            {viewMode === 'GROUPED' ? <List className="w-3.5 h-3.5" /> : <Grid className="w-3.5 h-3.5" />}
          </button>

          {/* Export Full Manifest */}
          <button
            onClick={handleExportManifest}
            disabled={downloads.length === 0}
            className="p-1.5 rounded bg-black/60 hover:bg-black/90 border border-white/10 text-cyan-300 hover:text-cyan-200 text-xs transition-all disabled:opacity-40"
            title="Export Manifest (.json)"
          >
            <FileDown className="w-3.5 h-3.5" />
          </button>

          {/* Sync Artifacts & Files */}
          <button
            onClick={handleManualSync}
            className="px-2 py-1 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-[10px] font-bold flex items-center space-x-1 transition-all"
            title="Sync All Generated Artifacts & Manifest Files"
          >
            <RefreshCw className="w-3 h-3 animate-spin-slow" />
            <span>Sync Files</span>
          </button>

          {/* Restore Defaults */}
          <button
            onClick={handleRestoreDefaults}
            className="p-1.5 rounded bg-black/60 hover:bg-black/90 border border-white/10 text-gray-300 hover:text-white text-xs transition-all"
            title="Restore Default Sample Blueprints & Reports"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          {/* Clear All History */}
          {downloads.length > 0 && (
            <button
              onClick={handleClearAll}
              className="p-1.5 rounded bg-black/60 hover:bg-red-950/80 border border-red-500/30 text-red-400 hover:text-red-300 text-xs transition-all"
              title="Clear All Downloads"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* CATEGORY SELECTOR TABS WITH VISUAL ICONS */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] text-gray-400 uppercase tracking-wider font-bold">
          <span className="flex items-center space-x-1.5">
            <Filter className="w-3 h-3 text-cyan-400" />
            <span>Filter by Category Type</span>
          </span>
          <span>{filteredDownloads.length} of {downloads.length} Files</span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 text-[10px]">
          {/* ALL CATEGORIES TAB */}
          <button
            onClick={() => {
              playSoundEffect('click', soundEnabled);
              setSelectedCategory('ALL');
            }}
            className={`px-2 py-1.5 rounded border flex flex-col items-center justify-center space-y-1 transition-all ${
              selectedCategory === 'ALL'
                ? 'bg-cyan-950 text-cyan-300 border-cyan-500/60 font-bold shadow-[0_0_10px_rgba(34,211,238,0.25)]'
                : 'bg-black/40 text-gray-400 border-white/5 hover:text-gray-200 hover:bg-black/60'
            }`}
          >
            <div className="flex items-center space-x-1">
              <Package className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-bold">All</span>
            </div>
            <span className="text-[9px] px-1.5 rounded-full bg-white/5 text-gray-300">
              {downloads.length}
            </span>
          </button>

          {/* BLUEPRINTS CATEGORY */}
          <button
            onClick={() => {
              playSoundEffect('click', soundEnabled);
              setSelectedCategory('BLUEPRINTS');
            }}
            className={`px-2 py-1.5 rounded border flex flex-col items-center justify-center space-y-1 transition-all ${
              selectedCategory === 'BLUEPRINTS'
                ? CATEGORY_CONFIGS.BLUEPRINTS.activeClass
                : 'bg-black/40 text-gray-400 border-white/5 hover:text-cyan-300 hover:bg-black/60'
            }`}
          >
            <div className="flex items-center space-x-1">
              {CATEGORY_CONFIGS.BLUEPRINTS.icon}
              <span className="truncate">Blueprints</span>
            </div>
            <span className="text-[9px] px-1.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-500/30">
              {categoryCounts.BLUEPRINTS}
            </span>
          </button>

          {/* REPORTS CATEGORY */}
          <button
            onClick={() => {
              playSoundEffect('click', soundEnabled);
              setSelectedCategory('REPORTS');
            }}
            className={`px-2 py-1.5 rounded border flex flex-col items-center justify-center space-y-1 transition-all ${
              selectedCategory === 'REPORTS'
                ? CATEGORY_CONFIGS.REPORTS.activeClass
                : 'bg-black/40 text-gray-400 border-white/5 hover:text-indigo-300 hover:bg-black/60'
            }`}
          >
            <div className="flex items-center space-x-1">
              {CATEGORY_CONFIGS.REPORTS.icon}
              <span className="truncate">Reports</span>
            </div>
            <span className="text-[9px] px-1.5 rounded-full bg-indigo-950/80 text-indigo-300 border border-indigo-500/30">
              {categoryCounts.REPORTS}
            </span>
          </button>

          {/* LOGS CATEGORY */}
          <button
            onClick={() => {
              playSoundEffect('click', soundEnabled);
              setSelectedCategory('LOGS');
            }}
            className={`px-2 py-1.5 rounded border flex flex-col items-center justify-center space-y-1 transition-all ${
              selectedCategory === 'LOGS'
                ? CATEGORY_CONFIGS.LOGS.activeClass
                : 'bg-black/40 text-gray-400 border-white/5 hover:text-emerald-300 hover:bg-black/60'
            }`}
          >
            <div className="flex items-center space-x-1">
              {CATEGORY_CONFIGS.LOGS.icon}
              <span className="truncate">Logs</span>
            </div>
            <span className="text-[9px] px-1.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
              {categoryCounts.LOGS}
            </span>
          </button>

          {/* TELEMETRY CATEGORY */}
          <button
            onClick={() => {
              playSoundEffect('click', soundEnabled);
              setSelectedCategory('TELEMETRY');
            }}
            className={`px-2 py-1.5 rounded border flex flex-col items-center justify-center space-y-1 transition-all ${
              selectedCategory === 'TELEMETRY'
                ? CATEGORY_CONFIGS.TELEMETRY.activeClass
                : 'bg-black/40 text-gray-400 border-white/5 hover:text-amber-300 hover:bg-black/60'
            }`}
          >
            <div className="flex items-center space-x-1">
              {CATEGORY_CONFIGS.TELEMETRY.icon}
              <span className="truncate">Telemetry</span>
            </div>
            <span className="text-[9px] px-1.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-500/30">
              {categoryCounts.TELEMETRY}
            </span>
          </button>

          {/* RUNBOOKS CATEGORY */}
          <button
            onClick={() => {
              playSoundEffect('click', soundEnabled);
              setSelectedCategory('RUNBOOKS');
            }}
            className={`px-2 py-1.5 rounded border flex flex-col items-center justify-center space-y-1 transition-all ${
              selectedCategory === 'RUNBOOKS'
                ? CATEGORY_CONFIGS.RUNBOOKS.activeClass
                : 'bg-black/40 text-gray-400 border-white/5 hover:text-rose-300 hover:bg-black/60'
            }`}
          >
            <div className="flex items-center space-x-1">
              {CATEGORY_CONFIGS.RUNBOOKS.icon}
              <span className="truncate">Runbooks</span>
            </div>
            <span className="text-[9px] px-1.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-500/30">
              {categoryCounts.RUNBOOKS}
            </span>
          </button>
        </div>
      </div>

      {/* Search and Secondary Filter Options */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search filenames, categories, content..."
            className="w-full bg-[#050508] border border-white/10 focus:border-cyan-500/50 rounded pl-8 pr-3 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-xs"
            >
              ×
            </button>
          )}
        </div>

        {/* Format Filter Chips & Sort Dropdown */}
        <div className="flex flex-wrap gap-1 items-center text-[10px]">
          {(['ALL', 'MARKDOWN', 'JSON', 'PDF', 'SHELL'] as const).map((fmt) => (
            <button
              key={fmt}
              onClick={() => {
                playSoundEffect('click', soundEnabled);
                setSelectedFormat(fmt);
              }}
              className={`px-2 py-0.5 rounded border transition-all ${
                selectedFormat === fmt
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-500/60 font-bold'
                  : 'bg-black/40 text-gray-400 border-white/5 hover:text-gray-200'
              }`}
            >
              {fmt === 'ALL' ? 'All Formats' : fmt}
            </button>
          ))}

          {/* Sort Selector */}
          <div className="ml-auto flex items-center space-x-1 text-gray-400">
            <span>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#050508] border border-white/10 rounded px-1.5 py-0.5 text-[10px] text-gray-300 focus:outline-none"
            >
              <option value="NEWEST">Newest First</option>
              <option value="OLDEST">Oldest First</option>
              <option value="LARGEST">Largest Size</option>
            </select>
          </div>
        </div>
      </div>

      {/* MAIN DOWNLOADS LIST / CATEGORIZED ACCORDION */}
      <div className="space-y-3 max-h-[calc(100vh-320px)] overflow-y-auto pr-1">
        {filteredDownloads.length === 0 ? (
          <div className="text-center py-10 px-4 rounded-lg border border-dashed border-white/10 bg-black/30 space-y-3">
            <HardDrive className="w-8 h-8 text-gray-600 mx-auto" />
            <div className="text-xs text-gray-400">No export files found matching category or search filter</div>
            <button
              onClick={() => {
                setSelectedCategory('ALL');
                setSelectedFormat('ALL');
                setSearchQuery('');
              }}
              className="px-3 py-1.5 rounded bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-mono inline-flex items-center space-x-1.5 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Category Filters</span>
            </button>
          </div>
        ) : viewMode === 'GROUPED' && selectedCategory === 'ALL' ? (
          // GROUPED VIEW ACROSS ALL CATEGORIES
          (['BLUEPRINTS', 'REPORTS', 'LOGS', 'TELEMETRY', 'RUNBOOKS'] as DownloadFileCategory[]).map(cat => {
            const items = groupedDownloads[cat] || [];
            if (items.length === 0) return null;
            const config = CATEGORY_CONFIGS[cat];
            const isCollapsed = !!collapsedCategories[cat];

            return (
              <div 
                key={cat} 
                className="rounded-lg border border-white/10 bg-[#04060f] overflow-hidden space-y-0 shadow-lg"
              >
                {/* Category Group Header Banner */}
                <div 
                  onClick={() => toggleCategoryCollapse(cat)}
                  className="px-3 py-2 bg-black/60 hover:bg-black/80 cursor-pointer border-b border-white/5 flex items-center justify-between transition-colors select-none"
                >
                  <div className="flex items-center space-x-2">
                    <div className={`p-1 rounded border ${config.badgeClass}`}>
                      {config.icon}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-gray-100">{config.label}</span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${config.badgeClass}`}>
                          {items.length} {items.length === 1 ? 'file' : 'files'}
                        </span>
                      </div>
                      <p className="text-[9px] text-gray-400 hidden sm:block">
                        {config.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    {/* Batch Download Category */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBatchDownloadCategory(cat, items);
                      }}
                      className="p-1 rounded bg-black/40 hover:bg-cyan-950/80 border border-white/10 hover:border-cyan-500/40 text-gray-400 hover:text-cyan-300 text-[10px] flex items-center space-x-1 transition-all"
                      title={`Batch Re-Download all ${items.length} ${config.shortLabel}`}
                    >
                      <Download className="w-3 h-3 text-cyan-400" />
                      <span className="hidden sm:inline">Download All</span>
                    </button>

                    <div className="text-gray-400">
                      {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {/* Category Items Body */}
                {!isCollapsed && (
                  <div className="p-2 space-y-2 bg-[#020308]/60">
                    {items.map(item => renderDownloadCard(item))}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          // FLAT LIST VIEW (or single filtered category view)
          <div className="space-y-2">
            {selectedCategory !== 'ALL' && (
              <div className={`p-2.5 rounded-lg border flex items-center justify-between ${CATEGORY_CONFIGS[selectedCategory].badgeClass} mb-2`}>
                <div className="flex items-center space-x-2">
                  {CATEGORY_CONFIGS[selectedCategory].icon}
                  <div>
                    <div className="text-xs font-bold text-gray-100">{CATEGORY_CONFIGS[selectedCategory].label}</div>
                    <div className="text-[10px] text-gray-400">{CATEGORY_CONFIGS[selectedCategory].description}</div>
                  </div>
                </div>
                <button
                  onClick={() => handleBatchDownloadCategory(selectedCategory, filteredDownloads)}
                  className="px-2.5 py-1 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold flex items-center space-x-1 transition-all"
                >
                  <Download className="w-3 h-3" />
                  <span>Download Category ({filteredDownloads.length})</span>
                </button>
              </div>
            )}

            {filteredDownloads.map(item => renderDownloadCard(item))}
          </div>
        )}
      </div>

      {/* INTERNAL FILE VERIFICATION PREVIEW MODAL */}
      {previewItem && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setPreviewItem(null)}
        >
          <div 
            className="w-full max-w-2xl bg-[#060914] border border-cyan-500/50 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] font-mono text-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-3.5 bg-black/70 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className={`w-8 h-8 rounded border flex items-center justify-center ${CATEGORY_CONFIGS[resolveFileCategory(previewItem)].badgeClass}`}>
                  {CATEGORY_CONFIGS[resolveFileCategory(previewItem)].icon}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-xs font-bold text-cyan-300 truncate max-w-sm">{previewItem.filename}</h3>
                    <span className={`px-1.5 py-0.2 rounded border text-[9px] font-bold ${CATEGORY_CONFIGS[resolveFileCategory(previewItem)].badgeClass}`}>
                      {CATEGORY_CONFIGS[resolveFileCategory(previewItem)].shortLabel}
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-400 flex items-center space-x-2 mt-0.5">
                    <span>Format: {previewItem.format}</span>
                    <span>•</span>
                    <span>Size: {formatFileSize(previewItem.sizeBytes)}</span>
                    <span>•</span>
                    <span>Origin: {previewItem.cardTitle}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Pre-Verification Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-[#030408] text-xs font-mono space-y-2 select-text">
              <div className="flex items-center justify-between text-[10px] text-gray-400 border-b border-white/5 pb-2">
                <span>Verification Checksum: <code className="text-cyan-400">{previewItem.integrityHash}</code></span>
                <span>Lines: {previewItem.content.split('\n').length}</span>
              </div>
              <pre className="text-cyan-100/90 whitespace-pre-wrap font-mono text-[11px] leading-relaxed select-text">
                {previewItem.content}
              </pre>
            </div>

            {/* Modal Footer Controls */}
            <div className="p-3 bg-black/70 border-t border-white/10 flex items-center justify-between">
              <button
                onClick={() => handleCopy(previewItem)}
                className="px-3 py-1.5 rounded bg-black/60 hover:bg-black/90 border border-white/10 text-xs text-gray-300 hover:text-white flex items-center space-x-1.5 transition-all"
              >
                {copiedId === previewItem.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === previewItem.id ? 'Copied to Clipboard' : 'Copy Content'}</span>
              </button>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPreviewItem(null)}
                  className="px-3 py-1.5 rounded bg-black/40 hover:bg-black/60 text-xs text-gray-400 hover:text-gray-200"
                >
                  Close
                </button>

                <button
                  onClick={() => {
                    handleRedownload(previewItem);
                    setPreviewItem(null);
                  }}
                  className="px-4 py-1.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/60 text-cyan-300 text-xs font-bold flex items-center space-x-1.5 transition-all shadow-[0_0_12px_rgba(34,211,238,0.3)]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Verified File</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
