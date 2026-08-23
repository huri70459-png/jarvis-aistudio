import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash, Pin, PinOff, Search, FileText, Palette, Clock, Save, StickyNote } from 'lucide-react';
import { playSoundEffect } from '../../utils/soundEffects';
import { JarvisSettings } from '../../types';

interface Note {
  id: string;
  content: string;
  color: string;
  isPinned: boolean;
  createdAt: number;
  updatedAt: number;
  title?: string;
}

const COLORS = [
  'bg-amber-900/40 text-amber-200 border-amber-500/30',
  'bg-blue-900/40 text-blue-200 border-blue-500/30',
  'bg-emerald-900/40 text-emerald-200 border-emerald-500/30',
  'bg-purple-900/40 text-purple-200 border-purple-500/30',
  'bg-red-900/40 text-red-200 border-red-500/30',
  'bg-zinc-900/40 text-zinc-200 border-zinc-500/30',
];

export const StickyNotes: React.FC<{ settings: JarvisSettings }> = ({ settings }) => {
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('jarvis_sticky_notes');
    return saved ? JSON.parse(saved) : [];
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('jarvis_sticky_notes', JSON.stringify(notes));
  }, [notes]);

  const addNote = () => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      content: '',
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      isPinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
    playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
    if (activeNoteId === id) setActiveNoteId(null);
    playSoundEffect('deny', settings.startup.soundEffectsEnabled);
  };

  const togglePin = (id: string) => {
    setNotes(notes.map(n => n.id === id ? { ...n, isPinned: !n.isPinned } : n));
    playSoundEffect('state_change', settings.startup.soundEffectsEnabled);
  };

  const updateNoteContent = (id: string, content: string) => {
    setNotes(notes.map(n => n.id === id ? { ...n, content, updatedAt: Date.now() } : n));
  };

  const filteredNotes = notes
    .filter(n => n.content.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return b.updatedAt - a.updatedAt;
    });

  const activeNote = notes.find(n => n.id === activeNoteId);

  return (
    <div className="flex h-full overflow-hidden">
      {/* Note List Sidebar */}
      <div className="w-72 border-r border-white/10 bg-black/20 flex flex-col">
        <div className="p-3 space-y-3">
          <button 
            onClick={addNote}
            className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold flex items-center justify-center space-x-2 transition-all shadow-lg shadow-cyan-500/10"
          >
            <Plus className="w-4 h-4" />
            <span>NEW NOTE</span>
          </button>
          
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
            <input 
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-[11px] text-gray-300 focus:outline-none focus:border-cyan-500/50"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
          {filteredNotes.map(note => (
            <div
              key={note.id}
              onClick={() => setActiveNoteId(note.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setActiveNoteId(note.id);
                }
              }}
              tabIndex={0}
              role="button"
              className={`w-full text-left p-3 rounded-xl border transition-all relative group cursor-pointer outline-none focus:ring-1 focus:ring-cyan-500/30 ${
                activeNoteId === note.id 
                  ? 'border-cyan-500/50 bg-cyan-500/10' 
                  : 'border-white/5 bg-white/5 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className={`w-2 h-2 rounded-full ${note.color.split(' ')[0]}`} />
                <div className="flex items-center space-x-1">
                  {note.isPinned && <Pin className="w-3 h-3 text-cyan-400 fill-cyan-400" />}
                  <span className="text-[9px] text-gray-500 font-mono">
                    {new Date(note.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-gray-300 line-clamp-2 leading-relaxed">
                {note.content || <span className="italic text-gray-600">Empty note...</span>}
              </p>
              
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1">
                <button 
                  onClick={(e) => { e.stopPropagation(); togglePin(note.id); }}
                  className="p-1 hover:bg-white/10 rounded"
                >
                  {note.isPinned ? <PinOff className="w-3 h-3 text-gray-400" /> : <Pin className="w-3 h-3 text-gray-400" />}
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}
                  className="p-1 hover:bg-red-500/20 rounded"
                >
                  <Trash className="w-3 h-3 text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Note Editor Area */}
      <div className="flex-1 flex flex-col bg-black/40">
        {activeNote ? (
          <div className="flex-1 flex flex-col p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className={`px-3 py-1 rounded-full text-[10px] font-bold border ${activeNote.color}`}>
                  MEMORANDUM CORE
                </div>
                <div className="flex items-center text-[10px] text-gray-500 font-mono space-x-4">
                  <span className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>MODIFIED: {new Date(activeNote.updatedAt).toLocaleTimeString()}</span>
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                 <button 
                  onClick={() => togglePin(activeNote.id)}
                  className={`p-2 rounded-lg transition-all ${activeNote.isPinned ? 'bg-cyan-500/20 text-cyan-400' : 'hover:bg-white/5 text-gray-500'}`}
                >
                  <Pin className={`w-4 h-4 ${activeNote.isPinned ? 'fill-cyan-400' : ''}`} />
                </button>
                <button 
                  onClick={() => deleteNote(activeNote.id)}
                  className="p-2 hover:bg-red-500/20 text-gray-500 hover:text-red-400 rounded-lg transition-all"
                >
                  <Trash className="w-4 h-4" />
                </button>
              </div>
            </div>

            <textarea
              value={activeNote.content}
              onChange={e => updateNoteContent(activeNote.id, e.target.value)}
              placeholder="Begin drafting tactical notes..."
              className="flex-1 bg-transparent border-none resize-none text-gray-200 font-sans text-base focus:outline-none placeholder:text-gray-700 leading-relaxed custom-scrollbar"
            />

            <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {COLORS.map(c => (
                  <button
                    key={c}
                    onClick={() => setNotes(notes.map(n => n.id === activeNote.id ? { ...n, color: c } : n))}
                    className={`w-6 h-6 rounded-full border-2 transition-all ${c.split(' ')[0]} ${activeNote.color === c ? 'border-white scale-110' : 'border-transparent'}`}
                  />
                ))}
              </div>
              <div className="text-[10px] font-mono text-gray-600">
                AUTO-SAVING TO SECURE BUFFER
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center opacity-40">
            <StickyNote className="w-16 h-16 text-gray-700 mb-4" />
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Digital Stationery Engine</h3>
            <p className="text-[11px] text-gray-600 max-w-xs mt-2">
              Select or create a memorandum to begin persistent thought capture.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
