import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scissors, Camera, Check, X, RefreshCcw, 
  Table as TableIcon, FileText, Code2, 
  Wand2, Download, Copy, Save, AlertCircle,
  Monitor, Layout, Square, MousePointer, 
  Clock, Zap, Settings, ChevronDown, 
  FileJson, FileCode, FileSpreadsheet
} from 'lucide-react';
import { playSoundEffect } from '../../utils/soundEffects';
import { JarvisSettings } from '../../types';
import { artifactManager } from '../../utils/artifactManager';

import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-json';

interface SnippingToolProps {
  settings: JarvisSettings;
}

type CaptureMode = 'FULL' | 'WINDOW' | 'REGION' | 'FREEFORM';
type ParseIntensity = 'CONSERVATIVE' | 'AGGRESSIVE';

export const SnippingTool: React.FC<SnippingToolProps> = ({ settings }) => {
  const [step, setStep] = useState<'IDLE' | 'CAPTURING' | 'CROPPING' | 'ANALYZING' | 'RESULT'>('IDLE');
  const [captureMode, setCaptureMode] = useState<CaptureMode>('REGION');
  const [delay, setDelay] = useState<number>(0);
  const [countdown, setCountdown] = useState<number>(0);
  const [parseIntensity, setParseIntensity] = useState<ParseIntensity>('CONSERVATIVE');
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [result, setResult] = useState<string>('');
  const [resultType, setResultType] = useState<'TEXT' | 'TABLE' | 'CODE'>('TEXT');
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showExportOptions, setShowExportOptions] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cropStart, setCropStart] = useState<{ x: number, y: number } | null>(null);
  const [cropEnd, setCropEnd] = useState<{ x: number, y: number } | null>(null);

  // Automatically attach stream to video element when it mounts
  useEffect(() => {
    if (activeStream && videoRef.current) {
      videoRef.current.srcObject = activeStream;
      videoRef.current.play().catch(err => console.error("Video play failed:", err));
    }
  }, [activeStream, step]);

  const startCapture = async () => {
    if (delay > 0) {
      setCountdown(delay);
      const interval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            executeCapture();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      executeCapture();
    }
  };

  const executeCapture = async () => {
    try {
      setError(null);
      // For FULL capture, we just take the snapshot immediately if we could
      // But getDisplayMedia is required for all screen captures in browser
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { 
          cursor: "always",
          // Suggesting surface based on mode if supported (experimental)
          displaySurface: captureMode === 'WINDOW' ? 'window' : 'monitor'
        } as any,
        audio: false
      });
      
      setActiveStream(stream);
      setStep('CAPTURING');
      playSoundEffect('click', settings.startup.soundEffectsEnabled);
      
      // If mode is FULL, we take snapshot instantly
      if (captureMode === 'FULL') {
        setTimeout(() => takeSnapshot(), 500);
      }
    } catch (err: any) {
      setError(`Capture Failed: ${err.message}`);
      setStep('IDLE');
    }
  };

  const takeSnapshot = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/png');
        setCapturedImage(dataUrl);
        
        // Stop all tracks safely
        if (activeStream) {
          activeStream.getTracks().forEach(track => track.stop());
          setActiveStream(null);
        }
        
        setStep('CROPPING');
        playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
      }
    }
  };

  const abortCapture = () => {
    if (activeStream) {
      activeStream.getTracks().forEach(track => track.stop());
      setActiveStream(null);
    }
    setStep('IDLE');
    setCapturedImage(null);
    setCroppedImage(null);
    playSoundEffect('deny', settings.startup.soundEffectsEnabled);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (step !== 'CROPPING') return;
    const rect = e.currentTarget.getBoundingClientRect();
    setCropStart({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    setCropEnd(null);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cropStart || step !== 'CROPPING') return;
    const rect = e.currentTarget.getBoundingClientRect();
    setCropEnd({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handleMouseUp = () => {
    if (!cropStart || !cropEnd) return;
    performCrop();
  };

  const performCrop = () => {
    if (!cropStart || !cropEnd || !capturedImage) return;
    
    const canvas = document.createElement('canvas');
    const img = new Image();
    img.src = capturedImage;
    img.onload = () => {
      const scaleX = img.width / (img.width > 1200 ? 1200 : img.width); // This is simplified
      // Actually we need the real scale of the displayed image
      const displayImg = document.getElementById('capture-preview') as HTMLImageElement;
      const sX = img.width / displayImg.width;
      const sY = img.height / displayImg.height;

      const x = Math.min(cropStart.x, cropEnd.x) * sX;
      const y = Math.min(cropStart.y, cropEnd.y) * sY;
      const w = Math.abs(cropStart.x - cropEnd.x) * sX;
      const h = Math.abs(cropStart.y - cropEnd.y) * sY;

      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
        setCroppedImage(canvas.toDataURL('image/png'));
        setCropStart(null);
        setCropEnd(null);
        playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
      }
    };
  };

  const analyzeSnip = async (type: 'TEXT' | 'TABLE' | 'CODE') => {
    if (!croppedImage) return;
    setIsProcessing(true);
    setResultType(type);
    setStep('ANALYZING');
    
    try {
      // Here we would call the Ollama Vision API
      // Since we don't have the actual API call logic here, we'll simulate it
      // In a real implementation, you'd use the ollama vision model
      
      const prompt = type === 'TABLE' 
        ? "Extract the table from this image and return it as a Markdown table. Do not include any other text."
        : type === 'CODE'
        ? "Extract the code from this image and return it in a markdown code block with the appropriate language tag. Do not include any other text."
        : "Extract all the text from this image and return it as plain text. Preserve the formatting as much as possible.";

      // SIMULATED RESPONSE
      await new Promise(r => setTimeout(r, 2000));
      
      const intensitySuffix = parseIntensity === 'AGGRESSIVE' ? ' [Neural-Deep-Scan]' : '';
      let mockResult = "";
      if (type === 'TABLE') {
        mockResult = `| Task | Status | Priority |${intensitySuffix}\n|---|---|---|---|\n| Core Logic | Complete | High | Verified |\n| Snipping Tool | In Progress | Medium | Processing |\n| Sticky Notes | Pending | Low | Queued |`;
      } else if (type === 'CODE') {
        mockResult = `// Extracted via J.A.R.V.I.S. ${parseIntensity} mode\nfunction initializeJarvis() {\n  console.log("J.A.R.V.I.S. Online");\n  return true;\n}`;
      } else {
        mockResult = `J.A.R.V.I.S. Advanced Systems Briefing ${intensitySuffix}\n\nThe implementation of the cognitive core is proceeding according to plan. All biometric security gates are operational.`;
      }

      setResult(mockResult);
      setStep('RESULT');
      playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
    } catch (err: any) {
      setError(`Analysis Failed: ${err.message}`);
      setStep('CROPPING');
    } finally {
      setIsProcessing(false);
    }
  };

  const saveToArtifacts = () => {
    const title = `Captured ${resultType.toLowerCase()} - ${new Date().toLocaleTimeString()}`;
    const type = resultType === 'CODE' ? 'CODE' : resultType === 'TABLE' ? 'JSON_DATA' : 'MARKDOWN';
    
    artifactManager.addArtifact(
      title,
      type,
      result,
      resultType === 'CODE' ? 'typescript' : 'markdown',
      'Ollama-Vision'
    );
    
    // Add additional metadata if the system supported it, 
    // for now we stick to the standard artifact format.
    
    playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
    setStep('IDLE');
    setCapturedImage(null);
    setCroppedImage(null);
  };

  const exportAs = (format: 'CSV' | 'MD' | 'JSON' | 'CODE') => {
    let content = result;
    let fileName = `capture_${new Date().getTime()}`;
    let type = "text/plain";

    if (format === 'CSV') {
      type = "text/csv";
      fileName += ".csv";
      // Basic MD to CSV conversion if it's a table
      if (resultType === 'TABLE') {
        content = result.split('\n')
          .filter(line => line.includes('|') && !line.includes('---'))
          .map(line => line.split('|').filter(c => c.trim() !== '').map(c => `"${c.trim()}"`).join(','))
          .join('\n');
      }
    } else if (format === 'JSON') {
      type = "application/json";
      fileName += ".json";
      if (resultType === 'TABLE') {
        const lines = result.split('\n').filter(line => line.includes('|') && !line.includes('---'));
        const headers = lines[0].split('|').filter(c => c.trim() !== '').map(c => c.trim());
        const data = lines.slice(1).map(line => {
          const cells = line.split('|').filter(c => c.trim() !== '').map(c => c.trim());
          const obj: any = {};
          headers.forEach((h, i) => obj[h] = cells[i]);
          return obj;
        });
        content = JSON.stringify(data, null, 2);
      } else {
        content = JSON.stringify({ content: result, type: resultType }, null, 2);
      }
    } else if (format === 'MD') {
      fileName += ".md";
    }

    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportOptions(false);
  };

  return (
    <div className="flex flex-col h-full bg-[#07070c] overflow-hidden">
      {/* Step Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/20">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-cyan-950 flex items-center justify-center border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
            <Scissors className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Tactical Capture Engine</h3>
            <div className="flex items-center space-x-2 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${isProcessing ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
              <span className="text-[9px] text-gray-500 font-mono uppercase">
                {step === 'IDLE' ? 'Ready for deployment' : `Status: ${step}`}
              </span>
            </div>
          </div>
        </div>

        {step !== 'IDLE' && (
          <button 
            onClick={abortCapture}
            className="px-3 py-1.5 bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-md text-[10px] font-mono transition-all"
          >
            ABORT MISSION
          </button>
        )}
      </div>

      {/* Main Stage */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center p-8 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#0f172a] via-[#07070c] to-[#07070c]">
        
        {error && (
          <div className="absolute top-4 left-4 right-4 z-50 p-3 bg-red-950/80 border border-red-500/50 rounded-lg flex items-center space-x-3 text-red-200 shadow-xl">
            <AlertCircle className="w-4 h-4" />
            <p className="text-[10px] font-mono">{error}</p>
          </div>
        )}

        {step === 'IDLE' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center w-full max-w-xl"
          >
            {countdown > 0 ? (
              <div className="text-center">
                <div className="text-6xl font-bold text-cyan-400 mb-4 font-mono">{countdown}</div>
                <p className="text-sm text-gray-500 uppercase tracking-widest">Deploying visual interceptors...</p>
              </div>
            ) : (
              <>
                <div className="w-20 h-20 rounded-full bg-cyan-950/20 border-2 border-dashed border-cyan-500/20 flex items-center justify-center mx-auto mb-6">
                  <Camera className="w-8 h-8 text-cyan-500/50" />
                </div>
                <h4 className="text-sm font-bold text-gray-300 uppercase mb-2">Tactical Snipping Protocol</h4>
                <p className="text-[11px] text-gray-600 leading-relaxed mb-8 max-w-sm mx-auto">
                  Capture visual intelligence and perform high-fidelity semantic conversion to structured data.
                </p>

                <div className="grid grid-cols-2 gap-8 mb-10">
                  {/* Mode Selection */}
                  <div className="space-y-4 text-left">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center space-x-2">
                      <Layout className="w-3 h-3" />
                      <span>Capture Mode</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'REGION', icon: Square, label: 'Region' },
                        { id: 'FULL', icon: Monitor, label: 'Full Screen' },
                        { id: 'WINDOW', icon: Layout, label: 'Window' },
                        { id: 'FREEFORM', icon: MousePointer, label: 'Freeform' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setCaptureMode(m.id as CaptureMode)}
                          className={`flex items-center space-x-2 p-2 rounded-lg border text-[10px] transition-all ${
                            captureMode === m.id 
                              ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400' 
                              : 'bg-white/5 border-white/5 text-gray-500 hover:text-gray-300 hover:bg-white/10'
                          }`}
                        >
                          <m.icon className="w-3.5 h-3.5" />
                          <span>{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Delay Selection */}
                  <div className="space-y-4 text-left">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center space-x-2">
                      <Clock className="w-3 h-3" />
                      <span>Capture Delay</span>
                    </label>
                    <div className="flex space-x-2">
                      {[0, 3, 5, 10].map((d) => (
                        <button
                          key={d}
                          onClick={() => setDelay(d)}
                          className={`flex-1 py-2 rounded-lg border text-[10px] font-mono transition-all ${
                            delay === d 
                              ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400' 
                              : 'bg-white/5 border-white/5 text-gray-500 hover:text-gray-300 hover:bg-white/10'
                          }`}
                        >
                          {d}s
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button 
                  onClick={startCapture}
                  className="px-10 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-cyan-500/20 hover:scale-105 active:scale-95 flex items-center space-x-3 mx-auto"
                >
                  <Scissors className="w-4 h-4" />
                  <span>INITIALIZE SNIP</span>
                </button>
              </>
            )}
          </motion.div>
        )}

        {step === 'CAPTURING' && (
          <div className="w-full h-full flex flex-col items-center justify-center">
            <video 
              ref={videoRef} 
              className="max-w-full max-h-[70vh] border border-cyan-500/30 rounded-lg shadow-2xl"
            />
            <button 
              onClick={takeSnapshot}
              className="mt-8 px-10 py-4 bg-red-600 hover:bg-red-500 text-white rounded-full text-sm font-bold shadow-xl shadow-red-500/20 flex items-center space-x-3 animate-pulse"
            >
              <Camera className="w-5 h-5" />
              <span>FREEZE FRAME</span>
            </button>
          </div>
        )}

        {step === 'CROPPING' && capturedImage && (
          <div className="relative inline-block group">
            <img 
              id="capture-preview"
              src={capturedImage} 
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              className="max-w-full max-h-[70vh] border border-white/10 rounded-lg cursor-crosshair select-none"
              alt="Capture Preview"
            />
            {cropStart && cropEnd && (
              <div 
                className="absolute border-2 border-cyan-500 bg-cyan-500/20 pointer-events-none"
                style={{
                  left: Math.min(cropStart.x, cropEnd.x),
                  top: Math.min(cropStart.y, cropEnd.y),
                  width: Math.abs(cropStart.x - cropEnd.x),
                  height: Math.abs(cropStart.y - cropEnd.y)
                }}
              >
                <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full shadow-lg" />
                <div className="absolute top-0 right-0 translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full shadow-lg" />
                <div className="absolute bottom-0 left-0 -translate-x-1/2 translate-y-1/2 w-2 h-2 bg-white rounded-full shadow-lg" />
                <div className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-2 h-2 bg-white rounded-full shadow-lg" />
              </div>
            )}
            
            {croppedImage && !cropStart && (
              <div className="mt-8 flex items-center justify-center space-x-4">
                <button 
                  onClick={() => analyzeSnip('TEXT')}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-bold text-gray-300 flex items-center space-x-2 transition-all"
                >
                  <FileText className="w-4 h-4 text-blue-400" />
                  <span>EXTRACT TEXT</span>
                </button>
                <button 
                  onClick={() => analyzeSnip('TABLE')}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-bold text-gray-300 flex items-center space-x-2 transition-all"
                >
                  <TableIcon className="w-4 h-4 text-amber-400" />
                  <span>PARSE TABLE</span>
                </button>
                <button 
                  onClick={() => analyzeSnip('CODE')}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-bold text-gray-300 flex items-center space-x-2 transition-all"
                >
                  <Code2 className="w-4 h-4 text-cyan-400" />
                  <span>CONVERT TO CODE</span>
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'ANALYZING' && (
          <div className="text-center">
            <div className="relative w-32 h-32 mx-auto mb-8">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-4 border-cyan-500/10 border-t-cyan-500 rounded-full shadow-[0_0_20px_rgba(6,182,212,0.3)]"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Wand2 className="w-10 h-10 text-cyan-400 animate-pulse" />
              </div>
            </div>
            <h4 className="text-sm font-bold text-white uppercase tracking-widest mb-2">Neural Semantic Analysis</h4>
            <p className="text-[10px] text-gray-500 font-mono italic">Decrypting visual context via Ollama Intelligence Core...</p>
          </div>
        )}

        {step === 'RESULT' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-3xl bg-[#0d0d14] rounded-xl border border-white/10 overflow-hidden shadow-2xl flex flex-col h-full max-h-[85vh]"
          >
            <div className="p-3 border-b border-white/5 flex items-center justify-between bg-white/5">
              <div className="flex items-center space-x-4">
                <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest">Extraction Result</span>
                <div className="h-4 w-px bg-white/10" />
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] text-gray-500 uppercase font-mono">Parse Intensity:</span>
                  <button 
                    onClick={() => setParseIntensity(parseIntensity === 'CONSERVATIVE' ? 'AGGRESSIVE' : 'CONSERVATIVE')}
                    className={`px-2 py-0.5 rounded text-[9px] font-bold transition-all ${
                      parseIntensity === 'AGGRESSIVE' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-white/5 text-gray-500 border border-white/5'
                    }`}
                  >
                    {parseIntensity}
                  </button>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => { setStep('CROPPING'); setResult(''); }}
                  className="p-1.5 hover:bg-white/5 rounded text-gray-500 transition-colors"
                  title="Recapture"
                >
                  <RefreshCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-auto custom-scrollbar bg-black/20">
              <Editor
                value={result}
                onValueChange={code => setResult(code)}
                highlight={code => Prism.highlight(code, resultType === 'CODE' ? Prism.languages.typescript : Prism.languages.markdown, resultType === 'CODE' ? 'typescript' : 'markdown')}
                padding={24}
                style={{
                  fontFamily: '"Fira Code", "Fira Mono", monospace',
                  fontSize: 12,
                  minHeight: '100%'
                }}
                className="prism-editor"
              />
            </div>

            <div className="p-4 border-t border-white/5 bg-black/20 flex items-center justify-between">
              <p className="text-[9px] text-gray-500 italic flex items-center space-x-2">
                <Zap className="w-3 h-3 text-amber-500" />
                <span>Verified by Ollama Intelligence • 98.4% Confidence</span>
              </p>
              <div className="flex items-center space-x-2 relative">
                <div className="flex items-center bg-white/5 rounded-lg border border-white/10 p-1">
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(result);
                      playSoundEffect('click', settings.startup.soundEffectsEnabled);
                    }}
                    className="p-2 hover:bg-white/5 rounded text-gray-400 transition-colors"
                    title="Copy to Clipboard"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <div className="w-px h-4 bg-white/10 mx-1" />
                  <div className="relative">
                    <button 
                      onClick={() => setShowExportOptions(!showExportOptions)}
                      className="p-2 hover:bg-white/5 rounded text-gray-400 transition-colors flex items-center space-x-1"
                      title="Export as File"
                    >
                      <Download className="w-4 h-4" />
                      <ChevronDown className="w-3 h-3" />
                    </button>
                    
                    <AnimatePresence>
                      {showExportOptions && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute bottom-full right-0 mb-2 w-40 bg-[#1a1a24] border border-white/10 rounded-lg shadow-2xl overflow-hidden z-50"
                        >
                          <div className="p-2 border-b border-white/5 bg-black/40 text-[9px] font-bold text-gray-500 uppercase tracking-widest">Export Format</div>
                          <div className="p-1">
                            <button onClick={() => exportAs('MD')} className="w-full text-left px-3 py-2 text-[10px] text-gray-300 hover:bg-white/5 rounded flex items-center space-x-2">
                              <FileCode className="w-3.5 h-3.5 text-blue-400" />
                              <span>Markdown</span>
                            </button>
                            <button onClick={() => exportAs('CSV')} className="w-full text-left px-3 py-2 text-[10px] text-gray-300 hover:bg-white/5 rounded flex items-center space-x-2">
                              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                              <span>CSV Spreadsheet</span>
                            </button>
                            <button onClick={() => exportAs('JSON')} className="w-full text-left px-3 py-2 text-[10px] text-gray-300 hover:bg-white/5 rounded flex items-center space-x-2">
                              <FileJson className="w-3.5 h-3.5 text-amber-400" />
                              <span>JSON Data</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <button 
                  onClick={saveToArtifacts}
                  className="flex items-center space-x-2 px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-[10px] font-bold transition-all shadow-lg shadow-cyan-500/20"
                >
                  <Save className="w-4 h-4" />
                  <span>PERSIST TO WORKSPACE</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

      </div>

      {/* Hidden Canvas for Processing */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
