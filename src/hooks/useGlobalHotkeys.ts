import { useEffect } from 'react';
import { useJarvisStore } from '../stores/jarvisStore';
import { playSoundEffect } from '../utils/soundEffects';

export interface UseGlobalHotkeysOptions {
  /** Optional callback to dismiss component-local overlays/drawers on Escape. */
  onEscape?: () => void;
  /** Whether subtle Web Audio click feedback is enabled. Defaults to true. */
  soundEnabled?: boolean;
}

/**
 * System-level keyboard shortcut manager bound to the hardened Jarvis Zustand store.
 *
 * - Cmd/Ctrl + K : Opens Unified Search (`setUnifiedSearchOpen(true)`)
 * - Cmd/Ctrl + / : Opens Shortcut Guide (`setShortcutGuideOpen(true)`)
 * - Escape       : Dismisses all open modals, drawers, and active dock tools
 */
export function useGlobalHotkeys(options: UseGlobalHotkeysOptions = {}): void {
  const { onEscape, soundEnabled = true } = options;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const hasPrimaryModifier = event.metaKey || event.ctrlKey;
      const keyLower = event.key.toLowerCase();

      // Cmd/Ctrl + K -> Open Unified Search
      if (hasPrimaryModifier && !event.altKey && keyLower === 'k') {
        event.preventDefault();
        useJarvisStore.getState().setUnifiedSearchOpen(true);
        playSoundEffect('click', soundEnabled);
        return;
      }

      // Cmd/Ctrl + / -> Open Shortcut Guide
      if (
        hasPrimaryModifier &&
        !event.altKey &&
        (event.key === '/' || event.code === 'Slash')
      ) {
        event.preventDefault();
        useJarvisStore.getState().setShortcutGuideOpen(true);
        playSoundEffect('click', soundEnabled);
        return;
      }

      // Escape -> Close all open store modals, drawers, and dock overlays
      if (event.key === 'Escape') {
        event.preventDefault();
        const store = useJarvisStore.getState();
        store.setUnifiedSearchOpen(false);
        store.setShortcutGuideOpen(false);
        store.setSecurityMeshOpen(false);
        store.setSettingsOpen(false);
        store.setAiCapabilitiesOpen(false);
        store.setConsolidatedNotificationOpen(false);
        store.setuserDeveloperGuideOpen(false);
        store.setActiveDrawer('none');
        store.setDockActiveTool(null);
        onEscape?.();
        playSoundEffect('click', soundEnabled);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onEscape, soundEnabled]);
}
