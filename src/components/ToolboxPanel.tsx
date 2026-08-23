import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Save, FileText, Code2, Search, Replace, 
  Check, AlertCircle, Wand2, FileJson, FileCode,
  Languages, Maximize2, Minimize2, Trash2, Copy,
  Download, Upload, Eye, Edit3, Scissors, StickyNote,
  LayoutGrid, Plus, Trash, Pin, PinOff, Globe
} from 'lucide-react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-markup'; // for XML
import * as yaml from 'js-yaml';
import * as mammoth from 'mammoth';
import ReactMarkdown from 'react-markdown';
import { ArtifactItem, JarvisSettings } from '../types';
import { artifactManager } from '../utils/artifactManager';
import { playSoundEffect } from '../utils/soundEffects';
import { StickyNotes } from './toolbox/StickyNotes';
import { SnippingTool } from './toolbox/SnippingTool';
import { VirtualBrowser } from './toolbox/VirtualBrowser';

interface ToolboxPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: JarvisSettings;
  initialApp?: ToolboxApp;
}

type ToolboxApp = 'EDITOR' | 'SNIP' | 'NOTES' | 'BROWSER';

export const ToolboxPanel: React.FC<ToolboxPanelProps> = ({
  isOpen,
  onClose,
  settings,
  initialApp = 'EDITOR'
}) => {
  const [activeApp, setActiveApp] = useState<ToolboxApp>(initialApp);

  useEffect(() => {
    if (isOpen) {
      setActiveApp(initialApp);
    }
  }, [isOpen, initialApp]);
  const [artifacts, setArtifacts] = useState<ArtifactItem[]>(artifactManager.getArtifacts());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<'VIEW' | 'EDIT'>('VIEW');
  const [content, setContent] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [docxHtml, setDocxHtml] = useState<string | null>(null);

  useEffect(() => {
    const unsub = artifactManager.subscribe(setArtifacts);
    return unsub;
  }, []);

  const selectedArtifact = useMemo(() => 
    artifacts.find(a => a.id === selectedId) || null
  , [artifacts, selectedId]);

  useEffect(() => {
    if (selectedArtifact) {
      setContent(selectedArtifact.content);
      setError(null);
      setDocxHtml(null);
      
      // Handle DOCX specifically if needed (simulated for now as artifacts are text-based)
      // If we had real file uploads, we'd use mammoth here.
    }
  }, [selectedArtifact]);

  const handleSave = () => {
    if (selectedId) {
      artifactManager.updateArtifact(selectedId, content);
      playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
    }
  };

  const handleFormat = () => {
    if (!selectedArtifact) return;
    try {
      if (selectedArtifact.type === 'JSON_DATA' || selectedArtifact.language === 'json') {
        const obj = JSON.parse(content);
        setContent(JSON.stringify(obj, null, 2));
      } else if (selectedArtifact.language === 'yaml' || selectedArtifact.language === 'yml') {
        const obj = yaml.load(content);
        setContent(yaml.dump(obj));
      }
      setError(null);
      playSoundEffect('state_change', settings.startup.soundEffectsEnabled);
    } catch (err: any) {
      setError(`Format Error: ${err.message}`);
      playSoundEffect('deny', settings.startup.soundEffectsEnabled);
    }
  };

  const handleReplace = () => {
    if (!searchQuery) return;
    const newContent = content.split(searchQuery).join(replaceQuery);
    setContent(newContent);
    playSoundEffect('click', settings.startup.soundEffectsEnabled);
  };

  const highlight = (code: string) => {
    if (!selectedArtifact) return Prism.highlight(code, Prism.languages.plain, 'plain');
    
    let lang = Prism.languages.plain;
    const langKey = selectedArtifact.language || '';
    
    if (langKey === 'json' || selectedArtifact.type === 'JSON_DATA') lang = Prism.languages.json;
    else if (langKey === 'markdown' || selectedArtifact.type === 'MARKDOWN') lang = Prism.languages.markdown;
    else if (langKey === 'yaml' || langKey === 'yml') lang = Prism.languages.yaml;
    else if (langKey === 'xml' || langKey === 'html') lang = Prism.languages.markup;
    
    return Prism.highlight(code, lang, langKey);
  };

  const getIcon = (type: string, lang?: string) => {
    if (type === 'JSON_DATA' || lang === 'json') return <FileJson className="w-4 h-4 text-amber-400" />;
    if (type === 'MARKDOWN') return <FileText className="w-4 h-4 text-blue-400" />;
    if (type === 'CODE') return <FileCode className="w-4 h-4 text-cyan-400" />;
    return <FileText className="w-4 h-4 text-gray-400" />;
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 bg-black/80 backdrop-blur-md"
      >
        <motion.div
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          className={`bg-[#0a0a0f] border border-white/10 rounded-xl overflow-hidden shadow-2xl flex flex-col transition-all duration-300 ${
            isMaximized ? 'w-full h-full' : 'w-full max-w-6xl h-[85vh]'
          }`}
        >
          {/* Header */}
          <div className="bg-[#11111a] border-b border-white/10 p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded bg-cyan-950 border border-cyan-500/30 flex items-center justify-center">
                <Wand2 className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white font-mono tracking-wider">J.A.R.V.I.S. ADVANCED TOOLBOX</h2>
                <p className="text-[10px] text-gray-500 font-mono">CODE, DOCUMENT & DATA ENGINEERING CORE</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button 
                onClick={() => setIsMaximized(!isMaximized)}
                className="p-2 hover:bg-white/5 rounded-lg text-gray-400 transition-colors"
              >
                {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-red-500/20 hover:text-red-400 rounded-lg text-gray-400 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 flex overflow-hidden">
            {/* Sidebar - App Selection & Artifact List */}
            <div className="w-64 border-r border-white/10 bg-[#07070c] flex flex-col">
              {/* App Selector */}
              <div className="p-2 grid grid-cols-3 gap-1 border-b border-white/5 bg-black/20">
                <button
                  onClick={() => { setActiveApp('EDITOR'); playSoundEffect('click', settings.startup.soundEffectsEnabled); }}
                  className={`p-2 rounded flex flex-col items-center justify-center space-y-1 transition-all ${
                    activeApp === 'EDITOR' ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/30' : 'text-gray-600 hover:text-gray-400'
                  }`}
                  title="Code Editor"
                >
                  <Code2 className="w-4 h-4" />
                  <span className="text-[8px] font-bold">EDITOR</span>
                </button>
                <button
                  onClick={() => { setActiveApp('SNIP'); playSoundEffect('click', settings.startup.soundEffectsEnabled); }}
                  className={`p-2 rounded flex flex-col items-center justify-center space-y-1 transition-all ${
                    activeApp === 'SNIP' ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/30' : 'text-gray-600 hover:text-gray-400'
                  }`}
                  title="Snipping Tool"
                >
                  <Scissors className="w-4 h-4" />
                  <span className="text-[8px] font-bold">SNIP</span>
                </button>
                <button
                  onClick={() => { setActiveApp('NOTES'); playSoundEffect('click', settings.startup.soundEffectsEnabled); }}
                  className={`p-2 rounded flex flex-col items-center justify-center space-y-1 transition-all ${
                    activeApp === 'NOTES' ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/30' : 'text-gray-600 hover:text-gray-400'
                  }`}
                  title="Sticky Notes"
                >
                  <StickyNote className="w-4 h-4" />
                  <span className="text-[8px] font-bold">NOTES</span>
                </button>
                <button
                  onClick={() => { setActiveApp('BROWSER'); playSoundEffect('click', settings.startup.soundEffectsEnabled); }}
                  className={`p-2 rounded flex flex-col items-center justify-center space-y-1 transition-all ${
                    activeApp === 'BROWSER' ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/30' : 'text-gray-600 hover:text-gray-400'
                  }`}
                  title="Virtual Browser"
                >
                  <Globe className="w-4 h-4" />
                  <span className="text-[8px] font-bold">BROWSER</span>
                </button>
              </div>

              {activeApp === 'EDITOR' ? (
                <>
                  <div className="p-3 border-b border-white/5 bg-black/20">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Workspace Files</p>
                  </div>
                  <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                    {artifacts.length === 0 ? (
                      <div className="p-4 text-center">
                        <p className="text-[10px] text-gray-600 font-mono italic">No artifacts found in system buffer.</p>
                      </div>
                    ) : (
                      artifacts.map(art => (
                        <button
                          key={art.id}
                          onClick={() => {
                            setSelectedId(art.id);
                            playSoundEffect('click', settings.startup.soundEffectsEnabled);
                          }}
                          className={`w-full text-left p-2.5 rounded-lg flex items-center space-x-3 transition-all ${
                            selectedId === art.id 
                              ? 'bg-cyan-950/40 border border-cyan-500/30 text-cyan-200' 
                              : 'hover:bg-white/5 text-gray-400 border border-transparent'
                          }`}
                        >
                          {getIcon(art.type, art.language)}
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-medium truncate">{art.title}</p>
                            <p className="text-[9px] text-gray-500 truncate uppercase">{art.type} • {art.language || 'text'}</p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <div className="flex-1 p-4 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-3">
                    <LayoutGrid className="w-6 h-6 text-gray-600" />
                  </div>
                  <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">App specific contextual data available in main view.</p>
                </div>
              )}
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col bg-black/40 overflow-hidden">
              {activeApp === 'EDITOR' ? (
                selectedArtifact ? (
                  <>
                    {/* Toolbar */}
                  <div className="p-2 border-b border-white/10 flex items-center justify-between bg-black/20">
                    <div className="flex items-center space-x-1">
                      <button 
                        onClick={() => setMode('VIEW')}
                        className={`px-3 py-1.5 rounded-md text-[10px] font-mono flex items-center space-x-1.5 transition-all ${
                          mode === 'VIEW' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40' : 'text-gray-500 hover:text-gray-300'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>PREVIEW</span>
                      </button>
                      <button 
                        onClick={() => setMode('EDIT')}
                        className={`px-3 py-1.5 rounded-md text-[10px] font-mono flex items-center space-x-1.5 transition-all ${
                          mode === 'EDIT' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40' : 'text-gray-500 hover:text-gray-300'
                        }`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>EDITOR</span>
                      </button>
                      
                      <div className="w-px h-4 bg-white/10 mx-2" />
                      
                      <button 
                        onClick={handleFormat}
                        className="p-1.5 hover:bg-white/5 rounded text-gray-400 hover:text-cyan-400 transition-colors"
                        title="Auto-Format Content"
                      >
                        <Brush className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setShowSearch(!showSearch)}
                        className={`p-1.5 rounded transition-colors ${showSearch ? 'bg-cyan-950 text-cyan-400' : 'hover:bg-white/5 text-gray-400'}`}
                        title="Find & Replace"
                      >
                        <Search className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={handleSave}
                        className="px-3 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-bold flex items-center space-x-1.5 transition-all shadow-[0_0_15px_rgba(8,145,178,0.3)]"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>COMMIT CHANGES</span>
                      </button>
                    </div>
                  </div>

                  {/* Search/Replace Bar */}
                  {showSearch && (
                    <div className="p-3 bg-[#11111a] border-b border-white/10 flex items-center space-x-3">
                      <div className="flex-1 flex items-center bg-black/40 border border-white/10 rounded px-2">
                        <Search className="w-3.5 h-3.5 text-gray-500 mr-2" />
                        <input 
                          type="text" 
                          placeholder="Find text..." 
                          value={searchQuery}
                          onChange={e => setSearchQuery(e.target.value)}
                          className="flex-1 bg-transparent py-1.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div className="flex-1 flex items-center bg-black/40 border border-white/10 rounded px-2">
                        <Replace className="w-3.5 h-3.5 text-gray-500 mr-2" />
                        <input 
                          type="text" 
                          placeholder="Replace with..." 
                          value={replaceQuery}
                          onChange={e => setReplaceQuery(e.target.value)}
                          className="flex-1 bg-transparent py-1.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <button 
                        onClick={handleReplace}
                        className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded text-[10px] font-mono text-gray-300"
                      >
                        REPLACE ALL
                      </button>
                    </div>
                  )}

                  {/* Editor/Viewer Area */}
                  <div className="flex-1 overflow-auto relative p-4 custom-scrollbar">
                    {error && (
                      <div className="absolute top-4 left-4 right-4 z-10 p-3 bg-red-950/80 border border-red-500/50 rounded-lg flex items-center space-x-3 text-red-200">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        <p className="text-[10px] font-mono">{error}</p>
                        <button onClick={() => setError(null)} className="ml-auto p-1 hover:bg-white/10 rounded">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    {mode === 'VIEW' ? (
                      <div className="max-w-4xl mx-auto bg-[#0d0d14] p-8 rounded-lg border border-white/5 shadow-inner">
                        {selectedArtifact.type === 'MARKDOWN' ? (
                          <div className="prose prose-invert prose-sm max-w-none prose-headings:text-cyan-400 prose-a:text-cyan-400 prose-code:text-amber-400">
                            <ReactMarkdown>{content}</ReactMarkdown>
                          </div>
                        ) : selectedArtifact.type === 'JSON_DATA' || selectedArtifact.language === 'json' ? (
                          <pre className="text-xs font-mono text-amber-300 leading-relaxed">
                            <code>{content}</code>
                          </pre>
                        ) : (
                          <div className="whitespace-pre-wrap font-sans text-sm text-gray-300 leading-relaxed">
                            {content}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="font-mono text-xs bg-[#0d0d14] rounded-lg border border-white/5 p-4 min-h-full">
                        <Editor
                          value={content}
                          onValueChange={code => setContent(code)}
                          highlight={code => highlight(code)}
                          padding={10}
                          style={{
                            fontFamily: '"Fira code", "Fira Mono", monospace',
                            fontSize: settings.toolbox.fontSize,
                            minHeight: '100%',
                            backgroundColor: 'transparent'
                          }}
                          className="toolbox-editor"
                        />
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
                  <div className="w-20 h-20 rounded-full bg-cyan-950/20 border border-cyan-500/10 flex items-center justify-center mb-6">
                    <Code2 className="w-10 h-10 text-gray-700" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-400 mb-2">No Active File Selected</h3>
                  <p className="text-xs text-gray-600 max-w-xs leading-relaxed">
                    Select an artifact from the workspace index to begin high-fidelity code editing or document auditing.
                  </p>
                </div>
              )) : activeApp === 'SNIP' ? (
                <SnippingTool settings={settings} />
              ) : activeApp === 'BROWSER' ? (
                <VirtualBrowser settings={settings} />
              ) : (
                <StickyNotes settings={settings} />
              )}
            </div>
          </div>

          {/* Footer / Status Bar */}
          <div className="bg-[#11111a] border-t border-white/10 p-2 px-4 flex items-center justify-between text-[10px] font-mono text-gray-500">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>WORKSPACE SYNCED</span>
              </div>
              {selectedArtifact && (
                <>
                  <span>TYPE: {selectedArtifact.type}</span>
                  <span>SIZE: {(content.length / 1024).toFixed(2)} KB</span>
                </>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <span>AUTO-SAVE: {settings.toolbox.autoSaveIntervalMs / 1000}s</span>
              <span>THEME: {settings.toolbox.theme}</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// Add missing Brush import
function Brush(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08" />
      <path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.21 0 4-1.79 4-4.04a3.01 3.01 0 0 0-3-3.02z" />
    </svg>
  );
}
