import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, ChevronLeft, ChevronRight, RotateCw, 
  Shield, Zap, Lock, Monitor, MousePointer2,
  Layout, Search, X, Minimize2, Square,
  Menu, Bell, Battery, Wifi, Volume2, Search as SearchIcon,
  Mic, Camera, Play, Pause, VolumeX, ThumbsUp, ThumbsDown,
  Share2, Download, Maximize, Tv, RefreshCw
} from 'lucide-react';
import { JarvisSettings } from '../../types';

export const VirtualBrowser: React.FC<{ settings: JarvisSettings; initialUrl?: string }> = ({ settings, initialUrl }) => {
  const [isSimulating, setIsSimulating] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });
  const [isEdgeOpen, setIsEdgeOpen] = useState(false);
  const [url, setUrl] = useState('about:blank');
  const [browserUrl, setBrowserUrl] = useState('');
  const [browserInput, setBrowserInput] = useState('');
  const [simulationStep, setSimulationStep] = useState(0);
  const [status, setStatus] = useState('IDLE');

  const [youtubeSearchQuery, setYoutubeSearchQuery] = useState('');
  const [googleSearchQuery, setGoogleSearchQuery] = useState('');
  const [newTabQuery, setNewTabQuery] = useState('');
  const [googleResults, setGoogleResults] = useState<{title: string, snippet: string, link: string}[] | null>(null);
  const [youtubeFilteredVideos, setYoutubeFilteredVideos] = useState<any[] | null>(null);

  // Multimedia player states
  const [playingVideo, setPlayingVideo] = useState<{ title: string; author: string; views: string; avatar?: string } | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playProgress, setPlayProgress] = useState(12);
  const [isMuted, setIsMuted] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [comments, setComments] = useState<Array<{ user: string; text: string; likes: number }>>([
    { user: "StarkOS_Bot", text: "Secure sandboxed telemetry playback is active on J.A.R.V.I.S. screen V-01. Enjoy the lag-free stream!", likes: 142 },
    { user: "LaughOutLoud", text: "Omg that cat jumping off the cabinet was absolute gold! 😹", likes: 89 },
    { user: "PixelPerfect", text: "The editing on this video is hilarious, I can't stop rewatching the dog sliding on ice!", likes: 54 }
  ]);
  const [newCommentText, setNewCommentText] = useState('');

  // Automatically advance progress bar when playing
  useEffect(() => {
    let interval: any;
    if (playingVideo && isPlaying) {
      interval = setInterval(() => {
        setPlayProgress((prev) => {
          if (prev >= 100) return 0; // loop
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [playingVideo, isPlaying]);

  // Sync browserInput and detect YouTube watch/search urls
  useEffect(() => {
    setBrowserInput(url === 'about:blank' ? '' : url);

    if (url.includes('youtube.com')) {
      if (url.includes('watch?v=')) {
        // User entered a watch URL (e.g. from the automatic fail video search)
        setPlayingVideo({
          title: "Funny Animal Fails - Ultimate Compilation 2026",
          author: "Comedy Clips",
          views: "9.1M views · 1 day ago"
        });
        setIsPlaying(true);
        setPlayProgress(8);
      } else if (url.includes('search_query=')) {
        const parsedQuery = decodeURIComponent(url.split('search_query=')[1] || '').replace(/\+/g, ' ');
        if (parsedQuery) {
          setYoutubeSearchQuery(parsedQuery);
          executeYoutubeSearch(parsedQuery);
          setPlayingVideo(null);
        }
      } else {
        // Just general youtube homepage
        setPlayingVideo(null);
      }
    } else {
      setPlayingVideo(null);
    }
  }, [url]);

  const executeGoogleSearch = (query: string) => {
    if (!query.trim()) {
      setGoogleResults(null);
      return;
    }
    const results = [
      {
        title: `${query} - Latest Google Search Updates`,
        link: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        snippet: `Explore live diagnostic data, secure sandboxed execution, and comprehensive search indexing for "${query}". Provided via the J.A.R.V.I.S. Core Hub.`
      },
      {
        title: `Official Guide to ${query} on Stark-OS`,
        link: `https://www.stark-industries.com/docs/${encodeURIComponent(query.toLowerCase().replace(/\s+/g, '-'))}`,
        snippet: `Access real-time instruction manuals, telemetry pipelines, and developer workspace integration frameworks for ${query}. Fully authenticated.`
      },
      {
        title: `What is ${query}? - Stark Systems Diagnostics`,
        link: `https://github.com/stark-industries/jarvis/search?q=${encodeURIComponent(query)}`,
        snippet: `Inspect community boards, open issues, and repository nodes on ${query}. Verify loaded WebAssembly scripts and multi-agent loops.`
      }
    ];
    setGoogleResults(results);
  };

  const executeYoutubeSearch = (query: string) => {
    if (!query.trim()) {
      setYoutubeFilteredVideos(null);
      return;
    }
    const queryLower = query.toLowerCase();
    
    // Check if the query refers to animal fails
    if (queryLower.includes('animal') || queryLower.includes('fail') || queryLower.includes('funny') || queryLower.includes('cat') || queryLower.includes('dog')) {
      const animalVideos = [
        { title: "Funny Animal Fails - Ultimate Compilation 2026", views: "9.1M views · 1 day ago", author: "Comedy Clips" },
        { title: "Epic Cat & Dog Fails (Try Not To Laugh Challenge)", views: "4.8M views · 3 days ago", author: "Laugh Network" },
        { title: "Cute Puppies & Kittens Doing Hilarious Things", views: "1.2M views · 12 hours ago", author: "Pet Lovers Club" },
        { title: "Lofi Girl - Synthwave Beats to Code/Chill To", views: "24k watching · LIVE NOW", author: "Lofi Girl" },
        { title: "MKBHD - The Future of Autonomous AI Hardware", views: "4.2M views · 2 days ago", author: "Marques Brownlee" }
      ];
      setYoutubeFilteredVideos(animalVideos);
      return;
    }

    const defaultVideos = [
      { title: "Funny Animal Fails - Ultimate Compilation 2026", views: "9.1M views · 1 day ago", author: "Comedy Clips" },
      { title: "MKBHD - The Future of Autonomous AI Hardware", views: "4.2M views · 2 days ago", author: "Marques Brownlee" },
      { title: "Lex Fridman Podcast #480 - Sam Altman: GPT-5", views: "1.8M views · 5 hours ago", author: "Lex Fridman" },
      { title: "Lofi Girl - Synthwave Beats to Code/Chill To", views: "24k watching · LIVE NOW", author: "Lofi Girl" },
      { title: "Veritasium - Why Neural Networks Are Not Like Brains", views: "3.1M views · 1 week ago", author: "Veritasium" },
      { title: "OpenAI DevDay Keynote - Realtime Voice Agents", views: "2.5M views · 3 days ago", author: "OpenAI" },
      { title: "Jarvis Core OS Microkernel Diagnostics & Boot", views: "982k views · 12 hours ago", author: "Stark Tech" }
    ];

    const matches = defaultVideos.filter(v => v.title.toLowerCase().includes(queryLower) || v.author.toLowerCase().includes(queryLower));

    if (matches.length < 2) {
      const customVideos = [
        {
          title: `How J.A.R.V.I.S. Processes "${query}" (Technical Overview)`,
          author: "Stark Tech Engineering",
          views: "210k views · 2 hours ago"
        },
        {
          title: `Chill Lofi Beats for "${query}" Study Sessions`,
          author: "Lofi Girl",
          views: "1.4M views · 1 day ago"
        },
        {
          title: `Why "${query}" is Changing the AI Agent Landscape`,
          author: "Veritasium",
          views: "930k views · 3 days ago"
        }
      ];
      setYoutubeFilteredVideos([...matches, ...customVideos]);
    } else {
      setYoutubeFilteredVideos(matches);
    }
  };

  const startRemoteSimulation = (targetUrl: string = 'https://www.youtube.com') => {
    setIsSimulating(true);
    setSimulationStep(1);
    setStatus('ACQUIRING_REMOTE_AXIS');
    
    // Step 1: Move mouse to Edge icon on taskbar
    setTimeout(() => {
      setCursorPos({ x: 42, y: 92 }); // Taskbar Edge position
      setSimulationStep(2);
      setStatus('INITIATING_BROWSER_LAUNCH');
    }, 1200);

    // Step 2: Click and open Edge
    setTimeout(() => {
      setIsEdgeOpen(true);
      setSimulationStep(3);
      setStatus('NAVIGATING_TO_DESTINATION');
    }, 2200);

    // Step 3: Move to address bar
    setTimeout(() => {
      setCursorPos({ x: 50, y: 35 }); // Address bar position
      setSimulationStep(4);
    }, 3200);

    // Step 4: Type URL
    setTimeout(() => {
      setBrowserUrl(targetUrl);
      setSimulationStep(5);
    }, 4200);

    // Step 5: Finalize
    setTimeout(() => {
      setUrl(targetUrl);
      setStatus('COMMAND_EXECUTED_SUCCESSFULLY');
      setIsSimulating(false);
    }, 5200);
  };

  useEffect(() => {
    if (initialUrl && initialUrl !== 'about:blank') {
      startRemoteSimulation(initialUrl);
    }
  }, [initialUrl]);

  return (
    <div className="flex flex-col h-full bg-[#050508] overflow-hidden select-none">
      {/* Remote Desktop Header */}
      <div className="p-2 border-b border-white/10 bg-black/40 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Monitor className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Remote Node View [V-01]</span>
          </div>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center space-x-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${status === 'IDLE' ? 'bg-gray-500' : 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`} />
            <span className="text-[9px] text-gray-500 font-mono uppercase">{status}</span>
          </div>
        </div>

        <button 
          onClick={() => startRemoteSimulation('https://www.youtube.com')}
          disabled={isSimulating}
          className={`px-3 py-1 rounded border text-[9px] font-bold transition-all ${
            isSimulating 
              ? 'border-white/5 text-gray-600 cursor-not-allowed' 
              : 'border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 active:scale-95'
          }`}
        >
          {isSimulating ? 'EXECUTING COMMAND...' : 'SIMULATE REMOTE ACCESS'}
        </button>
      </div>

      {/* Virtual Desktop Workspace */}
      <div className="flex-1 relative bg-[#1a1c2c] overflow-hidden">
        {/* Wallpaper Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        </div>

        {/* Animated Mouse Cursor */}
        <motion.div 
          animate={{ x: `${cursorPos.x}%`, y: `${cursorPos.y}%` }}
          transition={{ type: 'spring', damping: 20, stiffness: 80 }}
          className="absolute z-[100] pointer-events-none drop-shadow-xl"
          style={{ left: -10, top: -10 }}
        >
          <MousePointer2 className="w-5 h-5 text-white fill-white stroke-black stroke-1" />
          {isSimulating && (
            <motion.div 
              initial={{ scale: 1, opacity: 1 }}
              animate={{ scale: [1, 2, 1], opacity: [1, 0, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="absolute top-0 left-0 w-5 h-5 bg-cyan-500/30 rounded-full -z-10"
            />
          )}
        </motion.div>

        {/* Virtual Edge Browser Window */}
        <AnimatePresence>
          {isEdgeOpen && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="absolute top-[5%] left-[5%] right-[5%] bottom-[15%] bg-[#f3f3f3] rounded-lg shadow-2xl border border-black/20 overflow-hidden flex flex-col z-50"
            >
              {/* Browser Title Bar */}
              <div className="h-10 bg-white border-b border-gray-300 flex items-center justify-between px-3">
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1 px-3 py-1.5 bg-gray-100 rounded-t-md border-x border-t border-gray-300 -mb-1">
                    <Globe className="w-3 h-3 text-cyan-600" />
                    <span className="text-[10px] text-gray-700 max-w-[120px] truncate">
                      {url === 'about:blank' ? 'New Tab' : url.replace('https://', '').replace('www.', '')}
                    </span>
                    <X className="w-3 h-3 text-gray-400 ml-2" />
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <Minimize2 className="w-3 h-3 text-gray-600" />
                  <Square className="w-2.5 h-2.5 text-gray-600" />
                  <X className="w-3.5 h-3.5 text-gray-600 cursor-pointer" onClick={() => setIsEdgeOpen(false)} />
                </div>
              </div>

              {/* Toolbar */}
              <div className="h-10 bg-white border-b border-gray-200 flex items-center space-x-2 px-3">
                <div className="flex items-center space-x-2">
                  <ChevronLeft 
                    className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-pointer" 
                    onClick={() => {
                      setUrl('about:blank');
                      setBrowserUrl('about:blank');
                    }} 
                  />
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                  <RotateCw 
                    className="w-3.5 h-3.5 text-gray-600 hover:text-gray-900 cursor-pointer" 
                    onClick={() => {
                      const current = url;
                      setUrl('');
                      setTimeout(() => setUrl(current), 10);
                    }} 
                  />
                </div>
                <div className="flex-1 bg-gray-100 rounded-full h-7 flex items-center px-4 space-x-2 border border-gray-200 focus-within:ring-1 focus-within:ring-cyan-500/50 focus-within:bg-white transition-all">
                  <Lock className="w-3 h-3 text-emerald-600 shrink-0" />
                  <input 
                    type="text"
                    value={browserInput}
                    onChange={(e) => setBrowserInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        let destination = browserInput.trim();
                        if (!destination) return;
                        if (!destination.startsWith('http://') && !destination.startsWith('https://')) {
                          if (destination.includes('.') && !destination.includes(' ')) {
                            destination = 'https://' + destination;
                          } else {
                            // Treat as google search query
                            setGoogleSearchQuery(destination);
                            executeGoogleSearch(destination);
                            setUrl('https://www.google.com');
                            setBrowserUrl('https://www.google.com');
                            return;
                          }
                        }
                        setUrl(destination);
                        setBrowserUrl(destination);
                      }
                    }}
                    className="text-[11px] text-gray-700 font-sans flex-1 bg-transparent outline-none border-none py-0.5"
                    placeholder="Search or enter web address"
                  />
                </div>
                <Menu className="w-4 h-4 text-gray-600" />
              </div>

              {/* Browser Content View */}
              <div className="flex-1 bg-white relative overflow-hidden">
                {url === 'about:blank' ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-b from-white to-gray-50">
                    <div className="text-4xl font-bold text-gray-300 mb-8 font-sans">Microsoft Edge</div>
                    <div className="w-full max-w-lg bg-white border border-gray-200 rounded-full shadow-sm py-1.5 px-6 flex items-center space-x-4 mb-12 focus-within:ring-1 focus-within:ring-cyan-500/50 transition-all">
                      <SearchIcon className="w-4 h-4 text-gray-400 shrink-0" />
                      <input 
                        type="text"
                        placeholder="Search the web or type a URL..."
                        value={newTabQuery}
                        onChange={(e) => setNewTabQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newTabQuery.trim()) {
                            const query = newTabQuery.trim();
                            setGoogleSearchQuery(query);
                            executeGoogleSearch(query);
                            setUrl('https://www.google.com');
                            setBrowserUrl('https://www.google.com');
                          }
                        }}
                        className="text-gray-800 text-sm flex-1 bg-transparent outline-none border-none py-1"
                      />
                    </div>
                    <div className="grid grid-cols-4 gap-6 w-full max-w-lg">
                      {[1,2,3,4,5,6,7,8].map(i => (
                        <div key={i} className="flex flex-col items-center space-y-2">
                          <div className="w-12 h-12 rounded-xl bg-gray-100 border border-gray-200" />
                          <div className="w-10 h-2 bg-gray-200 rounded" />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : url.includes('youtube.com') ? (
                  <div className="w-full h-full flex flex-col bg-[#0f0f0f]">
                    {/* YouTube Mockup */}
                    <div className="h-14 border-b border-white/10 flex items-center px-4 space-x-4 justify-between shrink-0">
                      <div 
                        className="text-white font-bold flex items-center space-x-2 cursor-pointer shrink-0"
                        onClick={() => {
                          setYoutubeSearchQuery('');
                          setYoutubeFilteredVideos(null);
                          setPlayingVideo(null);
                          setBrowserUrl('https://www.youtube.com');
                          setUrl('https://www.youtube.com');
                        }}
                      >
                        <div className="w-7 h-5 bg-red-600 rounded flex items-center justify-center font-black text-[9px] text-white">YT</div>
                        <span className="tracking-tighter uppercase font-black text-lg">YouTube</span>
                      </div>
                      <div className="flex-1 max-w-md bg-white/5 border border-white/10 rounded-full h-8 px-4 flex items-center text-gray-400 text-xs focus-within:bg-white/10 focus-within:border-white/20 transition-all">
                        <Search className="w-3.5 h-3.5 text-gray-500 mr-2 shrink-0" />
                        <input 
                          type="text"
                          placeholder="Search YouTube"
                          value={youtubeSearchQuery}
                          onChange={(e) => setYoutubeSearchQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              executeYoutubeSearch(youtubeSearchQuery);
                              setPlayingVideo(null);
                            }
                          }}
                          className="flex-1 bg-transparent text-white outline-none placeholder-gray-500 text-xs py-1"
                        />
                        {youtubeSearchQuery && (
                          <X 
                            className="w-3 h-3 text-gray-400 cursor-pointer hover:text-white" 
                            onClick={() => {
                              setYoutubeSearchQuery('');
                              setYoutubeFilteredVideos(null);
                            }}
                          />
                        )}
                      </div>
                      <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/30 shrink-0" />
                    </div>

                    {playingVideo ? (
                      <div className="flex-1 flex flex-col md:flex-row text-white overflow-hidden">
                        {/* Left Side: Main Video Column */}
                        <div className="flex-1 p-4 overflow-y-auto space-y-4">
                          {/* Video player canvas */}
                          <div className="aspect-video bg-black rounded-xl overflow-hidden relative border border-white/5 group shadow-2xl flex flex-col items-center justify-center">
                            {/* Fake visual player animation */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-950/40 via-[#0f0f15] to-red-950/30 flex flex-col items-center justify-center">
                              {/* Glowing equalizer waveform visualizer if playing */}
                              {isPlaying ? (
                                <div className="flex items-center space-x-1.5 h-12">
                                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((bar) => (
                                    <motion.div
                                      key={bar}
                                      animate={{ height: [12, Math.floor(Math.random() * 40) + 16, 12] }}
                                      transition={{
                                        repeat: Infinity,
                                        duration: 0.6 + (bar * 0.05),
                                        ease: "easeInOut",
                                      }}
                                      className="w-1 bg-gradient-to-t from-red-500 to-amber-400 rounded-full"
                                    />
                                  ))}
                                </div>
                              ) : (
                                <Play className="w-12 h-12 text-white/80" />
                              )}
                              
                              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono mt-4 font-sans">
                                {isPlaying ? 'SIMULATING VIDEO PLAYBACK...' : 'PAUSED'}
                              </span>
                            </div>

                            {/* Controls Bar Overlay */}
                            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent p-3 flex flex-col space-y-2 translate-y-2 group-hover:translate-y-0 transition-all">
                              {/* Timeline seeker */}
                              <div className="flex items-center space-x-2">
                                <div 
                                  className="flex-1 bg-white/20 h-1.5 rounded-full overflow-hidden cursor-pointer relative"
                                  onClick={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const clickX = e.clientX - rect.left;
                                    const percentage = Math.floor((clickX / rect.width) * 100);
                                    setPlayProgress(percentage);
                                  }}
                                >
                                  <div className="bg-red-600 h-full transition-all" style={{ width: `${playProgress}%` }} />
                                </div>
                                <span className="text-[9px] font-mono text-gray-300 font-sans">
                                  {Math.floor((playProgress * 600) / 100 / 60)}:
                                  {String(Math.floor(((playProgress * 600) / 100) % 60)).padStart(2, '0')} / 10:00
                                </span>
                              </div>

                              {/* Control buttons */}
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                  <button onClick={() => setIsPlaying(!isPlaying)} className="hover:scale-110 transition-transform">
                                    {isPlaying ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white fill-white" />}
                                  </button>
                                  <button onClick={() => setPlayProgress(0)} className="hover:scale-110 transition-transform">
                                    <RefreshCw className="w-3.5 h-3.5 text-gray-400 hover:text-white" />
                                  </button>
                                  <div className="flex items-center space-x-2">
                                    <button onClick={() => setIsMuted(!isMuted)}>
                                      {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-gray-400 hover:text-white" />}
                                    </button>
                                    <div className="w-12 bg-white/10 h-1 rounded-full overflow-hidden">
                                      <div className={`h-full ${isMuted ? 'bg-transparent' : 'bg-white'}`} style={{ width: isMuted ? '0%' : '75%' }} />
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center space-x-3 text-gray-400">
                                  <Tv className="w-4 h-4 hover:text-white cursor-pointer" />
                                  <Maximize className="w-4 h-4 hover:text-white cursor-pointer" />
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Video metadata */}
                          <div className="space-y-3">
                            <h1 className="text-sm font-bold leading-snug">{playingVideo.title}</h1>
                            <div className="flex items-center justify-between border-b border-white/10 pb-4 flex-wrap gap-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-500 to-cyan-600 flex items-center justify-center font-bold text-white text-xs shrink-0">
                                  {playingVideo.author[0]}
                                </div>
                                <div>
                                  <div className="text-xs font-bold leading-none">{playingVideo.author}</div>
                                  <div className="text-[9px] text-gray-400 mt-0.5">142k subscribers</div>
                                </div>
                                <button 
                                  onClick={() => setIsSubscribed(!isSubscribed)}
                                  className={`ml-3 px-3.5 py-1.5 rounded-full text-[10px] font-bold transition-all ${
                                    isSubscribed 
                                      ? 'bg-white/10 text-white hover:bg-white/20' 
                                      : 'bg-red-600 text-white hover:bg-red-700'
                                  }`}
                                >
                                  {isSubscribed ? 'SUBSCRIBED' : 'SUBSCRIBE'}
                                </button>
                              </div>

                              {/* Action buttons */}
                              <div className="flex items-center space-x-2 text-[10px] font-semibold">
                                <div className="flex items-center bg-white/10 rounded-full overflow-hidden">
                                  <button 
                                    onClick={() => setIsLiked(!isLiked)}
                                    className="flex items-center space-x-1.5 px-3.5 py-1.5 hover:bg-white/25 border-r border-white/10 transition-colors"
                                  >
                                    <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'text-red-500 fill-red-500' : 'text-gray-300'}`} />
                                    <span>{isLiked ? '9.2k' : '9.1k'}</span>
                                  </button>
                                  <button className="px-2.5 py-1.5 hover:bg-white/25 transition-colors">
                                    <ThumbsDown className="w-3.5 h-3.5 text-gray-300" />
                                  </button>
                                </div>
                                <button className="flex items-center space-x-1 px-3.5 py-1.5 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                                  <Share2 className="w-3.5 h-3.5 text-gray-300" />
                                  <span>Share</span>
                                </button>
                                <button className="flex items-center space-x-1 px-3.5 py-1.5 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                                  <Download className="w-3.5 h-3.5 text-gray-300" />
                                  <span>Download</span>
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Description box */}
                          <div className="bg-white/5 rounded-xl p-3 text-[10px] text-gray-300 space-y-1 font-sans">
                            <div className="font-bold text-white flex items-center space-x-2">
                              <span>{playingVideo.views}</span>
                              <span className="text-gray-400">#comedy</span>
                              <span className="text-gray-400">#funnyfails</span>
                            </div>
                            <p className="leading-relaxed text-gray-400 font-sans">
                              Sit back, try not to laugh, and enjoy this week's ultimate compilation of funny animal fails. From silly kittens to dogs with unique ideas, we've got you covered! Streaming seamlessly on Stark Core Agent Port.
                            </p>
                          </div>

                          {/* Interactive Comments section */}
                          <div className="space-y-3 pt-2">
                            <h3 className="text-xs font-bold">Comments ({comments.length})</h3>
                            {/* Add comment input */}
                            <div className="flex space-x-2 items-center">
                              <div className="w-7 h-7 rounded-full bg-cyan-600 flex items-center justify-center font-bold text-white text-[10px] shrink-0">U</div>
                              <input 
                                type="text"
                                placeholder="Add a comment..."
                                value={newCommentText}
                                onChange={(e) => setNewCommentText(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && newCommentText.trim()) {
                                    setComments([{
                                      user: "You",
                                      text: newCommentText.trim(),
                                      likes: 0
                                    }, ...comments]);
                                    setNewCommentText('');
                                  }
                                }}
                                className="flex-1 bg-transparent border-b border-white/20 focus:border-white text-xs outline-none py-1"
                              />
                              <button 
                                onClick={() => {
                                  if (newCommentText.trim()) {
                                    setComments([{
                                      user: "You",
                                      text: newCommentText.trim(),
                                      likes: 0
                                    }, ...comments]);
                                    setNewCommentText('');
                                  }
                                }}
                                className="px-3 py-1 bg-white text-black font-bold rounded-full text-[10px] hover:bg-gray-200 transition-colors"
                              >
                                Comment
                              </button>
                            </div>

                            {/* Comment List */}
                            <div className="space-y-3 pt-2">
                              {comments.map((c, idx) => (
                                <div key={idx} className="flex space-x-2 text-[10px] items-start">
                                  <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center font-mono text-[9px] text-gray-300 shrink-0 uppercase">
                                    {c.user[0]}
                                  </div>
                                  <div className="space-y-0.5">
                                    <div className="flex items-center space-x-2">
                                      <span className="font-bold text-white">{c.user}</span>
                                      <span className="text-[8px] text-gray-500 font-sans font-sans">just now</span>
                                    </div>
                                    <p className="text-gray-300 leading-relaxed font-sans">{c.text}</p>
                                    <div className="flex items-center space-x-2 text-gray-500 pt-0.5 font-sans">
                                      <ThumbsUp className="w-3 h-3 hover:text-white cursor-pointer" />
                                      <span>{c.likes}</span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Right Side: Recommended Videos Column */}
                        <div className="w-full md:w-64 p-4 border-l border-white/5 overflow-y-auto space-y-4 shrink-0 bg-black/20">
                          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2 font-sans">Up Next</h4>
                          {[
                            { title: "Epic Cat & Dog Fails (Try Not To Laugh Challenge)", views: "4.8M views · 3 days ago", author: "Laugh Network" },
                            { title: "Cute Puppies & Kittens Doing Hilarious Things", views: "1.2M views · 12 hours ago", author: "Pet Lovers Club" },
                            { title: "MKBHD - The Future of Autonomous AI Hardware", views: "4.2M views · 2 days ago", author: "Marques Brownlee" },
                            { title: "Lex Fridman Podcast #480 - Sam Altman: GPT-5", views: "1.8M views · 5 hours ago", author: "Lex Fridman" },
                            { title: "Lofi Girl - Synthwave Beats to Code/Chill To", views: "24k watching · LIVE NOW", author: "Lofi Girl" },
                          ].map((rec, i) => (
                            <div 
                              key={i} 
                              onClick={() => {
                                setPlayingVideo(rec);
                                setPlayProgress(1);
                                setIsPlaying(true);
                              }}
                              className="flex space-x-2 group cursor-pointer hover:bg-white/5 p-1.5 rounded-lg transition-colors"
                            >
                              <div className="w-24 aspect-video bg-white/10 rounded overflow-hidden relative flex items-center justify-center shrink-0">
                                <Play className="w-3 h-3 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="absolute bottom-0.5 right-0.5 bg-black/80 px-0.5 rounded text-[7px] font-mono text-gray-400 font-sans">10:15</div>
                              </div>
                              <div className="flex-1 min-w-0 space-y-0.5">
                                <h5 className="text-[10px] font-bold text-white line-clamp-2 leading-tight group-hover:text-red-400 transition-colors">{rec.title}</h5>
                                <div className="text-[8px] text-gray-400 font-sans truncate">{rec.author}</div>
                                <div className="text-[8px] text-gray-500 font-sans truncate">{rec.views}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 p-4 grid grid-cols-3 gap-4 overflow-y-auto">
                        {(youtubeFilteredVideos || [
                          { title: "Funny Animal Fails - Ultimate Compilation 2026", views: "9.1M views · 1 day ago", author: "Comedy Clips" },
                          { title: "MKBHD - The Future of Autonomous AI Hardware", views: "4.2M views · 2 days ago", author: "Marques Brownlee" },
                          { title: "Lex Fridman Podcast #480 - Sam Altman: GPT-5", views: "1.8M views · 5 hours ago", author: "Lex Fridman" },
                          { title: "Lofi Girl - Synthwave Beats to Code/Chill To", views: "24k watching · LIVE NOW", author: "Lofi Girl" },
                          { title: "Veritasium - Why Neural Networks Are Not Like Brains", views: "3.1M views · 1 week ago", author: "Veritasium" },
                          { title: "OpenAI DevDay Keynote - Realtime Voice Agents", views: "2.5M views · 3 days ago", author: "OpenAI" },
                          { title: "Jarvis Core OS Microkernel Diagnostics & Boot", views: "982k views · 12 hours ago", author: "Stark Tech" }
                        ]).map((item, i) => (
                          <div 
                            key={i} 
                            onClick={() => {
                              setPlayingVideo(item);
                              setPlayProgress(4);
                              setIsPlaying(true);
                              setBrowserUrl(`https://www.youtube.com/watch?v=n_R3s10q46k`);
                            }}
                            className="space-y-2 group cursor-pointer"
                          >
                            <div className="aspect-video bg-white/10 rounded-lg relative overflow-hidden flex items-center justify-center">
                              <div className="w-10 h-10 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-8 border-l-white ml-1" />
                              </div>
                              <div className="absolute bottom-1 right-1 bg-black/80 px-1 rounded text-[9px] font-mono text-gray-300 font-sans">14:32</div>
                            </div>
                            <div className="text-[11px] font-semibold text-white line-clamp-2 leading-tight group-hover:text-red-400 transition-colors">{item.title}</div>
                            <div className="text-[9px] text-gray-400 font-sans leading-none">{item.author}</div>
                            <div className="text-[9px] text-gray-500 font-sans leading-none">{item.views}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : url.includes('github.com') ? (
                  <div className="w-full h-full flex flex-col bg-[#0d1117] text-[#c9d1d9] font-sans">
                    <div className="h-14 border-b border-gray-800 flex items-center px-4 justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-white">GH</div>
                        <span className="font-semibold text-white text-sm">GitHub / stark-industries</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="h-7 px-3 rounded-md bg-gray-800 border border-gray-700 text-[10px] text-white flex items-center">Dashboard</div>
                      </div>
                    </div>
                    <div className="flex-1 p-6 overflow-y-auto">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-white text-lg font-bold flex items-center space-x-2">
                          <span>jarvis-core-engine</span>
                          <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/60 text-[9px] font-mono">Public</span>
                        </h2>
                        <div className="flex space-x-2">
                          <span className="text-xs bg-gray-800 px-3 py-1 rounded-md border border-gray-700">★ Star 402k</span>
                        </div>
                      </div>
                      <div className="border border-gray-800 rounded-lg overflow-hidden bg-[#161b22]">
                        <div className="bg-[#161b22] px-4 py-3 border-b border-gray-800 flex items-center justify-between">
                          <span className="text-xs font-mono">stark-bot: Auto-diagnosed microkernel nodes</span>
                          <span className="text-[10px] text-gray-500">2 mins ago</span>
                        </div>
                        <div className="p-4 space-y-2 font-mono text-xs">
                          <div className="flex justify-between border-b border-gray-800/30 pb-2">
                            <span className="text-cyan-400">📁 core_microkernel/</span>
                            <span className="text-gray-500">Upgrade core message bus nodes</span>
                          </div>
                          <div className="flex justify-between border-b border-gray-800/30 pb-2">
                            <span className="text-cyan-400">📁 sandbox_wasm/</span>
                            <span className="text-gray-500">Secure WASM sandbox permissions matrix</span>
                          </div>
                          <div className="flex justify-between border-b border-gray-800/30 pb-2">
                            <span className="text-[#8b949e]">📄 server.ts</span>
                            <span className="text-gray-500">Synthesize dual-loop search fallback router</span>
                          </div>
                          <div className="flex justify-between pb-1">
                            <span className="text-[#8b949e]">📄 README.md</span>
                            <span className="text-gray-500">Correct J.A.R.V.I.S execution blueprints</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : url.includes('google.com') ? (
                  googleResults ? (
                    <div className="w-full h-full flex flex-col bg-white text-gray-800 font-sans">
                      {/* Search Results Header */}
                      <div className="border-b border-gray-200 py-3 px-6 flex items-center justify-between shrink-0 space-x-4">
                        <div className="flex items-center space-x-6 flex-1">
                          {/* Logo */}
                          <div 
                            className="font-bold text-lg select-none tracking-tight cursor-pointer shrink-0"
                            onClick={() => {
                              setGoogleSearchQuery('');
                              setGoogleResults(null);
                            }}
                          >
                            <span className="text-[#4285F4]">G</span>
                            <span className="text-[#EA4335]">o</span>
                            <span className="text-[#FBBC05]">o</span>
                            <span className="text-[#4285F4]">g</span>
                            <span className="text-[#34A853]">l</span>
                            <span className="text-[#EA4335]">e</span>
                          </div>
                          {/* Search bar */}
                          <div className="flex-1 max-w-xl h-8 rounded-full border border-gray-200 shadow-sm hover:shadow px-4 flex items-center space-x-2 bg-white focus-within:ring-1 focus-within:ring-cyan-500/50">
                            <input 
                              type="text" 
                              value={googleSearchQuery}
                              onChange={(e) => setGoogleSearchQuery(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  executeGoogleSearch(googleSearchQuery);
                                }
                              }}
                              className="flex-1 bg-transparent text-xs text-gray-800 outline-none placeholder-gray-400 py-1"
                            />
                            <Search className="w-3.5 h-3.5 text-gray-400 cursor-pointer shrink-0" onClick={() => executeGoogleSearch(googleSearchQuery)} />
                          </div>
                        </div>
                        <button 
                          onClick={() => {
                            setGoogleSearchQuery('');
                            setGoogleResults(null);
                          }}
                          className="text-[10px] text-gray-500 hover:text-gray-800 font-medium px-2 py-1 rounded hover:bg-gray-100 transition-colors shrink-0"
                        >
                          Clear Search
                        </button>
                      </div>

                      {/* Results Content */}
                      <div className="flex-1 overflow-y-auto px-8 py-4 bg-[#f8f9fa]">
                        <div className="text-[10px] text-gray-500 mb-4">
                          About 283,000 results (0.12 seconds)
                        </div>
                        
                        <div className="space-y-6 max-w-2xl">
                          {googleResults.map((res, index) => (
                            <div key={index} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                              <div className="text-[9px] text-gray-600 font-mono truncate mb-0.5">{res.link}</div>
                              <span 
                                className="text-[#1a0dab] hover:underline text-xs font-semibold leading-normal block cursor-pointer"
                                onClick={() => {
                                  setBrowserInput(res.link);
                                  setUrl(res.link);
                                  setBrowserUrl(res.link);
                                }}
                              >
                                {res.title}
                              </span>
                              <div className="text-[10px] text-[#4d5156] leading-relaxed mt-1">{res.snippet}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col bg-white text-gray-800 font-sans">
                      {/* Top Right Navigation */}
                      <div className="h-10 flex items-center justify-end px-6 space-x-4 text-[11px] font-medium text-gray-700 shrink-0">
                        <span className="hover:underline cursor-pointer">About</span>
                        <span className="hover:underline cursor-pointer">Store</span>
                        <span className="hover:underline cursor-pointer">Gmail</span>
                        <span className="hover:underline cursor-pointer">Images</span>
                        <button className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded transition-colors text-[10px]">Sign in</button>
                      </div>

                      {/* Google Center */}
                      <div className="flex-1 flex flex-col items-center justify-center -mt-4 px-4">
                        {/* Logo */}
                        <div className="flex items-center space-x-0.5 mb-5 select-none font-bold text-4xl tracking-tighter">
                          <span className="text-[#4285F4]">G</span>
                          <span className="text-[#EA4335]">o</span>
                          <span className="text-[#FBBC05]">o</span>
                          <span className="text-[#4285F4]">g</span>
                          <span className="text-[#34A853]">l</span>
                          <span className="text-[#EA4335]">e</span>
                        </div>

                        {/* Search Bar */}
                        <div className="w-full max-w-md h-9 rounded-full border border-gray-200 shadow-sm hover:shadow-md transition-shadow px-3.5 flex items-center space-x-2.5 bg-white mb-5 focus-within:ring-1 focus-within:ring-cyan-500/50">
                          <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <input 
                            type="text" 
                            placeholder="Search Google or type a URL" 
                            className="flex-1 bg-transparent text-xs text-gray-800 outline-none placeholder-gray-400 py-1" 
                            value={googleSearchQuery}
                            onChange={(e) => setGoogleSearchQuery(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                executeGoogleSearch(googleSearchQuery);
                              }
                            }}
                          />
                          <Mic className="w-3.5 h-3.5 text-[#4285F4] cursor-pointer shrink-0" />
                          <Camera className="w-3.5 h-3.5 text-[#4285F4] cursor-pointer shrink-0" />
                        </div>

                        {/* Buttons */}
                        <div className="flex space-x-2.5 mb-5">
                          <button 
                            onClick={() => executeGoogleSearch(googleSearchQuery)}
                            className="px-3.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-[10px] text-gray-700 font-medium rounded border border-transparent hover:border-gray-200 transition-colors"
                          >
                            Google Search
                          </button>
                          <button 
                            onClick={() => {
                              const defaultQ = "JARVIS Secure Agent Architecture";
                              setGoogleSearchQuery(defaultQ);
                              executeGoogleSearch(defaultQ);
                            }}
                            className="px-3.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-[10px] text-gray-700 font-medium rounded border border-transparent hover:border-gray-200 transition-colors"
                          >
                            I'm Feeling Lucky
                          </button>
                        </div>

                        {/* Offered In */}
                        <div className="text-[10px] text-gray-500">
                          Google offered in: <span className="text-cyan-700 hover:underline cursor-pointer">简体中文</span> <span className="text-cyan-700 hover:underline cursor-pointer">Bahasa Melayu</span> <span className="text-cyan-700 hover:underline cursor-pointer">தமிழ்</span>
                        </div>
                      </div>

                      {/* Bottom Footer */}
                      <div className="bg-[#f2f2f2] border-t border-gray-200 text-[10px] text-gray-500 mt-auto shrink-0">
                        <div className="px-5 py-2 border-b border-gray-200">Singapore</div>
                        <div className="px-5 py-2.5 flex flex-wrap justify-between items-center">
                          <div className="flex space-x-4">
                            <span className="hover:underline cursor-pointer">About</span>
                            <span className="hover:underline cursor-pointer">Advertising</span>
                            <span className="hover:underline cursor-pointer">Business</span>
                            <span className="hover:underline cursor-pointer">How Search works</span>
                          </div>
                          <div className="flex space-x-4">
                            <span className="hover:underline cursor-pointer">Privacy</span>
                            <span className="hover:underline cursor-pointer">Terms</span>
                            <span className="hover:underline cursor-pointer">Settings</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 text-gray-700 p-8 font-sans">
                    <Globe className="w-12 h-12 text-cyan-500 mb-4 animate-bounce" />
                    <h3 className="font-bold text-lg mb-1">J.A.R.V.I.S. High-Speed Web Portal</h3>
                    <p className="text-xs text-gray-400 mb-4 text-center max-w-sm">
                      Secure navigation to <b>{url}</b> completed. Telemetry packages downloaded successfully in cloud microkernel.
                    </p>
                    <div className="px-4 py-2 rounded-lg bg-gray-100 border border-gray-200 text-[10px] font-mono">
                      STATUS_200_OK // SHA-256 ENCRYPTED_TUNNEL
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Windows Taskbar */}
        <div className="absolute bottom-0 left-0 right-0 h-12 bg-black/40 backdrop-blur-md border-t border-white/5 flex items-center justify-between px-2 z-[60]">
          <div className="flex items-center space-x-1 h-full">
            <button className="h-full w-10 flex items-center justify-center hover:bg-white/10 rounded-md transition-colors">
              <div className="grid grid-cols-2 gap-0.5">
                <div className="w-1.5 h-1.5 bg-cyan-400" />
                <div className="w-1.5 h-1.5 bg-cyan-400" />
                <div className="w-1.5 h-1.5 bg-cyan-400" />
                <div className="w-1.5 h-1.5 bg-cyan-400" />
              </div>
            </button>
            <div className="h-8 w-px bg-white/10 mx-1" />
            <div className="flex items-center space-x-1">
              <button 
                onClick={() => setIsEdgeOpen(true)}
                className={`h-10 w-10 flex items-center justify-center rounded-md transition-all relative ${isEdgeOpen ? 'bg-white/10' : 'hover:bg-white/5'}`}
              >
                <Layout className="w-5 h-5 text-cyan-400" />
                {isEdgeOpen && <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-0.5 bg-cyan-400 rounded-full" />}
              </button>
              <div className="h-10 w-10 flex items-center justify-center rounded-md hover:bg-white/5">
                <Search className="w-5 h-5 text-gray-500" />
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4 pr-3">
             <div className="flex items-center space-x-2 text-gray-400">
                <Wifi className="w-3.5 h-3.5" />
                <Volume2 className="w-3.5 h-3.5" />
                <Battery className="w-3.5 h-3.5" />
             </div>
             <div className="flex flex-col items-end text-[10px] text-gray-400 font-sans">
               <span>21:10 PM</span>
               <span>08/16/2026</span>
             </div>
             <Bell className="w-3.5 h-3.5 text-gray-400" />
          </div>
        </div>

        {/* Local authority notice overlay */}
        {!isSimulating && status === 'IDLE' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-2xl p-8 max-w-md text-center">
              <Zap className="w-12 h-12 text-amber-500/50 mx-auto mb-4 animate-pulse" />
              <h3 className="text-sm font-bold text-gray-300 uppercase tracking-widest mb-2">Remote Access Virtualization</h3>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                J.A.R.V.I.S. is currently operating in a secure Cloud Sandbox. Physical mouse control and local browser launching are emulated in this Tactical View to maintain security protocols.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer System Status */}
      <div className="p-2 border-t border-white/10 bg-black/60 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]" />
            <span className="text-[9px] text-gray-500 font-mono uppercase">Node Axis: Stable</span>
          </div>
          <div className="h-3 w-px bg-white/10" />
          <div className="flex items-center space-x-1.5">
             <Shield className="w-3 h-3 text-cyan-400" />
             <span className="text-[9px] text-gray-600 font-mono">ENCRYPTED_TUNNEL_ACTIVE</span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
           <span className="text-[9px] text-gray-700 font-mono italic">Remote Frame Latency: 42ms</span>
        </div>
      </div>
    </div>
  );
};
