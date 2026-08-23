import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Code2, Play, Copy, Check, Trash2, Cpu, Sparkles, Mic, Volume2, 
  Brush, Square, Circle, Activity, Info, Layers, Undo, Download, FileText,
  GitCompare, History, Clock, Plus, Minus
} from 'lucide-react';
import { ArtifactItem, ArtifactType, JarvisSettings, ArtifactVersionHistory } from '../types';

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
import { artifactManager } from '../utils/artifactManager';
import { playSoundEffect } from '../utils/soundEffects';
import { downloadFile } from '../utils/cardExporter';

interface ArtifactCanvasPanelProps {
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onClose?: () => void;
  onExecuteVoiceCommand?: (command: string) => void;
}

interface Shape {
  type: 'circle' | 'rectangle' | 'wave' | 'line' | 'text';
  color: string;
  x: number;
  y: number;
  size: number;
  width?: number;
  height?: number;
  label?: string;
}

export const ArtifactCanvasPanel: React.FC<ArtifactCanvasPanelProps> = ({
  settings,
  soundEnabled = true,
  onClose,
  onExecuteVoiceCommand,
}) => {
  const [artifacts, setArtifacts] = useState<ArtifactItem[]>(artifactManager.getArtifacts());
  const [selectedArtifactId, setSelectedArtifactId] = useState<string>(artifacts[0]?.id || '');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'PREVIEW' | 'SKETCHPAD' | 'SOURCE' | 'DIFF' | 'MULTI_DIFF' | 'CONSOLE'>('MULTI_DIFF');
  const [scrubVersion, setScrubVersion] = useState<number>(1);
  const [selectedDiffFileId, setSelectedDiffFileId] = useState<string>('diff_1');
  const [stagedFileIds, setStagedFileIds] = useState<Set<string>>(new Set(['diff_1', 'diff_2', 'diff_3', 'diff_4', 'diff_5']));

  // Interactive Hybrid Canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#22d3ee'); // Default cyan
  const [brushSize, setBrushSize] = useState(4);
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [voiceCommandInput, setVoiceCommandInput] = useState('');
  const [lastSpeechFeedback, setLastSpeechFeedback] = useState('Workspace synced. Awaiting multimodal command, sir.');
  const [coordinates, setCoordinates] = useState({ x: 0, y: 0, r: 0, theta: 0 });

  useEffect(() => {
    const unsub = artifactManager.subscribe((list) => {
      setArtifacts(list);
      if (!list.some(a => a.id === selectedArtifactId) && list.length > 0) {
        setSelectedArtifactId(list[0].id);
      }
    });
    return unsub;
  }, [selectedArtifactId]);

  const selectedArtifact = artifacts.find(a => a.id === selectedArtifactId) || artifacts[0];

  useEffect(() => {
    if (selectedArtifact) {
      setScrubVersion(selectedArtifact.version);
    }
  }, [selectedArtifactId, selectedArtifact?.version]);

  // Draw loop for Interactive Sketchpad
  useEffect(() => {
    if (activeTab !== 'SKETCHPAD' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high-dpi display support if needed
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    // Clear and draw grid
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid(ctx, canvas.width, canvas.height);

    // Render registered vector shapes
    shapes.forEach((shape) => {
      ctx.beginPath();
      ctx.strokeStyle = shape.color;
      ctx.fillStyle = `${shape.color}22`; // transparent fill
      ctx.lineWidth = 3;

      if (shape.type === 'circle') {
        ctx.arc(shape.x, shape.y, shape.size, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fill();
        
        // Draw center dot
        ctx.beginPath();
        ctx.arc(shape.x, shape.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = shape.color;
        ctx.fill();
      } else if (shape.type === 'rectangle') {
        const w = shape.width || shape.size * 2;
        const h = shape.height || shape.size * 1.5;
        ctx.strokeRect(shape.x - w / 2, shape.y - h / 2, w, h);
        ctx.fillRect(shape.x - w / 2, shape.y - h / 2, w, h);
      } else if (shape.type === 'line') {
        ctx.moveTo(shape.x - shape.size, shape.y);
        ctx.lineTo(shape.x + shape.size, shape.y);
        ctx.stroke();
      } else if (shape.type === 'wave') {
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = -100; i <= 100; i++) {
          const px = shape.x + i;
          const py = shape.y + Math.sin(i * 0.08) * shape.size;
          if (i === -100) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      } else if (shape.type === 'text') {
        ctx.fillStyle = shape.color;
        ctx.font = '10px monospace';
        ctx.fillText(shape.label || '', shape.x + 10, shape.y + 4);
        ctx.beginPath();
        ctx.arc(shape.x, shape.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Add small label
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.font = '8px monospace';
      ctx.fillText(`${shape.type.toUpperCase()}`, shape.x - 15, shape.y - shape.size - 5);
    });
  }, [shapes, activeTab]);

  const drawGrid = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.05)';
    ctx.lineWidth = 1;
    const gridSpacing = 40;

    // Vertical lines
    for (let x = 0; x < w; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    // Horizontal lines
    for (let y = 0; y < h; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center crosshairs
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.15)';
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
  };

  const speakSynthesisText = (text: string) => {
    setLastSpeechFeedback(text);
    if (!soundEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.lang.startsWith('en') || v.name.includes('UK') || v.name.includes('Google UK'));
    if (preferredVoice) utterance.voice = preferredVoice;
    window.speechSynthesis.speak(utterance);
  };

  // Drawing event handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Play localized spatial audio sound effect!
    const pan = ((x / canvas.width) * 2 - 1) * 0.85;
    playSoundEffect('click', soundEnabled, pan);

    setCoordinates(calcPolar(x, y));
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setCoordinates(calcPolar(x, y));

    if (!isDrawing) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw freehand line
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.beginPath(); // reset drawing path
    }
  };

  const calcPolar = (x: number, y: number) => {
    if (!canvasRef.current) return { x, y, r: 0, theta: 0 };
    const cx = canvasRef.current.width / 2;
    const cy = canvasRef.current.height / 2;
    const dx = x - cx;
    const dy = cy - y; // invert Y coordinate for mathematical plane
    const r = Math.round(Math.sqrt(dx * dx + dy * dy));
    let theta = Math.round(Math.atan2(dy, dx) * (180 / Math.PI));
    if (theta < 0) theta += 360;
    return { x: Math.round(x), y: Math.round(y), r, theta };
  };

  const handleCopy = () => {
    if (selectedArtifact) {
      navigator.clipboard.writeText(selectedArtifact.content);
      setCopied(true);
      playSoundEffect('confirm', soundEnabled);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAddNewSample = () => {
    artifactManager.addArtifact(
      'Live Execution Widget',
      'HTML_PREVIEW',
      `<div class="p-6 bg-gradient-to-br from-cyan-950 to-gray-950 text-white rounded-xl border border-cyan-500/30 font-mono">
  <h3 class="text-lg font-bold text-cyan-300 mb-2">J.A.R.V.I.S. Sandboxed Artifact</h3>
  <p class="text-xs text-gray-400 mb-4">Executed securely in isolated React VM container.</p>
  <div class="flex items-center space-x-2">
    <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
    <span class="text-xs text-emerald-300">Status: Secure & Active</span>
  </div>
</div>`,
      'html',
      'Gemini-3.5-Flash'
    );
    playSoundEffect('click', soundEnabled);
  };

  // SPRINT MVP 8: Multimodal Hybrid Canvas Parsing & Voice Commands
  const handleVoiceCommandSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!voiceCommandInput.trim()) return;

    const cmd = voiceCommandInput.toLowerCase();
    const canvas = canvasRef.current;
    const w = canvas ? canvas.width : 400;
    const h = canvas ? canvas.height : 250;
    
    // Default random placement
    const rx = Math.floor(Math.random() * (w - 100)) + 50;
    const ry = Math.floor(Math.random() * (h - 100)) + 50;
    const activeBrushColor = brushColor;

    if (cmd.includes('circle')) {
      const newShape: Shape = { type: 'circle', color: activeBrushColor, x: rx, y: ry, size: 35 };
      setShapes(prev => [...prev, newShape]);
      
      const pan = ((rx / w) * 2 - 1) * 0.85;
      playSoundEffect('confirm', soundEnabled, pan);
      speakSynthesisText(`Understood, sir. Creating a dynamic fuchsia circle vector at canvas coordinates ${rx}, ${ry}, aligned with system topology.`);
    } else if (cmd.includes('rectangle') || cmd.includes('square')) {
      const newShape: Shape = { type: 'rectangle', color: activeBrushColor, x: rx, y: ry, size: 40 };
      setShapes(prev => [...prev, newShape]);
      
      const pan = ((rx / w) * 2 - 1) * 0.85;
      playSoundEffect('confirm', soundEnabled, pan);
      speakSynthesisText(`Affirmative, sir. Projecting an amber rectangular grid matrix onto coordinate nodes ${rx}, ${ry}.`);
    } else if (cmd.includes('wave') || cmd.includes('sine') || cmd.includes('signal')) {
      const newShape: Shape = { type: 'wave', color: '#a855f7', x: rx, y: ry, size: 25 }; // purple wave
      setShapes(prev => [...prev, newShape]);
      
      const pan = ((rx / w) * 2 - 1) * 0.85;
      playSoundEffect('state_change', soundEnabled, pan);
      speakSynthesisText(`Synchronizing voice-modulated signal. Rendered active harmonic sine wave onto coordinate vector ${rx}, ${ry}.`);
    } else if (cmd.includes('clear') || cmd.includes('reset') || cmd.includes('flush')) {
      setShapes([]);
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, w, h);
      }
      playSoundEffect('deny', soundEnabled);
      speakSynthesisText(`System canvas flushed, sir. Reinitializing coordinate buffer.`);
    } else if (cmd.includes('line')) {
      const newShape: Shape = { type: 'line', color: activeBrushColor, x: rx, y: ry, size: 50 };
      setShapes(prev => [...prev, newShape]);
      
      const pan = ((rx / w) * 2 - 1) * 0.85;
      playSoundEffect('click', soundEnabled, pan);
      speakSynthesisText(`Drawing linear path from polar coordinate indices, sir.`);
    } else {
      // Default: render text
      const newShape: Shape = { type: 'text', color: '#f59e0b', x: rx, y: ry, size: 10, label: voiceCommandInput };
      setShapes(prev => [...prev, newShape]);
      
      playSoundEffect('confirm', soundEnabled);
      speakSynthesisText(`Projecting text token: "${voiceCommandInput}" at local coordinates, sir.`);
    }

    setVoiceCommandInput('');
  };

  return (
    <motion.div
      // SPRINT MVP 6: Spring-based expand + fade boot-up animation
      initial={{ opacity: 0, scale: 0.9, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="bento-card-glass shadow-2xl relative overflow-hidden text-gray-200"
    >
      {/* Ambient Glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4 mb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.25)]">
            <Layers className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-widest text-white font-mono uppercase">
                MVP 8: Multimodal Hybrid Canvas Interaction
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950 border border-cyan-500/50 text-cyan-300">
                Voice &amp; Canvas Sync
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">
              Stable Vector Rendering, Voice-Activated Drawing, and Spatial Coordinate Telemetry
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleAddNewSample}
            className="px-3 py-1.5 rounded bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-mono flex items-center space-x-1.5 transition-all"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Spawn Widget</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 relative z-10">
        
        {/* Left Col: Controls & Telemetry */}
        <div className="space-y-4">
          <div className="text-xs font-mono text-gray-400 font-bold uppercase mb-2">
            Canvas Telemetry &amp; Controls
          </div>

          {/* Sub-view selection buttons with spring motion */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => { setActiveTab('SKETCHPAD'); playSoundEffect('click', soundEnabled); }}
              className={`p-2.5 rounded-lg border text-xs font-mono text-center transition-all ${
                activeTab === 'SKETCHPAD'
                  ? 'bg-cyan-950/70 border-cyan-500/60 text-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.15)]'
                  : 'bg-black/40 border-white/5 text-gray-400 hover:border-white/10'
              }`}
            >
              Interactive Draw
            </button>
            <button
              onClick={() => { setActiveTab('PREVIEW'); playSoundEffect('click', soundEnabled); }}
              className={`p-2.5 rounded-lg border text-xs font-mono text-center transition-all ${
                activeTab === 'PREVIEW'
                  ? 'bg-cyan-950/70 border-cyan-500/60 text-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.15)]'
                  : 'bg-black/40 border-white/5 text-gray-400 hover:border-white/10'
              }`}
            >
              HTML Preview
            </button>
          </div>

          {/* SPRINT MVP 8: Voice Sync Console */}
          <div className="bento-inner-panel bg-black/40 border border-white/10 p-3.5 space-y-3">
            <div className="flex items-center space-x-2 text-xs font-mono font-bold text-cyan-400 uppercase">
              <Mic className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>Voice / Gesture Command Bar</span>
            </div>
            
            <form onSubmit={handleVoiceCommandSubmit} className="flex space-x-1.5">
              <input
                type="text"
                value={voiceCommandInput}
                onChange={(e) => setVoiceCommandInput(e.target.value)}
                placeholder='e.g., "draw circle", "sine wave", "clear"'
                className="flex-1 bg-black/60 border border-white/15 px-2.5 py-1.5 rounded text-xs font-mono text-white focus:outline-none focus:border-cyan-500/60"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/30 text-cyan-400 rounded transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="p-2.5 bg-black/60 rounded border border-white/5 space-y-1.5 font-mono">
              <div className="text-[10px] text-gray-500 flex items-center justify-between">
                <span>J.A.R.V.I.S. INTERACTIVE FEEDBACK</span>
                <Volume2 className="w-3 h-3 text-cyan-400" />
              </div>
              <p className="text-[10.5px] text-gray-300 leading-relaxed italic">
                "{lastSpeechFeedback}"
              </p>
            </div>
          </div>

          {/* Interactive Tools (Sketchpad Mode only) */}
          {activeTab === 'SKETCHPAD' && (
            <div className="bento-inner-panel bg-black/40 border border-white/10 p-3.5 space-y-3.5 font-mono text-xs">
              <div className="font-bold text-gray-300 uppercase">Brush Configurations</div>
              
              {/* Color list */}
              <div className="flex items-center space-x-2">
                <span className="text-[10px] text-gray-400">Brush Color:</span>
                <div className="flex flex-wrap gap-1.5">
                  {['#22d3ee', '#a855f7', '#f59e0b', '#10b981', '#ef4444'].map((color) => (
                    <button
                      key={color}
                      onClick={() => { setBrushColor(color); playSoundEffect('click', soundEnabled); }}
                      className={`w-5 h-5 rounded-full transition-transform ${brushColor === color ? 'scale-125 ring-2 ring-white/40' : 'opacity-75 hover:opacity-100'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Brush size slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] text-gray-400">
                  <span>Brush Diameter:</span>
                  <span>{brushSize}px</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="16"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>

              {/* Coordinate Telemetry Grid */}
              <div className="border-t border-white/5 pt-3 space-y-2">
                <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Spatial Telemetry</div>
                <div className="grid grid-cols-2 gap-2 text-[10px] bg-black/50 p-2 rounded">
                  <div>X: <span className="text-cyan-400">{coordinates.x}px</span></div>
                  <div>Y: <span className="text-cyan-400">{coordinates.y}px</span></div>
                  <div>POLAR R: <span className="text-purple-400">{coordinates.r}px</span></div>
                  <div>ANGLE: <span className="text-purple-400">{coordinates.theta}°</span></div>
                </div>
              </div>

              {/* Clear and Reset canvas buttons */}
              <div className="flex space-x-2 border-t border-white/5 pt-3">
                <button
                  onClick={() => { setShapes([]); playSoundEffect('deny', soundEnabled); speakSynthesisText("Canvas cleared, sir."); }}
                  className="flex-1 py-1.5 rounded bg-red-950/30 hover:bg-red-950/50 border border-red-500/30 text-red-300 text-[11px] font-mono flex items-center justify-center space-x-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear sketch</span>
                </button>
              </div>
            </div>
          )}

          {/* Artifact List */}
          <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
            <div className="text-[10px] font-mono text-gray-500 font-bold uppercase">
              Sandboxed Artifacts ({artifacts.length})
            </div>
            {artifacts.map((art) => (
              <div
                key={art.id}
                onClick={() => { setSelectedArtifactId(art.id); playSoundEffect('click', soundEnabled); }}
                className={`p-2 rounded-lg border cursor-pointer transition-all ${
                  selectedArtifact?.id === art.id
                    ? 'bg-cyan-950/60 border-cyan-500/60 shadow-[0_0_10px_rgba(34,211,238,0.15)]'
                    : 'bg-black/30 border-white/5 hover:border-cyan-500/20'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-mono text-[11px] font-bold text-gray-200 truncate max-w-[150px]">
                    {art.title}
                  </span>
                  <span className="px-1 py-0.2 rounded text-[8px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                    {art.type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Active Artifact Preview & Source */}
        <div className="lg:col-span-2 bg-black/40 border border-white/10 rounded-lg p-4 flex flex-col h-[420px]">
          {/* Toolbar */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3 flex-wrap gap-2">
            <div className="flex items-center space-x-1.5 flex-wrap">
              <button
                onClick={() => { setActiveTab('SKETCHPAD'); playSoundEffect('click', soundEnabled); }}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-all ${activeTab === 'SKETCHPAD' ? 'bg-cyan-950 text-cyan-200 border border-cyan-500/50' : 'text-gray-400 hover:text-gray-200'}`}
              >
                Sketchpad
              </button>
              <button
                onClick={() => { setActiveTab('PREVIEW'); playSoundEffect('click', soundEnabled); }}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-all ${activeTab === 'PREVIEW' ? 'bg-cyan-950 text-cyan-200 border border-cyan-500/50' : 'text-gray-400 hover:text-gray-200'}`}
              >
                Live Preview
              </button>
              <button
                onClick={() => { setActiveTab('SOURCE'); playSoundEffect('click', soundEnabled); }}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-all ${activeTab === 'SOURCE' ? 'bg-cyan-950 text-cyan-200 border border-cyan-500/50' : 'text-gray-400 hover:text-gray-200'}`}
              >
                Source Code
              </button>
              <button
                onClick={() => { setActiveTab('DIFF'); playSoundEffect('click', soundEnabled); }}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-all flex items-center space-x-1 ${activeTab === 'DIFF' ? 'bg-purple-950 text-purple-200 border border-purple-500/50 shadow-[0_0_10px_rgba(168,85,247,0.25)]' : 'text-gray-400 hover:text-gray-200'}`}
              >
                <GitCompare className="w-3 h-3 text-purple-400" />
                <span>Visual Diff</span>
              </button>
              <button
                onClick={() => { setActiveTab('MULTI_DIFF'); playSoundEffect('click', soundEnabled); }}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-all flex items-center space-x-1 ${activeTab === 'MULTI_DIFF' ? 'bg-indigo-950 text-indigo-200 border border-indigo-500/50 shadow-[0_0_12px_rgba(99,102,241,0.3)] font-bold' : 'text-gray-400 hover:text-gray-200'}`}
              >
                <FileText className="w-3 h-3 text-indigo-400" />
                <span>Multi-File Patch</span>
              </button>
              <button
                onClick={() => { setActiveTab('CONSOLE'); playSoundEffect('click', soundEnabled); }}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-all ${activeTab === 'CONSOLE' ? 'bg-cyan-950 text-cyan-200 border border-cyan-500/50' : 'text-gray-400 hover:text-gray-200'}`}
              >
                Execution Log
              </button>
            </div>

            <div className="flex items-center space-x-2">
              {selectedArtifact && (
                <>
                  <button
                    onClick={() => {
                      playSoundEffect('confirm', soundEnabled);
                      const ext = selectedArtifact.type === 'MARKDOWN' ? 'md' : selectedArtifact.type === 'CODE' ? (selectedArtifact.language === 'rego' ? 'rego' : 'ts') : selectedArtifact.type === 'D3_CHART' ? 'js' : 'html';
                      const mime = selectedArtifact.type === 'MARKDOWN' ? 'text/markdown' : 'text/plain';
                      const filename = `${selectedArtifact.title.replace(/[^a-zA-Z0-9_-]/g, '_')}.${ext}`;
                      downloadFile(selectedArtifact.content, filename, mime);
                    }}
                    className="p-1.5 rounded bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-mono flex items-center space-x-1 transition-all shadow-[0_0_10px_rgba(34,211,238,0.2)]"
                    title="Download Current Artifact File"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold">Download File</span>
                  </button>

                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded bg-gray-900 hover:bg-gray-800 text-gray-300 text-xs font-mono flex items-center space-x-1"
                    title="Copy Source"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span className="text-[10px]">{copied ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={() => { artifactManager.removeArtifact(selectedArtifact.id); playSoundEffect('deny', soundEnabled); }}
                    className="p-1.5 rounded bg-red-950/40 hover:bg-red-900/60 text-red-400 text-xs font-mono"
                    title="Delete Artifact"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Timeline Version Scrubbing Bar (for SOURCE and DIFF views) */}
          {selectedArtifact && (activeTab === 'SOURCE' || activeTab === 'DIFF') && (
            <div className="mb-2.5 p-2 bg-black/60 border border-purple-500/30 rounded flex items-center justify-between text-xs font-mono gap-3">
              <div className="flex items-center space-x-2 shrink-0">
                <History className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                <span className="text-[11px] text-purple-300 font-bold uppercase">
                  Version Scrubbing Timeline
                </span>
                <span className="px-1.5 py-0.5 rounded bg-purple-950 border border-purple-500/40 text-purple-200 text-[10px]">
                  v{scrubVersion} / v{selectedArtifact.version}
                </span>
              </div>

              {/* Version Timeline Slider */}
              {selectedArtifact.history && selectedArtifact.history.length > 1 ? (
                <div className="flex-1 flex items-center space-x-2 max-w-xs">
                  <span className="text-[10px] text-gray-500 font-bold">v1</span>
                  <input
                    type="range"
                    min="1"
                    max={selectedArtifact.history.length}
                    value={scrubVersion}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setScrubVersion(val);
                      playSoundEffect('click', soundEnabled);
                    }}
                    className="w-full accent-purple-400 bg-gray-800 cursor-pointer h-1.5 rounded"
                  />
                  <span className="text-[10px] text-purple-300 font-bold">v{selectedArtifact.history.length}</span>
                </div>
              ) : (
                <span className="text-[10px] text-gray-400 italic">Single version snapshot active</span>
              )}

              {/* Commit info preview */}
              {selectedArtifact.history && selectedArtifact.history.find(h => h.version === scrubVersion) && (
                <div className="text-[10px] text-gray-400 truncate max-w-[200px]">
                  <span className="text-gray-300 font-bold">
                    {selectedArtifact.history.find(h => h.version === scrubVersion)?.commitMessage || 'Snapshot'}
                  </span>
                  {' '}
                  <span className="text-gray-500">
                    ({selectedArtifact.history.find(h => h.version === scrubVersion)?.timestamp})
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Content Panel */}
          <div className="flex-1 overflow-y-auto font-mono text-xs min-h-0">
            {activeTab === 'SKETCHPAD' && (
              <div className="relative w-full h-full bg-black/60 rounded border border-white/5 overflow-hidden flex flex-col">
                <canvas
                  ref={canvasRef}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  className="w-full flex-1 cursor-crosshair bg-[#05080f]"
                />
                <div className="p-2 bg-black/80 border-t border-white/5 text-[9px] text-gray-500 flex justify-between">
                  <span>Interactive Hybrid Canvas synced with Edge Voice perception models</span>
                  <span>Grid resolution: 40px/div</span>
                </div>
              </div>
            )}

            {activeTab === 'PREVIEW' && (
              <div className="h-full flex flex-col items-center justify-center p-4 bg-black/40 rounded border border-white/5">
                {selectedArtifact && selectedArtifact.type === 'HTML_PREVIEW' ? (
                  <div className="w-full h-full flex items-center justify-center" dangerouslySetInnerHTML={{ __html: selectedArtifact.content }} />
                ) : (
                  <div className="text-center space-y-3">
                    <Cpu className="w-8 h-8 text-cyan-400 mx-auto animate-pulse" />
                    <div className="text-sm font-bold text-gray-200">
                      {selectedArtifact ? selectedArtifact.title : 'No Artifact Selected'}
                    </div>
                    <p className="text-[11px] text-gray-400 max-w-sm">
                      Interactive D3 / Code execution sandbox ready. Switch to Source Code view to inspect compiled tokens.
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'SOURCE' && selectedArtifact && (
              <pre className="p-3 bg-black/60 rounded text-[11px] text-cyan-300 overflow-x-auto h-full">
                <code>
                  {selectedArtifact.history && selectedArtifact.history.find(h => h.version === scrubVersion)
                    ? selectedArtifact.history.find(h => h.version === scrubVersion)?.content
                    : selectedArtifact.content}
                </code>
              </pre>
            )}
            {activeTab === 'DIFF' && selectedArtifact && (
              <div className="p-3 bg-[#030308] rounded text-[11px] font-mono overflow-x-auto h-full border border-purple-500/20 space-y-1">
                {(() => {
                  const historyList = selectedArtifact.history || [];
                  const oldRecord = historyList.find(h => h.version === Math.max(1, scrubVersion - 1)) || historyList[0];
                  const currentRecord = historyList.find(h => h.version === scrubVersion) || historyList[historyList.length - 1];

                  const oldContent = oldRecord ? oldRecord.content : '';
                  const newContent = currentRecord ? currentRecord.content : selectedArtifact.content;

                  const diffLines = computeSimpleDiff(oldContent, newContent);
                  const additions = diffLines.filter(d => d.type === 'added').length;
                  const deletions = diffLines.filter(d => d.type === 'removed').length;

                  return (
                    <div>
                      {/* Diff Header */}
                      <div className="mb-3 pb-2 border-b border-white/10 flex items-center justify-between text-[10px] text-gray-400">
                        <div className="flex items-center space-x-2">
                          <span className="text-purple-300 font-bold">Comparing:</span>
                          <span className="bg-red-950/60 text-red-300 px-1.5 py-0.5 rounded border border-red-500/30">
                            v{oldRecord ? oldRecord.version : 1}
                          </span>
                          <span>&rarr;</span>
                          <span className="bg-emerald-950/60 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30">
                            v{currentRecord ? currentRecord.version : scrubVersion}
                          </span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="text-emerald-400 font-bold">+{additions} lines</span>
                          <span className="text-red-400 font-bold">-{deletions} lines</span>
                        </div>
                      </div>

                      {/* Line-by-line Diff */}
                      <div className="space-y-0.5 font-mono text-[11px] leading-tight">
                        {diffLines.map((line, idx) => {
                          if (line.type === 'added') {
                            return (
                              <div key={idx} className="flex items-start bg-emerald-950/40 text-emerald-300 px-2 py-0.5 rounded border-l-2 border-emerald-500">
                                <span className="w-8 shrink-0 text-[10px] text-emerald-500/70 select-none">{line.lineNumNew}</span>
                                <span className="w-5 shrink-0 font-bold text-emerald-400 select-none">+</span>
                                <span className="whitespace-pre-wrap flex-1">{line.text}</span>
                              </div>
                            );
                          } else if (line.type === 'removed') {
                            return (
                              <div key={idx} className="flex items-start bg-red-950/40 text-red-300 px-2 py-0.5 rounded border-l-2 border-red-500">
                                <span className="w-8 shrink-0 text-[10px] text-red-500/70 select-none">{line.lineNumOld}</span>
                                <span className="w-5 shrink-0 font-bold text-red-400 select-none">-</span>
                                <span className="whitespace-pre-wrap flex-1">{line.text}</span>
                              </div>
                            );
                          } else {
                            return (
                              <div key={idx} className="flex items-start text-gray-400 px-2 py-0.5 hover:bg-white/5">
                                <span className="w-8 shrink-0 text-[10px] text-gray-600 select-none">{line.lineNumNew}</span>
                                <span className="w-5 shrink-0 text-gray-600 select-none">&nbsp;</span>
                                <span className="whitespace-pre-wrap flex-1">{line.text}</span>
                              </div>
                            );
                          }
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {activeTab === 'MULTI_DIFF' && (
              <div className="flex flex-col h-full bg-[#030308] rounded border border-indigo-500/20 text-xs font-mono overflow-hidden">
                {(() => {
                  const fallbackDiffs = artifacts.find(a => a.workspaceDiffs && a.workspaceDiffs.length > 0)?.workspaceDiffs || [];
                  const diffs = selectedArtifact?.workspaceDiffs || fallbackDiffs;
                  const activeFile = diffs.find(d => d.id === selectedDiffFileId) || diffs[0];

                  const toggleStage = (id: string) => {
                    setStagedFileIds(prev => {
                      const next = new Set(prev);
                      if (next.has(id)) next.delete(id); else next.add(id);
                      return next;
                    });
                    playSoundEffect('click', soundEnabled);
                  };

                  const stageAll = () => {
                    setStagedFileIds(new Set(diffs.map(d => d.id)));
                    playSoundEffect('confirm', soundEnabled);
                  };

                  const diffLines = activeFile ? computeSimpleDiff(activeFile.oldContent, activeFile.newContent) : [];
                  const totalAdditions = diffs.reduce((acc, d) => acc + d.additions, 0);
                  const totalDeletions = diffs.reduce((acc, d) => acc + d.deletions, 0);

                  return (
                    <div className="flex flex-col h-full">
                      <div className="p-2.5 bg-indigo-950/40 border-b border-indigo-500/30 flex items-center justify-between text-[11px]">
                        <div className="flex items-center space-x-2">
                          <FileText className="w-4 h-4 text-indigo-400" />
                          <span className="font-bold text-white uppercase">Multi-File Patch Inspector</span>
                          <span className="px-2 py-0.5 rounded bg-indigo-900/60 border border-indigo-500/40 text-indigo-200 text-[10px]">
                            {diffs.length} files changed
                          </span>
                        </div>
                        <div className="flex items-center space-x-3 text-[10px]">
                          <span className="text-emerald-400 font-bold">+{totalAdditions}</span>
                          <span className="text-rose-400 font-bold">-{totalDeletions}</span>
                          <span className="text-gray-300 bg-black/60 px-2 py-0.5 rounded border border-white/10 font-mono">
                            {stagedFileIds.size}/{diffs.length} Staged
                          </span>
                        </div>
                      </div>

                      <div className="flex-1 flex min-h-0 overflow-hidden">
                        <div className="w-52 border-r border-white/10 bg-black/50 p-2 overflow-y-auto space-y-1 shrink-0">
                          <div className="text-[10px] text-gray-400 font-bold uppercase px-1 mb-1.5 flex items-center justify-between">
                            <span>Modified Files</span>
                            <button onClick={stageAll} className="text-indigo-400 hover:underline text-[9px] lowercase">stage all</button>
                          </div>
                          {diffs.map((file) => {
                            const isSelected = activeFile?.id === file.id;
                            const isStaged = stagedFileIds.has(file.id);
                            return (
                              <div
                                key={file.id}
                                onClick={() => { setSelectedDiffFileId(file.id); playSoundEffect('click', soundEnabled); }}
                                className={`p-1.5 rounded cursor-pointer border transition-all flex items-center justify-between gap-1 text-[10px] ${
                                  isSelected
                                    ? 'bg-indigo-950/80 border-indigo-500/60 text-white shadow-[0_0_8px_rgba(99,102,241,0.25)]'
                                    : 'bg-black/30 border-white/5 hover:border-white/20 text-gray-300'
                                }`}
                              >
                                <div className="flex items-center space-x-1.5 truncate">
                                  <input
                                    type="checkbox"
                                    checked={isStaged}
                                    onChange={(e) => { e.stopPropagation(); toggleStage(file.id); }}
                                    className="accent-indigo-500 rounded cursor-pointer"
                                  />
                                  <span className="truncate font-mono">{file.filePath}</span>
                                </div>
                                <span className={`px-1 py-0.2 rounded text-[8px] font-bold ${
                                  file.status === 'CREATED' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30' :
                                  file.status === 'DELETED' ? 'bg-rose-950 text-rose-300 border border-rose-500/30' :
                                  'bg-amber-950 text-amber-300 border border-amber-500/30'
                                }`}>
                                  +{file.additions}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex-1 flex flex-col min-w-0 bg-[#05050b] p-3 overflow-y-auto font-mono">
                          {activeFile ? (
                            <div className="space-y-3">
                              <div className="flex items-center justify-between pb-2 border-b border-white/10 text-[11px]">
                                <div className="flex items-center space-x-2">
                                  <span className="font-bold text-indigo-300">{activeFile.filePath}</span>
                                  <span className="text-[10px] text-gray-400">({activeFile.status})</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button
                                    onClick={() => toggleStage(activeFile.id)}
                                    className={`px-2.5 py-0.5 rounded text-[10px] font-bold transition-all border ${
                                      stagedFileIds.has(activeFile.id)
                                        ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                                        : 'bg-gray-900 border-white/20 text-gray-300 hover:text-white'
                                    }`}
                                  >
                                    {stagedFileIds.has(activeFile.id) ? '✓ Staged for Commit' : '+ Stage File'}
                                  </button>
                                </div>
                              </div>

                              <div className="space-y-0.5 text-[11px] leading-tight">
                                {diffLines.map((line, idx) => {
                                  if (line.type === 'added') {
                                    return (
                                      <div key={idx} className="flex items-start bg-emerald-950/40 text-emerald-300 px-2 py-0.5 rounded border-l-2 border-emerald-500">
                                        <span className="w-8 shrink-0 text-[10px] text-emerald-500/70 select-none">{line.lineNumNew}</span>
                                        <span className="w-5 shrink-0 font-bold text-emerald-400 select-none">+</span>
                                        <span className="whitespace-pre-wrap flex-1">{line.text}</span>
                                      </div>
                                    );
                                  } else if (line.type === 'removed') {
                                    return (
                                      <div key={idx} className="flex items-start bg-rose-950/40 text-rose-300 px-2 py-0.5 rounded border-l-2 border-rose-500">
                                        <span className="w-8 shrink-0 text-[10px] text-rose-500/70 select-none">{line.lineNumOld}</span>
                                        <span className="w-5 shrink-0 font-bold text-rose-400 select-none">-</span>
                                        <span className="whitespace-pre-wrap flex-1">{line.text}</span>
                                      </div>
                                    );
                                  } else {
                                    return (
                                      <div key={idx} className="flex items-start text-gray-400 px-2 py-0.5 hover:bg-white/5">
                                        <span className="w-8 shrink-0 text-[10px] text-gray-600 select-none">{line.lineNumNew}</span>
                                        <span className="w-5 shrink-0 text-gray-600 select-none">&nbsp;</span>
                                        <span className="whitespace-pre-wrap flex-1">{line.text}</span>
                                      </div>
                                    );
                                  }
                                })}
                              </div>
                            </div>
                          ) : (
                            <div className="text-gray-500 text-center py-10">Select a file from the tree sidebar to view multi-file diff.</div>
                          )}
                        </div>
                      </div>

                      <div className="p-2.5 bg-black/80 border-t border-indigo-500/30 flex items-center justify-between text-xs font-mono">
                        <span className="text-[10px] text-gray-400">
                          {stagedFileIds.size > 0 ? `${stagedFileIds.size} files staged for atomic commit.` : 'No files staged.'}
                        </span>
                        <button
                          onClick={() => {
                            playSoundEffect('confirm', soundEnabled);
                            alert(`Workspace Patch Applied cleanly! ${stagedFileIds.size} files committed to repository.`);
                          }}
                          disabled={stagedFileIds.size === 0}
                          className="px-3 py-1 rounded bg-indigo-950 hover:bg-indigo-900 border border-indigo-500/50 text-indigo-200 font-bold text-[11px] disabled:opacity-40 transition-all shadow-[0_0_12px_rgba(99,102,241,0.25)]"
                        >
                          Approve &amp; Apply Staged Patch ({stagedFileIds.size})
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {activeTab === 'CONSOLE' && (
              <div className="p-3 bg-black/60 rounded text-[11px] text-emerald-400 space-y-2 h-full font-mono">
                <div>[00:00:01] Sandbox VM initialized (Node 22 / React 19).</div>
                <div>[00:00:02] Security tier check passed: TIER_1_SAFE.</div>
                <div>[00:00:03] Artifact successfully compiled and mounted with zero memory leaks.</div>
                {shapes.length > 0 && (
                  <div>[{new Date().toLocaleTimeString()}] Rendered {shapes.length} multimodal hybrid canvas vectors successfully.</div>
                )}
              </div>
            )}
          </div>
        </div>

      </div>
    </motion.div>
  );
};
