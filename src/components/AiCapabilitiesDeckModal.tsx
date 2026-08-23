import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Sparkles,
  Search,
  MapPin,
  Image as ImageIcon,
  Video,
  Mic,
  MicOff,
  MessageSquare,
  Radio,
  Sliders,
  Send,
  Download,
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Trash2,
  Upload,
  Play,
  Pause,
  AlertCircle,
  FileText,
  Compass,
  Layers,
  Wand2,
  Cpu,
  Info
} from 'lucide-react';
import { JarvisSettings } from '../types';
import { playSoundEffect } from '../utils/soundEffects';
import { artifactManager } from '../utils/artifactManager';
import ReactMarkdown from 'react-markdown';

export type AiDeckTab =
  | 'CHAT'
  | 'LIVE_VOICE'
  | 'SEARCH_GROUNDING'
  | 'MAPS_GROUNDING'
  | 'IMAGE_STUDIO'
  | 'VEO_VIDEO'
  | 'TRANSCRIBE';

interface AiCapabilitiesDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: JarvisSettings;
  initialTab?: AiDeckTab;
  onExecuteCommand?: (cmd: string) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  modelUsed?: string;
}

const SYSTEM_ROLES = [
  {
    id: 'JARVIS_CORE',
    name: 'J.A.R.V.I.S. Core',
    instruction: 'You are J.A.R.V.I.S. (Just A Rather Very Intelligent System), the ultra-advanced AI operating system created by Tony Stark. Respond with elegance, concise wit, and high-level engineering precision.'
  },
  {
    id: 'ARCHITECT',
    name: 'Software & Systems Architect',
    instruction: 'You are a Principal Software Architect. Analyze designs, recommend enterprise patterns, diagnose code architectures, and provide high-scalability engineering advice.'
  },
  {
    id: 'DEEP_REASONER',
    name: 'Deep Scientific Reasoner',
    instruction: 'You are an advanced mathematical and scientific reasoning engine. Think step-by-step, verify constraints, and offer rigorous analytical breakdowns.'
  },
  {
    id: 'CYBER_DEFENSE',
    name: 'Cybersecurity & Governance Officer',
    instruction: 'You are an Enterprise Security Officer. Audit zero-trust workflows, check for vulnerability vectors, assess permission hierarchies, and enforce least-privilege policies.'
  }
];

export const AiCapabilitiesDeckModal: React.FC<AiCapabilitiesDeckModalProps> = ({
  isOpen,
  onClose,
  settings,
  initialTab = 'CHAT',
  onExecuteCommand
}) => {
  const [activeTab, setActiveTab] = useState<AiDeckTab>(initialTab);
  const [isMaximized, setIsMaximized] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // -------------------------------------------------------------
  // TAB 1: OMNI CHAT STATE
  // -------------------------------------------------------------
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_0',
      role: 'assistant',
      content: 'Greetings, sir. I am fully synchronized and ready for multi-turn cognitive reasoning. How may I assist your engineering workflow today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      modelUsed: 'gemini-3.5-flash'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [selectedChatModel, setSelectedChatModel] = useState<string>('gemini-3.5-flash');
  const [selectedRole, setSelectedRole] = useState<string>('JARVIS_CORE');
  const [customInstruction, setCustomInstruction] = useState<string>('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatTemperature, setChatTemperature] = useState<number>(0.7);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  const handleSendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      role: 'user',
      content: chatInput.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setChatLoading(true);
    playSoundEffect('click', settings.startup.soundEffectsEnabled);

    try {
      const activeRoleObj = SYSTEM_ROLES.find(r => r.id === selectedRole);
      const systemInstruction = customInstruction.trim() || activeRoleObj?.instruction;

      const historyPayload = [...chatMessages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyPayload,
          model: selectedChatModel,
          systemInstruction,
          temperature: chatTemperature
        })
      });

      const data = await res.json();
      const botMsg: ChatMessage = {
        id: `bot_${Date.now()}`,
        role: 'assistant',
        content: data.reply || data.error || 'Cognitive reasoning complete.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data.modelUsed || selectedChatModel
      };

      setChatMessages(prev => [...prev, botMsg]);
      playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
    } catch (err: any) {
      setChatMessages(prev => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'assistant',
          content: `Reasoning communication error: ${err.message}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          modelUsed: selectedChatModel
        }
      ]);
      playSoundEffect('deny', settings.startup.soundEffectsEnabled);
    } finally {
      setChatLoading(false);
    }
  };

  // -------------------------------------------------------------
  // TAB 2: LIVE VOICE CONVERSATION (WebSocket Live API)
  // -------------------------------------------------------------
  const [liveStatus, setLiveStatus] = useState<'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'STREAMING'>('DISCONNECTED');
  const [selectedVoice, setSelectedVoice] = useState<string>('Puck');
  const [liveTranscript, setLiveTranscript] = useState<{ sender: string; text: string; time: string }[]>([]);
  const [isMicStreaming, setIsMicStreaming] = useState(false);
  const [liveAudioVolume, setLiveAudioVolume] = useState<number>(0);
  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  const startLiveSession = () => {
    if (wsRef.current) return;
    setLiveStatus('CONNECTING');
    playSoundEffect('state_change', settings.startup.soundEffectsEnabled);

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/live`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      ws.send(JSON.stringify({
        type: 'start_session',
        voiceName: selectedVoice,
        systemInstruction: 'You are J.A.R.V.I.S., the ultra-fast real-time speech assistant. Respond with brief, intelligent spoken dialogue.'
      }));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'status' && msg.status === 'connected') {
          setLiveStatus('CONNECTED');
          setLiveTranscript(prev => [...prev, { sender: 'SYSTEM', text: '⚡ Live Voice stream connected to Gemini 3.1 Flash Live.', time: new Date().toLocaleTimeString() }]);
        } else if (msg.type === 'status' && msg.status === 'ready_simulated') {
          setLiveStatus('CONNECTED');
          setLiveTranscript(prev => [...prev, { sender: 'SYSTEM', text: 'ℹ️ Offline Simulation mode ready. Attach GEMINI_API_KEY for live bi-directional voice.', time: new Date().toLocaleTimeString() }]);
        } else if (msg.type === 'live_response' && msg.payload) {
          // Process text or audio from model
          const parts = msg.payload.serverContent?.modelTurn?.parts || [];
          for (const part of parts) {
            if (part.text) {
              setLiveTranscript(prev => [...prev, { sender: 'JARVIS', text: part.text, time: new Date().toLocaleTimeString() }]);
            }
          }
        }
      } catch (e) {}
    };

    ws.onclose = () => {
      setLiveStatus('DISCONNECTED');
      setIsMicStreaming(false);
      stopMicCapture();
      wsRef.current = null;
    };

    ws.onerror = () => {
      setLiveStatus('DISCONNECTED');
      wsRef.current = null;
    };

    wsRef.current = ws;
  };

  const stopLiveSession = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    stopMicCapture();
    setLiveStatus('DISCONNECTED');
    setIsMicStreaming(false);
  };

  const startMicCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        let sum = 0;
        for (let i = 0; i < inputData.length; i++) {
          sum += Math.abs(inputData[i]);
        }
        const volume = Math.min(100, Math.round((sum / inputData.length) * 500));
        setLiveAudioVolume(volume);

        // Convert float32 to int16 PCM
        const pcm16 = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]));
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }

        // Convert to base64
        const uint8 = new Uint8Array(pcm16.buffer);
        let binary = '';
        const len = uint8.byteLength;
        for (let i = 0; i < len; i++) {
          binary += String.fromCharCode(uint8[i]);
        }
        const base64Data = btoa(binary);

        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({
            type: 'audio_chunk',
            data: base64Data,
            mimeType: 'audio/pcm;rate=16000'
          }));
        }
      };

      source.connect(processor);
      processor.connect(audioCtx.destination);
      setIsMicStreaming(true);
      setLiveStatus('STREAMING');
    } catch (err: any) {
      console.error('Mic capture error:', err);
      setLiveTranscript(prev => [...prev, { sender: 'ERROR', text: `Microphone access denied: ${err.message}`, time: new Date().toLocaleTimeString() }]);
    }
  };

  const stopMicCapture = () => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
    }
    setIsMicStreaming(false);
    setLiveAudioVolume(0);
    if (liveStatus === 'STREAMING') setLiveStatus('CONNECTED');
  };

  // -------------------------------------------------------------
  // TAB 3: GOOGLE SEARCH GROUNDING STATE
  // -------------------------------------------------------------
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResult, setSearchResult] = useState<{ text: string; citations: { title: string; uri: string }[]; isSimulated?: boolean } | null>(null);

  const handleRunSearch = async (queryToRun?: string) => {
    const q = queryToRun || searchQuery;
    if (!q.trim() || searchLoading) return;
    setSearchLoading(true);
    playSoundEffect('click', settings.startup.soundEffectsEnabled);

    try {
      const res = await fetch('/api/gemini/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q.trim() })
      });
      const data = await res.json();
      setSearchResult(data);
      playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
    } catch (err: any) {
      setSearchResult({
        text: `Search Grounding retrieval error: ${err.message}`,
        citations: []
      });
      playSoundEffect('deny', settings.startup.soundEffectsEnabled);
    } finally {
      setSearchLoading(false);
    }
  };

  // -------------------------------------------------------------
  // TAB 4: GOOGLE MAPS GROUNDING STATE
  // -------------------------------------------------------------
  const [mapsQuery, setMapsQuery] = useState('');
  const [mapsLoading, setMapsLoading] = useState(false);
  const [mapsResult, setMapsResult] = useState<{ text: string; places: { title: string; uri: string; snippet?: string }[]; isSimulated?: boolean } | null>(null);
  const [includeLocation, setIncludeLocation] = useState(true);

  const handleRunMaps = async (queryToRun?: string) => {
    const q = queryToRun || mapsQuery;
    if (!q.trim() || mapsLoading) return;
    setMapsLoading(true);
    playSoundEffect('click', settings.startup.soundEffectsEnabled);

    let coords: { latitude?: number; longitude?: number } = {};
    if (includeLocation && navigator.geolocation) {
      try {
        const pos: any = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000 });
        });
        coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      } catch (e) {}
    }

    try {
      const res = await fetch('/api/gemini/maps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q.trim(),
          ...coords
        })
      });
      const data = await res.json();
      setMapsResult(data);
      playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
    } catch (err: any) {
      setMapsResult({
        text: `Maps Grounding error: ${err.message}`,
        places: []
      });
      playSoundEffect('deny', settings.startup.soundEffectsEnabled);
    } finally {
      setMapsLoading(false);
    }
  };

  // -------------------------------------------------------------
  // TAB 5: VISION STUDIO (IMAGE GEN & EDIT)
  // -------------------------------------------------------------
  const [imageMode, setImageMode] = useState<'GENERATE' | 'EDIT'>('GENERATE');
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageAspectRatio, setImageAspectRatio] = useState<'1:1' | '16:9' | '9:16' | '4:3' | '3:4'>('1:1');
  const [imageSize, setImageSize] = useState<'1K' | '512px' | '2K'>('1K');
  const [imageLoading, setImageLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [imageDescription, setImageDescription] = useState<string>('');
  const [uploadBase64, setUploadBase64] = useState<string | null>(null);

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim() || imageLoading) return;
    setImageLoading(true);
    playSoundEffect('click', settings.startup.soundEffectsEnabled);

    try {
      if (imageMode === 'GENERATE') {
        const res = await fetch('/api/gemini/image-gen', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: imagePrompt.trim(),
            aspectRatio: imageAspectRatio,
            imageSize
          })
        });
        const data = await res.json();
        if (data.imageUrl) {
          setGeneratedImage(data.imageUrl);
          setImageDescription(data.text || 'Synthesized high-fidelity image output.');
          playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
        } else {
          alert(`Image Generation: ${data.error || 'Failed to generate image'}`);
        }
      } else {
        if (!uploadBase64) {
          alert('Please upload an image to edit.');
          setImageLoading(false);
          return;
        }
        const res = await fetch('/api/gemini/image-edit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: imagePrompt.trim(),
            base64Image: uploadBase64,
            mimeType: 'image/png'
          })
        });
        const data = await res.json();
        if (data.imageUrl) {
          setGeneratedImage(data.imageUrl);
          setImageDescription(data.text || 'Edited synthetic image render.');
          playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
        } else {
          alert(`Image Edit: ${data.error || 'Failed to edit image'}`);
        }
      }
    } catch (err: any) {
      alert(`Image Studio Error: ${err.message}`);
      playSoundEffect('deny', settings.startup.soundEffectsEnabled);
    } finally {
      setImageLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadBase64(reader.result as string);
        setGeneratedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // -------------------------------------------------------------
  // TAB 6: VEO 3 VIDEO GENERATION
  // -------------------------------------------------------------
  const [videoPrompt, setVideoPrompt] = useState('');
  const [videoAspectRatio, setVideoAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [videoResolution, setVideoResolution] = useState<'720p' | '1080p'>('720p');
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoOpName, setVideoOpName] = useState<string | null>(null);
  const [videoProgressText, setVideoProgressText] = useState<string>('');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const pollTimerRef = useRef<any>(null);

  const handleGenerateVideo = async () => {
    if (!videoPrompt.trim() || videoLoading) return;
    setVideoLoading(true);
    setGeneratedVideoUrl(null);
    setVideoProgressText('Initializing Veo 3 video generation operation...');
    playSoundEffect('click', settings.startup.soundEffectsEnabled);

    try {
      const res = await fetch('/api/gemini/video-gen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: videoPrompt.trim(),
          aspectRatio: videoAspectRatio,
          resolution: videoResolution
        })
      });
      const data = await res.json();
      if (data.operationName) {
        setVideoOpName(data.operationName);
        setVideoProgressText('Synthesizing frames with Veo 3 (processing)...');
        startVideoStatusPolling(data.operationName);
      } else {
        alert(`Veo Video Generation Error: ${data.error || 'Unknown error'}`);
        setVideoLoading(false);
      }
    } catch (err: any) {
      alert(`Veo Video Generation Error: ${err.message}`);
      setVideoLoading(false);
      playSoundEffect('deny', settings.startup.soundEffectsEnabled);
    }
  };

  const startVideoStatusPolling = (opName: string) => {
    if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    let attempts = 0;

    pollTimerRef.current = setInterval(async () => {
      attempts++;
      setVideoProgressText(`Synthesizing motion tensors... (${attempts * 4}s elapsed)`);

      try {
        const res = await fetch('/api/gemini/video-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ operationName: opName })
        });
        const statusData = await res.json();

        if (statusData.done) {
          clearInterval(pollTimerRef.current);
          setVideoProgressText('Rendering complete! Fetching MP4 video stream...');

          const dlRes = await fetch('/api/gemini/video-download', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ operationName: opName })
          });

          if (dlRes.ok) {
            const blob = await dlRes.blob();
            const blobUrl = URL.createObjectURL(blob);
            setGeneratedVideoUrl(blobUrl);
            setVideoProgressText('Video synthesized successfully.');
            playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
          } else {
            setVideoProgressText('Failed to download final synthesized video.');
          }
          setVideoLoading(false);
        } else if (statusData.error) {
          clearInterval(pollTimerRef.current);
          setVideoProgressText(`Veo rendering error: ${statusData.error.message || 'Processing failed'}`);
          setVideoLoading(false);
        }
      } catch (e) {
        // Continue polling
      }
    }, 4000);
  };

  // -------------------------------------------------------------
  // TAB 7: AUDIO SPEECH-TO-TEXT TRANSCRIBER
  // -------------------------------------------------------------
  const [isTranscribeRecording, setIsTranscribeRecording] = useState(false);
  const [transcribeLoading, setTranscribeLoading] = useState(false);
  const [transcribedText, setTranscribedText] = useState<string>('');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const transcribeTimerRef = useRef<any>(null);

  const startTranscribeRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          await sendAudioForTranscription(base64Audio);
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsTranscribeRecording(true);
      setRecordingSeconds(0);
      playSoundEffect('click', settings.startup.soundEffectsEnabled);

      transcribeTimerRef.current = setInterval(() => {
        setRecordingSeconds(s => s + 1);
      }, 1000);
    } catch (err: any) {
      alert(`Microphone permission error: ${err.message}`);
    }
  };

  const stopTranscribeRecording = () => {
    if (mediaRecorderRef.current && isTranscribeRecording) {
      mediaRecorderRef.current.stop();
      setIsTranscribeRecording(false);
      if (transcribeTimerRef.current) clearInterval(transcribeTimerRef.current);
    }
  };

  const sendAudioForTranscription = async (base64Audio: string) => {
    setTranscribeLoading(true);
    try {
      const res = await fetch('/api/gemini/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: base64Audio,
          mimeType: 'audio/webm'
        })
      });
      const data = await res.json();
      setTranscribedText(data.transcript || 'No speech recognized.');
      playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
    } catch (err: any) {
      setTranscribedText(`Transcription failure: ${err.message}`);
      playSoundEffect('deny', settings.startup.soundEffectsEnabled);
    } finally {
      setTranscribeLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    playSoundEffect('click', settings.startup.soundEffectsEnabled);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-3 md:p-8 bg-black/80 backdrop-blur-md"
      >
        <motion.div
          initial={{ scale: 0.95, y: 15 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 15 }}
          className={`bg-[#08080e] border border-cyan-500/40 rounded-xl overflow-hidden shadow-2xl flex flex-col transition-all duration-300 ${
            isMaximized ? 'w-full h-full rounded-none' : 'w-full max-w-6xl h-[88vh]'
          }`}
        >
          {/* Top Command Studio Header */}
          <div className="bg-[#0f0f18] border-b border-cyan-500/20 p-3.5 px-5 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center shadow-[0_0_12px_rgba(6,182,212,0.3)]">
                <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-sm font-bold text-white font-mono tracking-wider">J.A.R.V.I.S. AI CAPABILITIES DECK</h2>
                  <span className="text-[9px] px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-mono font-bold">
                    GEMINI 3.5 &amp; 3.1 SUITE
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 font-mono">SERVER-SIDE INTEGRATED MULTI-MODAL REASONING CORE</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsMaximized(!isMaximized)}
                className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
                title={isMaximized ? 'Restore Normal Size' : 'Maximize Deck'}
              >
                {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-red-500/20 hover:text-red-400 rounded-lg text-gray-400 transition-colors"
                title="Close Deck (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Navigation Tab Bar */}
          <div className="bg-[#07070c] border-b border-white/10 px-4 py-2 flex items-center space-x-1.5 overflow-x-auto custom-scrollbar">
            <button
              onClick={() => { setActiveTab('CHAT'); playSoundEffect('click', settings.startup.soundEffectsEnabled); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center space-x-2 transition-all whitespace-nowrap ${
                activeTab === 'CHAT' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
              <span>Omni Chat</span>
            </button>

            <button
              onClick={() => { setActiveTab('LIVE_VOICE'); playSoundEffect('click', settings.startup.soundEffectsEnabled); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center space-x-2 transition-all whitespace-nowrap ${
                activeTab === 'LIVE_VOICE' ? 'bg-purple-950 text-purple-300 border border-purple-500/50 shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Radio className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
              <span>Live Voice</span>
            </button>

            <button
              onClick={() => { setActiveTab('SEARCH_GROUNDING'); playSoundEffect('click', settings.startup.soundEffectsEnabled); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center space-x-2 transition-all whitespace-nowrap ${
                activeTab === 'SEARCH_GROUNDING' ? 'bg-blue-950 text-blue-300 border border-blue-500/50 shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-blue-400" />
              <span>Search Grounding</span>
            </button>

            <button
              onClick={() => { setActiveTab('MAPS_GROUNDING'); playSoundEffect('click', settings.startup.soundEffectsEnabled); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center space-x-2 transition-all whitespace-nowrap ${
                activeTab === 'MAPS_GROUNDING' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50 shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>Maps Grounding</span>
            </button>

            <button
              onClick={() => { setActiveTab('IMAGE_STUDIO'); playSoundEffect('click', settings.startup.soundEffectsEnabled); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center space-x-2 transition-all whitespace-nowrap ${
                activeTab === 'IMAGE_STUDIO' ? 'bg-amber-950 text-amber-300 border border-amber-500/50 shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>Vision Studio</span>
            </button>

            <button
              onClick={() => { setActiveTab('VEO_VIDEO'); playSoundEffect('click', settings.startup.soundEffectsEnabled); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center space-x-2 transition-all whitespace-nowrap ${
                activeTab === 'VEO_VIDEO' ? 'bg-rose-950 text-rose-300 border border-rose-500/50 shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Video className="w-3.5 h-3.5 text-rose-400" />
              <span>Veo 3 Video</span>
            </button>

            <button
              onClick={() => { setActiveTab('TRANSCRIBE'); playSoundEffect('click', settings.startup.soundEffectsEnabled); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center space-x-2 transition-all whitespace-nowrap ${
                activeTab === 'TRANSCRIBE' ? 'bg-teal-950 text-teal-300 border border-teal-500/50 shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Mic className="w-3.5 h-3.5 text-teal-400" />
              <span>Transcriber</span>
            </button>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-hidden flex flex-col bg-[#05050a]">
            {/* ----------------- TAB 1: OMNI CHAT ----------------- */}
            {activeTab === 'CHAT' && (
              <div className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Chat Control Bar */}
                <div className="p-3 border-b border-white/10 bg-[#0c0c14] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-1.5">
                      <span className="text-gray-400">Model:</span>
                      <select
                        value={selectedChatModel}
                        onChange={(e) => setSelectedChatModel(e.target.value)}
                        className="bg-black/60 border border-cyan-500/30 rounded px-2.5 py-1 text-cyan-300 focus:outline-none"
                      >
                        <option value="gemini-3.5-flash">Gemini 3.5 Flash (General Tasks)</option>
                        <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Complex Reasoning)</option>
                        <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite (Ultra-Fast)</option>
                      </select>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <span className="text-gray-400">Role:</span>
                      <select
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="bg-black/60 border border-white/10 rounded px-2.5 py-1 text-gray-300 focus:outline-none"
                      >
                        {SYSTEM_ROLES.map(r => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setChatMessages([])}
                      className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-gray-400 hover:text-red-300 text-[11px] flex items-center space-x-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Clear Thread</span>
                    </button>
                  </div>
                </div>

                {/* Messages Thread */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center space-x-2 mb-1 text-[10px] font-mono text-gray-500">
                        <span className="font-bold text-gray-400">{msg.role === 'user' ? 'COMMANDER' : 'J.A.R.V.I.S.'}</span>
                        <span>•</span>
                        <span>{msg.timestamp}</span>
                        {msg.modelUsed && (
                          <span className="px-1.5 py-0.2 bg-cyan-950/60 border border-cyan-500/20 text-cyan-400 rounded text-[9px]">
                            {msg.modelUsed}
                          </span>
                        )}
                      </div>
                      <div
                        className={`p-3.5 rounded-xl max-w-3xl text-sm leading-relaxed border ${
                          msg.role === 'user'
                            ? 'bg-cyan-950/40 border-cyan-500/30 text-white rounded-br-none'
                            : 'bg-[#0e0e18] border-white/10 text-gray-200 rounded-bl-none shadow-md'
                        }`}
                      >
                        <div className="prose prose-invert prose-sm max-w-none">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      </div>
                      <button
                        onClick={() => copyToClipboard(msg.content, msg.id)}
                        className="mt-1 text-[10px] text-gray-500 hover:text-cyan-400 flex items-center space-x-1"
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  ))}

                  {chatLoading && (
                    <div className="flex items-center space-x-2 p-3 bg-cyan-950/20 border border-cyan-500/20 rounded-lg max-w-xs text-xs font-mono text-cyan-400 animate-pulse">
                      <Sparkles className="w-4 h-4 animate-spin" />
                      <span>Synthesizing cognitive response...</span>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Chat Input Bar */}
                <div className="p-3 border-t border-white/10 bg-[#0a0a12]">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendChat();
                    }}
                    className="flex items-center space-x-2"
                  >
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder={`Query ${selectedChatModel}... (e.g., 'Analyze our microkernel IPC bus')`}
                      className="flex-1 bg-black/60 border border-cyan-500/30 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400 font-mono"
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim() || chatLoading}
                      className="px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-mono font-bold text-xs flex items-center space-x-1.5 transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>TRANSMIT</span>
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* ----------------- TAB 2: LIVE VOICE ----------------- */}
            {activeTab === 'LIVE_VOICE' && (
              <div className="flex-1 flex flex-col p-6 items-center justify-between">
                <div className="w-full max-w-2xl bg-[#0e0e18] border border-purple-500/30 rounded-xl p-5 shadow-lg">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                    <div className="flex items-center space-x-2">
                      <Radio className="w-4 h-4 text-purple-400 animate-pulse" />
                      <span className="font-mono text-xs font-bold text-purple-300">GEMINI 3.1 FLASH LIVE (LOW-LATENCY DUPLEX)</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs font-mono">
                      <span className="text-gray-400">Voice:</span>
                      <select
                        value={selectedVoice}
                        onChange={(e) => setSelectedVoice(e.target.value)}
                        className="bg-black/60 border border-purple-500/30 rounded px-2 py-0.5 text-purple-300"
                        disabled={liveStatus !== 'DISCONNECTED'}
                      >
                        <option value="Puck">Puck (British / Energetic)</option>
                        <option value="Charon">Charon (Deep / Authoritative)</option>
                        <option value="Kore">Kore (Smooth / Professional)</option>
                        <option value="Fenrir">Fenrir (Crisp / High-Contrast)</option>
                        <option value="Aoede">Aoede (Calm / Articulate)</option>
                      </select>
                    </div>
                  </div>

                  {/* Pulsing Visualizer Core */}
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="relative flex items-center justify-center">
                      <div
                        className={`w-32 h-32 rounded-full border-2 border-purple-500/50 flex items-center justify-center transition-all duration-150 ${
                          liveStatus === 'STREAMING' ? 'bg-purple-950/60 shadow-[0_0_35px_rgba(168,85,247,0.5)]' : 'bg-black/40'
                        }`}
                        style={{
                          transform: `scale(${1 + (liveAudioVolume / 200)})`
                        }}
                      >
                        <Radio className={`w-10 h-10 ${liveStatus === 'STREAMING' ? 'text-purple-300 animate-pulse' : 'text-gray-600'}`} />
                      </div>
                    </div>
                    <div className="mt-4 text-center">
                      <p className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400">
                        STATUS: {liveStatus}
                      </p>
                      <p className="text-[11px] text-gray-500 font-mono mt-1">
                        {liveStatus === 'STREAMING' ? 'Streaming 16kHz PCM audio bidirectionally' : 'Connect and toggle microphone to speak directly to JARVIS'}
                      </p>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex items-center justify-center space-x-3 pt-3 border-t border-white/10">
                    {liveStatus === 'DISCONNECTED' ? (
                      <button
                        onClick={startLiveSession}
                        className="px-6 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-mono font-bold text-xs flex items-center space-x-2 shadow-[0_0_15px_rgba(168,85,247,0.4)]"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>START LIVE STREAM</span>
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={isMicStreaming ? stopMicCapture : startMicCapture}
                          className={`px-5 py-2.5 rounded-lg font-mono font-bold text-xs flex items-center space-x-2 transition-all ${
                            isMicStreaming
                              ? 'bg-red-600 text-white animate-pulse'
                              : 'bg-purple-700 hover:bg-purple-600 text-white'
                          }`}
                        >
                          {isMicStreaming ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                          <span>{isMicStreaming ? 'MUTE MIC' : 'UNMUTE MIC'}</span>
                        </button>
                        <button
                          onClick={stopLiveSession}
                          className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 font-mono text-xs"
                        >
                          DISCONNECT
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Live Transcript Log */}
                <div className="w-full max-w-2xl mt-4 bg-[#0a0a10] border border-white/10 rounded-lg p-3 max-h-48 overflow-y-auto text-xs font-mono custom-scrollbar">
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-2 font-bold">Live Dialogue Log</p>
                  {liveTranscript.length === 0 ? (
                    <p className="text-gray-600 italic">No dialogue frames received yet.</p>
                  ) : (
                    liveTranscript.map((t, idx) => (
                      <div key={idx} className="py-1 border-b border-white/5 flex items-start space-x-2">
                        <span className="text-purple-400 font-bold">[{t.sender}]:</span>
                        <span className="text-gray-300 flex-1">{t.text}</span>
                        <span className="text-[9px] text-gray-600">{t.time}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* ----------------- TAB 3: SEARCH GROUNDING ----------------- */}
            {activeTab === 'SEARCH_GROUNDING' && (
              <div className="flex-1 flex flex-col p-5 overflow-hidden">
                <div className="p-4 bg-[#0e0e18] border border-blue-500/30 rounded-xl mb-4 shadow-md">
                  <div className="flex items-center space-x-2 mb-3">
                    <Search className="w-4 h-4 text-blue-400" />
                    <span className="font-mono text-xs font-bold text-blue-300">GOOGLE SEARCH GROUNDING CONSOLE (GEMINI 3.5 FLASH)</span>
                  </div>
                  <form
                    onSubmit={(e) => { e.preventDefault(); handleRunSearch(); }}
                    className="flex items-center space-x-2"
                  >
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Ask any real-time factual question (e.g., 'What are the top AI model releases this week?')"
                      className="flex-1 bg-black/60 border border-blue-500/40 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none font-mono"
                    />
                    <button
                      type="submit"
                      disabled={!searchQuery.trim() || searchLoading}
                      className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-mono font-bold text-xs flex items-center space-x-1.5 shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>SEARCH LIVE</span>
                    </button>
                  </form>

                  {/* Preset Suggestions */}
                  <div className="flex flex-wrap gap-2 mt-3 text-[11px] font-mono text-gray-400">
                    <span className="text-gray-500 self-center">Presets:</span>
                    <button
                      onClick={() => { setSearchQuery('Latest breakthroughs in quantum computing 2026'); handleRunSearch('Latest breakthroughs in quantum computing 2026'); }}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-blue-300"
                    >
                      Quantum Computing 2026
                    </button>
                    <button
                      onClick={() => { setSearchQuery('Today space flight launches and NASA missions'); handleRunSearch('Today space flight launches and NASA missions'); }}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-blue-300"
                    >
                      Space Missions
                    </button>
                    <button
                      onClick={() => { setSearchQuery('Autonomous AI agents and browser use frameworks state of the art'); handleRunSearch('Autonomous AI agents and browser use frameworks state of the art'); }}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-blue-300"
                    >
                      Autonomous AI Agents
                    </button>
                  </div>
                </div>

                {/* Grounding Results View */}
                <div className="flex-1 bg-[#0a0a12] border border-white/10 rounded-xl p-5 overflow-y-auto custom-scrollbar">
                  {searchLoading ? (
                    <div className="flex flex-col items-center justify-center h-48 space-y-3">
                      <RefreshCw className="w-6 h-6 text-blue-400 animate-spin" />
                      <p className="text-xs font-mono text-blue-300">Grounding query across live Google Search index...</p>
                    </div>
                  ) : searchResult ? (
                    <div className="space-y-4">
                      {searchResult.citations && searchResult.citations.length > 0 && (
                        <div className="p-3 bg-blue-950/20 border border-blue-500/20 rounded-lg">
                          <p className="text-[10px] font-mono uppercase font-bold text-blue-400 mb-2">Verified Grounding Sources ({searchResult.citations.length})</p>
                          <div className="flex flex-wrap gap-2">
                            {searchResult.citations.map((c, i) => (
                              <a
                                key={i}
                                href={c.uri}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center space-x-1 px-2.5 py-1 rounded bg-blue-900/40 hover:bg-blue-800/60 border border-blue-500/30 text-blue-200 text-xs font-mono transition-all"
                              >
                                <span className="truncate max-w-xs">{c.title}</span>
                                <ExternalLink className="w-3 h-3 flex-shrink-0" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="prose prose-invert prose-sm max-w-none text-gray-200 leading-relaxed font-sans">
                        <ReactMarkdown>{searchResult.text}</ReactMarkdown>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-48 text-center text-gray-500 font-mono text-xs">
                      <Search className="w-8 h-8 text-gray-700 mb-2" />
                      <p>Enter a query above to retrieve grounded web data with verified source citations.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ----------------- TAB 4: GOOGLE MAPS GROUNDING ----------------- */}
            {activeTab === 'MAPS_GROUNDING' && (
              <div className="flex-1 flex flex-col p-5 overflow-hidden">
                <div className="p-4 bg-[#0e0e18] border border-emerald-500/30 rounded-xl mb-4 shadow-md">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-emerald-400" />
                      <span className="font-mono text-xs font-bold text-emerald-300">GOOGLE MAPS GEOSPATIAL GROUNDING (GEMINI 3.5 FLASH)</span>
                    </div>
                    <label className="flex items-center space-x-1.5 text-xs font-mono text-gray-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeLocation}
                        onChange={(e) => setIncludeLocation(e.target.checked)}
                        className="rounded bg-black border-emerald-500 text-emerald-500 focus:ring-0"
                      />
                      <span>Pass Device Coordinates</span>
                    </label>
                  </div>
                  <form
                    onSubmit={(e) => { e.preventDefault(); handleRunMaps(); }}
                    className="flex items-center space-x-2"
                  >
                    <input
                      type="text"
                      value={mapsQuery}
                      onChange={(e) => setMapsQuery(e.target.value)}
                      placeholder="Search places or geography (e.g., 'EV charging stations and coffee spots in San Francisco')"
                      className="flex-1 bg-black/60 border border-emerald-500/40 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none font-mono"
                    />
                    <button
                      type="submit"
                      disabled={!mapsQuery.trim() || mapsLoading}
                      className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-mono font-bold text-xs flex items-center space-x-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>QUERY MAPS</span>
                    </button>
                  </form>
                </div>

                {/* Grounding Results View */}
                <div className="flex-1 bg-[#0a0a12] border border-white/10 rounded-xl p-5 overflow-y-auto custom-scrollbar">
                  {mapsLoading ? (
                    <div className="flex flex-col items-center justify-center h-48 space-y-3">
                      <RefreshCw className="w-6 h-6 text-emerald-400 animate-spin" />
                      <p className="text-xs font-mono text-emerald-300">Grounding spatial places across Google Maps API...</p>
                    </div>
                  ) : mapsResult ? (
                    <div className="space-y-4">
                      {mapsResult.places && mapsResult.places.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {mapsResult.places.map((p, i) => (
                            <div key={i} className="p-3 bg-emerald-950/20 border border-emerald-500/30 rounded-lg flex flex-col justify-between">
                              <div>
                                <h4 className="text-xs font-bold text-emerald-300 font-mono mb-1">{p.title}</h4>
                                {p.snippet && <p className="text-[11px] text-gray-300 line-clamp-2">{p.snippet}</p>}
                              </div>
                              <a
                                href={p.uri}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2.5 text-[10px] font-mono text-emerald-400 hover:underline flex items-center space-x-1 self-start"
                              >
                                <span>Open in Google Maps</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="prose prose-invert prose-sm max-w-none text-gray-200 leading-relaxed font-sans">
                        <ReactMarkdown>{mapsResult.text}</ReactMarkdown>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-48 text-center text-gray-500 font-mono text-xs">
                      <MapPin className="w-8 h-8 text-gray-700 mb-2" />
                      <p>Enter a geospatial query to locate landmarks, services, and routes with Google Maps grounding.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ----------------- TAB 5: VISION STUDIO ----------------- */}
            {activeTab === 'IMAGE_STUDIO' && (
              <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden">
                {/* Left Controls */}
                <div className="w-full md:w-80 border-r border-white/10 bg-[#0a0a10] p-4 flex flex-col space-y-4 overflow-y-auto custom-scrollbar">
                  <div className="flex items-center space-x-1 p-1 bg-black/40 rounded-lg border border-white/10 text-xs font-mono">
                    <button
                      onClick={() => setImageMode('GENERATE')}
                      className={`flex-1 py-1.5 rounded text-center transition-all ${
                        imageMode === 'GENERATE' ? 'bg-amber-600 text-white font-bold' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      Create
                    </button>
                    <button
                      onClick={() => setImageMode('EDIT')}
                      className={`flex-1 py-1.5 rounded text-center transition-all ${
                        imageMode === 'EDIT' ? 'bg-amber-600 text-white font-bold' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      Edit Image
                    </button>
                  </div>

                  {imageMode === 'EDIT' && (
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">Upload Source Image</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="w-full text-xs text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-mono file:bg-amber-950 file:text-amber-300"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">Aspect Ratio</label>
                    <div className="grid grid-cols-3 gap-1 text-[10px] font-mono">
                      {(['1:1', '16:9', '9:16', '4:3', '3:4'] as const).map(ratio => (
                        <button
                          key={ratio}
                          onClick={() => setImageAspectRatio(ratio)}
                          className={`p-1.5 rounded border text-center transition-all ${
                            imageAspectRatio === ratio ? 'bg-amber-950 border-amber-500/50 text-amber-300 font-bold' : 'bg-black/40 border-white/5 text-gray-400'
                          }`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">Prompt Description</label>
                    <textarea
                      rows={4}
                      value={imagePrompt}
                      onChange={(e) => setImagePrompt(e.target.value)}
                      placeholder={imageMode === 'GENERATE' ? 'e.g. Futuristic Stark Industries clean-energy holographic arc reactor core, cinematic 8k photorealistic' : 'e.g. Add glowing blue circuit patterns and an Iron Man HUD overlay to this image'}
                      className="w-full bg-black/60 border border-amber-500/30 rounded-lg p-2.5 text-xs text-white focus:outline-none font-mono"
                    />
                  </div>

                  <button
                    onClick={handleGenerateImage}
                    disabled={!imagePrompt.trim() || imageLoading}
                    className="w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white font-mono font-bold text-xs flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(217,119,6,0.3)]"
                  >
                    {imageLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                    <span>{imageLoading ? 'SYNTHESIZING...' : imageMode === 'GENERATE' ? 'GENERATE IMAGE' : 'APPLY EDITS'}</span>
                  </button>
                </div>

                {/* Right Preview */}
                <div className="flex-1 bg-black/40 p-6 flex flex-col items-center justify-center overflow-auto">
                  {imageLoading ? (
                    <div className="flex flex-col items-center space-y-3 text-amber-400 font-mono text-xs animate-pulse">
                      <RefreshCw className="w-8 h-8 animate-spin" />
                      <span>Generating visual tensor diffusion in Gemini 3.1 Flash Image...</span>
                    </div>
                  ) : generatedImage ? (
                    <div className="max-w-xl flex flex-col items-center">
                      <img
                        src={generatedImage}
                        alt="Gemini Render"
                        referrerPolicy="no-referrer"
                        className="rounded-xl border border-white/20 shadow-2xl max-h-[60vh] object-contain"
                      />
                      {imageDescription && (
                        <p className="mt-3 text-xs text-gray-400 text-center font-mono">{imageDescription}</p>
                      )}
                      <div className="mt-4 flex items-center space-x-3">
                        <a
                          href={generatedImage}
                          download="jarvis_synthetic_render.png"
                          className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-mono font-bold flex items-center space-x-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>DOWNLOAD PNG</span>
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-center text-gray-600 font-mono text-xs">
                      <ImageIcon className="w-12 h-12 mb-2 text-gray-700" />
                      <p>Enter a prompt on the left to synthesize or edit images with Gemini 3.1 Flash Image.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ----------------- TAB 6: VEO 3 VIDEO ----------------- */}
            {activeTab === 'VEO_VIDEO' && (
              <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden">
                {/* Left Controls */}
                <div className="w-full md:w-80 border-r border-white/10 bg-[#0a0a10] p-4 flex flex-col space-y-4 overflow-y-auto custom-scrollbar">
                  <div className="flex items-center space-x-2 text-rose-400 font-mono text-xs font-bold">
                    <Video className="w-4 h-4" />
                    <span>VEO 3 VIDEO SYNTHESIS</span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">Aspect Ratio</label>
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                      <button
                        onClick={() => setVideoAspectRatio('16:9')}
                        className={`p-2 rounded border text-center transition-all ${
                          videoAspectRatio === '16:9' ? 'bg-rose-950 border-rose-500/50 text-rose-300 font-bold' : 'bg-black/40 border-white/5 text-gray-400'
                        }`}
                      >
                        16:9 Landscape
                      </button>
                      <button
                        onClick={() => setVideoAspectRatio('9:16')}
                        className={`p-2 rounded border text-center transition-all ${
                          videoAspectRatio === '9:16' ? 'bg-rose-950 border-rose-500/50 text-rose-300 font-bold' : 'bg-black/40 border-white/5 text-gray-400'
                        }`}
                      >
                        9:16 Portrait
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">Video Prompt</label>
                    <textarea
                      rows={4}
                      value={videoPrompt}
                      onChange={(e) => setVideoPrompt(e.target.value)}
                      placeholder="e.g. Cinematic 4k drone fly-through of a futuristic smart city skyline at night with neon lights and flying vehicles"
                      className="w-full bg-black/60 border border-rose-500/30 rounded-lg p-2.5 text-xs text-white focus:outline-none font-mono"
                    />
                  </div>

                  <button
                    onClick={handleGenerateVideo}
                    disabled={!videoPrompt.trim() || videoLoading}
                    className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-mono font-bold text-xs flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(225,29,72,0.3)]"
                  >
                    {videoLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Video className="w-4 h-4" />}
                    <span>{videoLoading ? 'PROCESSING VEO 3...' : 'SYNTHESIZE VIDEO'}</span>
                  </button>

                  {videoProgressText && (
                    <div className="p-2.5 bg-rose-950/30 border border-rose-500/30 rounded-lg text-[10px] font-mono text-rose-300 animate-pulse">
                      {videoProgressText}
                    </div>
                  )}
                </div>

                {/* Right Preview */}
                <div className="flex-1 bg-black/40 p-6 flex flex-col items-center justify-center overflow-auto">
                  {videoLoading ? (
                    <div className="flex flex-col items-center space-y-3 text-rose-400 font-mono text-xs">
                      <RefreshCw className="w-8 h-8 animate-spin" />
                      <span>{videoProgressText || 'Synthesizing motion frames with Veo 3 fast preview...'}</span>
                    </div>
                  ) : generatedVideoUrl ? (
                    <div className="max-w-xl flex flex-col items-center">
                      <video
                        src={generatedVideoUrl}
                        controls
                        autoPlay
                        loop
                        className="rounded-xl border border-white/20 shadow-2xl max-h-[60vh]"
                      />
                      <div className="mt-4 flex items-center space-x-3">
                        <a
                          href={generatedVideoUrl}
                          download="jarvis_veo3_video.mp4"
                          className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold flex items-center space-x-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>DOWNLOAD MP4</span>
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-center text-gray-600 font-mono text-xs">
                      <Video className="w-12 h-12 mb-2 text-gray-700" />
                      <p>Enter a video prompt to generate high-definition video with Veo 3 model.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ----------------- TAB 7: TRANSCRIBER ----------------- */}
            {activeTab === 'TRANSCRIBE' && (
              <div className="flex-1 flex flex-col p-6 items-center justify-center max-w-3xl mx-auto w-full">
                <div className="w-full bg-[#0e0e18] border border-teal-500/30 rounded-xl p-6 shadow-xl space-y-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center space-x-2">
                      <Mic className="w-4 h-4 text-teal-400" />
                      <span className="font-mono text-xs font-bold text-teal-300">AUDIO SPEECH-TO-TEXT TRANSCRIBER (GEMINI 3.5 FLASH)</span>
                    </div>
                  </div>

                  {/* Record Area */}
                  <div className="flex flex-col items-center justify-center py-6 space-y-4">
                    <button
                      onClick={isTranscribeRecording ? stopTranscribeRecording : startTranscribeRecording}
                      className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                        isTranscribeRecording
                          ? 'bg-red-600 text-white animate-pulse shadow-[0_0_30px_rgba(239,68,68,0.6)]'
                          : 'bg-teal-600 hover:bg-teal-500 text-white shadow-[0_0_20px_rgba(13,148,136,0.4)]'
                      }`}
                    >
                      {isTranscribeRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
                    </button>
                    <p className="text-xs font-mono text-gray-400">
                      {isTranscribeRecording ? `Recording... (${recordingSeconds}s) Click to Stop & Transcribe` : 'Click microphone to record audio for transcription'}
                    </p>
                  </div>

                  {/* Transcription Output */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">Transcription Output</label>
                    <div className="w-full min-h-24 bg-black/60 border border-white/10 rounded-lg p-3 text-sm text-gray-200 font-mono">
                      {transcribeLoading ? (
                        <div className="flex items-center space-x-2 text-teal-400 animate-pulse">
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Transcribing speech tensors with Gemini 3.5 Flash...</span>
                        </div>
                      ) : transcribedText ? (
                        <p className="whitespace-pre-wrap">{transcribedText}</p>
                      ) : (
                        <p className="text-gray-600 italic">No audio transcribed yet.</p>
                      )}
                    </div>
                  </div>

                  {transcribedText && (
                    <div className="flex items-center justify-end space-x-3 pt-2">
                      <button
                        onClick={() => copyToClipboard(transcribedText, 'transcribe_out')}
                        className="px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-mono flex items-center space-x-1.5"
                      >
                        {copiedId === 'transcribe_out' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy Transcript</span>
                      </button>
                      {onExecuteCommand && (
                        <button
                          onClick={() => {
                            onExecuteCommand(transcribedText);
                            onClose();
                          }}
                          className="px-4 py-1.5 rounded bg-teal-600 hover:bg-teal-500 text-white text-xs font-mono font-bold flex items-center space-x-1.5 shadow-sm"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Execute in JARVIS HUD</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Status */}
          <div className="bg-[#0f0f18] border-t border-white/10 p-2 px-5 flex items-center justify-between text-[10px] font-mono text-gray-500">
            <div className="flex items-center space-x-3">
              <span className="flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>SERVER-SIDE AI ENGINE: ONLINE</span>
              </span>
              <span>@google/genai SDK v0.1.x</span>
            </div>
            <div className="flex items-center space-x-3">
              <span>ACTIVE DECK TAB: {activeTab}</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
