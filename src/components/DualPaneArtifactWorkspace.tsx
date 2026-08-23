import React, { useState, useEffect } from 'react';
import {
  Code2,
  Eye,
  GitCompare,
  History,
  Copy,
  Check,
  Download,
  X,
  Maximize2,
  Minimize2,
  Sparkles,
  Layers,
  FileText,
  Clock,
  RotateCcw,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Plus,
  Minus,
  Grid
} from 'lucide-react';
import { ArtifactItem, CognitiveState, JarvisSettings, ArtifactVersionHistory } from '../types';
import { artifactManager } from '../utils/artifactManager';
import { playSoundEffect } from '../utils/soundEffects';
import { downloadFile } from '../utils/cardExporter';
import { GenUiAssemblyPanel } from './GenUiAssemblyPanel';
import { StrategicResearchMatrixPanel } from './StrategicResearchMatrixPanel';

interface DualPaneArtifactWorkspaceProps {
  cognitiveState: CognitiveState | null;
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onClose?: () => void;
  initialTab?: 'RENDERED_UI' | 'SOURCE_CODE' | 'DIFF_INSPECTION' | 'VERSION_HISTORY';
}

interface DiffLine {
  type: 'added' | 'removed' | 'unchanged';
  text: string;
  lineNumOld?: number;
  lineNumNew?: number;
}

function computeSimpleDiff(oldText: string, newText: string): DiffLine[] {
  const oldLines = oldText ? oldText.split('\n') : [];
  const newLines = newText ? newText.split('\n') : [];
  const result: DiffLine[] = [];

  let i = 0, j = 0;
  let lineOld = 1, lineNew = 1;

  while (i < oldLines.length || j < newLines.length) {
    if (i < oldLines.length && j < newLines.length && oldLines[i] === newLines[j]) {
      result.push({ type: 'unchanged', text: oldLines[i], lineNumOld: lineOld++, lineNumNew: lineNew++ });
      i++;
      j++;
    } else if (j < newLines.length && (!oldLines.includes(newLines[j]) || i >= oldLines.length)) {
      result.push({ type: 'added', text: newLines[j], lineNumNew: lineNew++ });
      j++;
    } else if (i < oldLines.length) {
      result.push({ type: 'removed', text: oldLines[i], lineNumOld: lineOld++ });
      i++;
    }
  }

  return result;
}

export const DualPaneArtifactWorkspace: React.FC<DualPaneArtifactWorkspaceProps> = ({
  cognitiveState,
  settings,
  soundEnabled = true,
  onClose,
  initialTab = 'RENDERED_UI',
}) => {
  const [artifacts, setArtifacts] = useState<ArtifactItem[]>(artifactManager.getArtifacts());
  const [selectedArtifactId, setSelectedArtifactId] = useState<string>(artifacts[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'RENDERED_UI' | 'SOURCE_CODE' | 'DIFF_INSPECTION' | 'VERSION_HISTORY'>(initialTab);
  const [copied, setCopied] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [selectedDiffFileId, setSelectedDiffFileId] = useState<string>('diff_1');
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const unsub = artifactManager.subscribe((list) => {
      setArtifacts(list);
      if (!list.some((a) => a.id === selectedArtifactId) && list.length > 0) {
        setSelectedArtifactId(list[0].id);
      }
    });
    return unsub;
  }, [selectedArtifactId]);

  const activeArtifact = artifacts.find((a) => a.id === selectedArtifactId) || artifacts[0];

  const handleCopyCode = () => {
    playSoundEffect('click', soundEnabled);
    const contentToCopy =
      activeArtifact?.content ||
      JSON.stringify(cognitiveState?.genUi, null, 2) ||
      '// J.A.R.V.I.S. Workspace Active State';
    navigator.clipboard.writeText(contentToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadArtifact = () => {
    playSoundEffect('confirm', soundEnabled);
    const content =
      activeArtifact?.content ||
      JSON.stringify(cognitiveState?.genUi, null, 2) ||
      '';
    const filename = `${activeArtifact?.title.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'jarvis_artifact'}.txt`;
    downloadFile(content, filename, 'text/plain');
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 2000);
  };

  const selectedDiffFile = activeArtifact?.workspaceDiffs?.find((d) => d.id === selectedDiffFileId) || activeArtifact?.workspaceDiffs?.[0];

  return (
    <div className={`bento-card-glass flex flex-col h-full rounded border border-cyan-500/30 bg-[#070b1a] text-white shadow-2xl transition-all overflow-hidden ${isExpanded ? 'fixed inset-4 z-50 bg-[#060814]' : ''}`}>
      {/* WORKSPACE TOP HEADER BAR */}
      <div className="px-4 py-3 bg-[#050714] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
        <div className="flex items-center space-x-3 min-w-0">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse flex-shrink-0" />
          <div>
            <div className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-widest flex items-center space-x-2">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>DUAL-PANE ARTIFACT WORKSPACE</span>
              <span className="text-[10px] text-gray-400 font-normal hidden sm:inline">
                (Claude Desktop Style)
              </span>
            </div>
            <div className="text-[11px] font-mono text-gray-300 truncate max-w-sm">
              {activeArtifact?.title || cognitiveState?.genUi?.title || 'Active Artifact Session'}
            </div>
          </div>
        </div>

        {/* TOP TAB CONTROLS (Rendered UI / Source Code / Diff Inspection / Version History) */}
        <div className="flex items-center space-x-1 bg-[#02040a] p-1 rounded border border-white/10">
          <button
            type="button"
            onClick={() => {
              setActiveTab('RENDERED_UI');
              playSoundEffect('click', soundEnabled);
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono flex items-center space-x-1.5 transition-all ${
              activeTab === 'RENDERED_UI'
                ? 'bg-cyan-950 text-cyan-200 border border-cyan-500/50 shadow-[0_0_10px_rgba(34,211,238,0.3)] font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-cyan-400" />
            <span>Rendered UI</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('SOURCE_CODE');
              playSoundEffect('click', soundEnabled);
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono flex items-center space-x-1.5 transition-all ${
              activeTab === 'SOURCE_CODE'
                ? 'bg-purple-950 text-purple-200 border border-purple-500/50 shadow-[0_0_10px_rgba(168,85,247,0.3)] font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Code2 className="w-3.5 h-3.5 text-purple-400" />
            <span>Source Code</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('DIFF_INSPECTION');
              playSoundEffect('click', soundEnabled);
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono flex items-center space-x-1.5 transition-all ${
              activeTab === 'DIFF_INSPECTION'
                ? 'bg-emerald-950 text-emerald-200 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.3)] font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5 text-emerald-400" />
            <span>Diff Inspection</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('VERSION_HISTORY');
              playSoundEffect('click', soundEnabled);
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono flex items-center space-x-1.5 transition-all ${
              activeTab === 'VERSION_HISTORY'
                ? 'bg-amber-950 text-amber-200 border border-amber-500/50 shadow-[0_0_10px_rgba(245,158,11,0.3)] font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <History className="w-3.5 h-3.5 text-amber-400" />
            <span>Version History</span>
          </button>
        </div>

        {/* WORKSPACE ACTION BUTTONS */}
        <div className="flex items-center space-x-1.5">
          <button
            type="button"
            onClick={handleCopyCode}
            className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 transition-all text-xs flex items-center space-x-1"
            title="Copy artifact source code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-gray-400" />}
            <span className="hidden sm:inline font-mono">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadArtifact}
            className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 transition-all text-xs flex items-center space-x-1"
            title="Download artifact file"
          >
            {downloadSuccess ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Download className="w-3.5 h-3.5 text-gray-400" />}
            <span className="hidden sm:inline font-mono">{downloadSuccess ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 transition-all"
            title={isExpanded ? 'Restore Pane Size' : 'Expand Workspace Fullscreen'}
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5 text-cyan-400" /> : <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />}
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded bg-white/5 hover:bg-red-950/60 text-gray-400 hover:text-red-300 border border-white/10 hover:border-red-500/40 transition-all"
              title="Close Dual Pane Workspace"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ARTIFACT SELECTOR STRIP (if multiple artifacts) */}
      {artifacts.length > 1 && (
        <div className="px-4 py-1.5 bg-[#03050c] border-b border-white/5 flex items-center space-x-2 overflow-x-auto text-xs font-mono">
          <span className="text-gray-500 uppercase text-[10px]">Artifacts:</span>
          {artifacts.map((art) => (
            <button
              key={art.id}
              onClick={() => setSelectedArtifactId(art.id)}
              className={`px-2.5 py-1 rounded transition-all text-xs flex items-center space-x-1.5 whitespace-nowrap ${
                art.id === selectedArtifactId
                  ? 'bg-cyan-950 text-cyan-200 border border-cyan-500/50'
                  : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <FileText className="w-3 h-3 text-cyan-400" />
              <span>{art.title}</span>
              <span className="text-[9px] px-1 rounded bg-black/40 text-gray-400">v{art.version}</span>
            </button>
          ))}
        </div>
      )}

      {/* TAB CONTENT AREA */}
      <div className="flex-1 overflow-y-auto p-4 bg-[#03050e]">
        {/* 1. RENDERED UI TAB */}
        {activeTab === 'RENDERED_UI' && (
          <div className="space-y-4 h-full">
            {cognitiveState?.genUi ? (
              <GenUiAssemblyPanel
                schema={cognitiveState.genUi}
                soundEnabled={soundEnabled}
              />
            ) : activeArtifact?.type === 'HTML_PREVIEW' || activeArtifact?.type === 'D3_CHART' ? (
              <div className="p-4 rounded border border-white/10 bg-[#080c1d] space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2 text-xs font-mono">
                  <span className="text-cyan-400 font-bold flex items-center space-x-2">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Interactive HTML / D3 Render Canvas</span>
                  </span>
                  <span className="text-emerald-400 text-[10px]">SANDBOXED IFRAME OK</span>
                </div>
                <div className="p-4 bg-white/5 rounded min-h-[300px] flex items-center justify-center font-mono text-xs text-gray-300">
                  <pre className="whitespace-pre-wrap text-xs font-mono">{activeArtifact.content}</pre>
                </div>
              </div>
            ) : (
              <StrategicResearchMatrixPanel
                soundEnabled={soundEnabled}
              />
            )}
          </div>
        )}

        {/* 2. SOURCE CODE TAB */}
        {activeTab === 'SOURCE_CODE' && (
          <div className="space-y-3 h-full">
            <div className="flex items-center justify-between text-xs font-mono text-gray-400 border-b border-white/5 pb-2">
              <span className="flex items-center space-x-2">
                <Code2 className="w-4 h-4 text-purple-400" />
                <span className="text-white font-bold">{activeArtifact?.title || 'Generative Component Source'}</span>
                <span className="text-purple-300 px-1.5 py-0.5 rounded bg-purple-950 border border-purple-500/30 text-[10px]">
                  {activeArtifact?.language || 'TYPESCRIPT'}
                </span>
              </span>

              <button
                type="button"
                onClick={handleCopyCode}
                className="px-2.5 py-1 text-xs rounded bg-purple-950/60 border border-purple-500/40 text-purple-300 hover:bg-purple-900 flex items-center space-x-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-purple-400" />}
                <span>{copied ? 'Copied Source' : 'Copy Source'}</span>
              </button>
            </div>

            <div className="p-4 rounded bg-[#03040a] border border-purple-500/30 font-mono text-xs text-purple-200 overflow-x-auto leading-relaxed shadow-inner max-h-[600px]">
              <pre className="whitespace-pre-wrap">
                {activeArtifact?.content ||
                  (cognitiveState?.genUi ? JSON.stringify(cognitiveState.genUi, null, 2) : '// No active source code in memory')}
              </pre>
            </div>
          </div>
        )}

        {/* 3. DIFF INSPECTION TAB */}
        {activeTab === 'DIFF_INSPECTION' && (
          <div className="space-y-4 h-full">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
              <div className="flex items-center space-x-2 text-xs font-mono">
                <GitCompare className="w-4 h-4 text-emerald-400" />
                <span className="text-white font-bold">Line-by-Line Code Diff Inspector</span>
                <span className="text-[10px] text-gray-400">
                  Comparing current code changes against base commit
                </span>
              </div>

              {/* Diff file selector if available */}
              {activeArtifact?.workspaceDiffs && activeArtifact.workspaceDiffs.length > 0 && (
                <div className="flex items-center space-x-1 text-xs font-mono">
                  {activeArtifact.workspaceDiffs.map((df) => (
                    <button
                      key={df.id}
                      onClick={() => setSelectedDiffFileId(df.id)}
                      className={`px-2 py-0.5 rounded text-[11px] transition-all ${
                        df.id === selectedDiffFileId
                          ? 'bg-emerald-950 text-emerald-200 border border-emerald-500/50'
                          : 'bg-white/5 text-gray-400 hover:text-white'
                      }`}
                    >
                      {df.filePath}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedDiffFile ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono bg-[#080e1e] p-2.5 rounded border border-white/10">
                  <span className="text-cyan-300 font-bold">{selectedDiffFile.filePath}</span>
                  <div className="flex items-center space-x-3 text-[11px]">
                    <span className="text-emerald-400 font-bold">+{selectedDiffFile.additions} additions</span>
                    <span className="text-rose-400 font-bold">-{selectedDiffFile.deletions} deletions</span>
                  </div>
                </div>

                <div className="p-3 bg-[#020308] border border-white/10 rounded font-mono text-xs overflow-x-auto divide-y divide-white/5 max-h-[500px]">
                  {computeSimpleDiff(selectedDiffFile.oldContent, selectedDiffFile.newContent).map((line, idx) => (
                    <div
                      key={idx}
                      className={`py-0.5 px-2 flex items-center space-x-3 ${
                        line.type === 'added'
                          ? 'bg-emerald-950/40 text-emerald-300 border-l-2 border-emerald-400'
                          : line.type === 'removed'
                          ? 'bg-rose-950/40 text-rose-300 border-l-2 border-rose-400'
                          : 'text-gray-400'
                      }`}
                    >
                      <span className="w-8 text-[10px] text-gray-600 select-none text-right">
                        {line.lineNumNew || line.lineNumOld || ''}
                      </span>
                      <span className="w-4 select-none font-bold">
                        {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                      </span>
                      <pre className="whitespace-pre-wrap flex-1">{line.text}</pre>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-6 text-center border border-dashed border-white/10 rounded bg-[#040610] text-xs font-mono text-gray-400">
                No active workspace diff file selected. Executing code modification commands populates this view automatically.
              </div>
            )}
          </div>
        )}

        {/* 4. VERSION HISTORY TAB */}
        {activeTab === 'VERSION_HISTORY' && (
          <div className="space-y-3 h-full font-mono text-xs">
            <div className="flex items-center justify-between border-b border-white/5 pb-2 text-gray-400">
              <span className="flex items-center space-x-2">
                <History className="w-4 h-4 text-amber-400" />
                <span className="text-white font-bold">Artifact Version History Timeline</span>
              </span>
              <span className="text-amber-300 text-[10px]">
                {activeArtifact?.history?.length || 1} Revisions Saved
              </span>
            </div>

            <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {activeArtifact?.history && activeArtifact.history.length > 0 ? (
                activeArtifact.history.map((ver: ArtifactVersionHistory) => (
                  <div
                    key={ver.version}
                    className="p-3 rounded bg-[#080d1e] border border-white/10 hover:border-amber-500/40 flex items-center justify-between transition-all"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
                          v{ver.version}
                        </span>
                        <span className="text-white font-bold">{ver.commitMessage}</span>
                      </div>
                      <div className="text-[10px] text-gray-400 flex items-center space-x-2">
                        <Clock className="w-3 h-3 text-gray-500" />
                        <span>{ver.timestamp}</span>
                        <span>·</span>
                        <span className="text-cyan-400">{ver.authorModel}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playSoundEffect('confirm', soundEnabled);
                        artifactManager.restoreArtifactVersion(activeArtifact.id, ver.version);
                      }}
                      className="px-2.5 py-1 text-xs rounded bg-amber-950/60 hover:bg-amber-900 border border-amber-500/40 text-amber-200 flex items-center space-x-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Restore v{ver.version}</span>
                    </button>
                  </div>
                ))
              ) : (
                <div className="p-4 rounded bg-[#080d1e] border border-white/10 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
                        v1 (Initial)
                      </span>
                      <span className="text-white font-bold">{activeArtifact?.title || 'Initial Revision'}</span>
                    </div>
                    <div className="text-[10px] text-gray-400">
                      Created at {activeArtifact?.createdAt || '11:32 AM'} by {activeArtifact?.authorModel || 'J.A.R.V.I.S. Core'}
                    </div>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-bold px-2 py-1 rounded bg-emerald-950/40 border border-emerald-500/30">
                    ACTIVE VERSION
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
