import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Keyboard, Command, Shield, Zap, Sparkles, Layers, Sliders } from 'lucide-react';
import { JarvisSettings } from '../types';
import { playSoundEffect } from '../utils/soundEffects';

interface ShortcutGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: JarvisSettings;
  soundEnabled: boolean;
}

export const ShortcutGuideModal: React.FC<ShortcutGuideModalProps> = ({
  isOpen,
  onClose,
  settings,
  soundEnabled,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        playSoundEffect('click', soundEnabled);
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, soundEnabled]);

  if (!isOpen) return null;

  const hotkeyCategories = [
    {
      title: 'Navigation & Core HUD',
      icon: <Command className="w-4 h-4 text-cyan-400" />,
      shortcuts: [
        { label: 'Toggle AI Capabilities Deck', combo: 'Alt + A / Alt + J' },
        { label: 'Toggle Shortcut Guide', combo: 'Shift + / ( ? )' },
        { label: 'Toggle Settings Panel', combo: settings.hotkeys.toggleSettings || 'Alt + S' },
        { label: 'Toggle Telemetry Left Drawer', combo: settings.hotkeys.toggleLeftDrawer || 'Alt + H' },
        { label: 'Toggle Subagent Right Drawer', combo: settings.hotkeys.toggleRightDrawer || 'Alt + M' },
        { label: 'Toggle Advanced Toolbox', combo: settings.hotkeys.toggleToolbox || 'Alt + T' },
        { label: 'Focus Command Core Input', combo: settings.hotkeys.focusCommandInput || 'Ctrl + K' },
      ],
    },
    {
      title: 'Execution & Security',
      icon: <Shield className="w-4 h-4 text-emerald-400" />,
      shortcuts: [
        { label: 'Emergency Halt (System Freeze)', combo: settings.hotkeys.emergencyHalt || 'Escape / Esc' },
        { label: 'Clear Console / Execution Logs', combo: settings.hotkeys.clearConsole || 'Ctrl + L' },
        { label: 'Push-to-Talk Voice Stream', combo: settings.hotkeys.pushToTalk || 'Space / PTT' },
      ],
    },
    {
      title: 'Workspace Interaction',
      icon: <Layers className="w-4 h-4 text-amber-400" />,
      shortcuts: [
        { label: 'Drag & Drop Bento Widgets', combo: 'Mouse Drag Header' },
        { label: 'Toggle Widget Expansion (Full / Span)', combo: 'Widget Header Expand Button' },
        { label: 'Access Blueprint & Specs', combo: 'Top Nav "BLUEPRINT" Tab' },
      ],
    },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="relative w-full max-w-2xl bg-[#0b0c10] border border-cyan-500/30 rounded-2xl shadow-2xl overflow-hidden text-gray-200"
        >
          {/* WinUI 3 ContentDialog Fixed Header */}
          <div className="flex items-center justify-between px-6 py-4 bg-[#11131a] border-b border-white/10 shrink-0">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                <Keyboard className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-mono font-bold tracking-wider text-cyan-400 uppercase">
                  Overlay Keyboard Shortcut Guide
                </h2>
                <p className="text-xs font-mono text-gray-400">
                  Active Hotkeys &amp; Navigation Reference // J.A.R.V.I.S. Command Core
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                playSoundEffect('click', soundEnabled);
                onClose();
              }}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all border border-white/10 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
              aria-label="Close Shortcut Guide"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* WinUI 3 ContentDialog Scrollable Body */}
          <div className="p-6 max-h-[65vh] overflow-y-auto space-y-6">
            {hotkeyCategories.map((cat, idx) => (
              <div key={idx} className="space-y-3">
                <div className="flex items-center space-x-2 text-xs font-mono font-bold text-gray-300 uppercase tracking-wider border-b border-white/5 pb-2">
                  {cat.icon}
                  <span>{cat.title}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {cat.shortcuts.map((sc, sIdx) => (
                    <div
                      key={sIdx}
                      className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5 hover:border-cyan-500/30 transition-all group"
                    >
                      <span className="text-xs font-sans text-gray-300 group-hover:text-cyan-300 transition-colors">
                        {sc.label}
                      </span>
                      <kbd className="px-2.5 py-1 text-xs font-mono font-bold bg-black/50 text-cyan-400 border border-cyan-500/20 rounded-md shadow-inner">
                        {sc.combo}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* WinUI 3 ContentDialog Standard Bottom Action Bar */}
          <div className="flex items-center justify-between px-6 py-3 bg-[#11131a] border-t border-white/10 text-xs font-mono shrink-0">
            <span className="text-gray-400 text-[11px]">Tip: Press <strong className="text-cyan-400 font-bold">Shift + /</strong> anywhere to toggle this guide.</span>
            <button
              type="button"
              onClick={() => {
                playSoundEffect('confirm', soundEnabled);
                onClose();
              }}
              className="px-5 py-2 rounded-sm bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs transition-all shadow-md focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:outline-none"
            >
              Done &amp; Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
