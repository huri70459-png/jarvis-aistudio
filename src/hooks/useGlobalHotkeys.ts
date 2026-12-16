import { useEffect } from 'react';
import { useJarvisStore } from '../stores/jarvisStore';
import { playSoundEffect } from '../utils/soundEffects';

export interface UseGlobalHotkeysOptions {
  /**
   * Optional callback to dismiss component-local overlays/drawers on Escape.
   * Return `true` if a local overlay was closed so lower-priority modals stay untouched.
   */
  onEscape?: () => boolean | void;
  /** Whether subtle Web Audio click feedback is enabled. Defaults to true. */
  soundEnabled?: boolean;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

/**
 * System-level keyboard shortcut manager bound to the hardened Jarvis Zustand store.
 *
 * - Cmd/Ctrl + K : Opens Unified Search (`setUnifiedSearchOpen(true)`)
 * - Cmd/Ctrl + / : Opens Shortcut Guide (`setShortcutGuideOpen(true)`)
 * - Alt + S      : Toggles Settings Modal (`setSettingsOpen(!isSettingsOpen)`)
 * - Escape       : Closes the TOPMOST open modal/overlay only
 *                  (search > settings > security > aiDeck > notifications > local/toolbox > guide > drawer)
 */
export function useGlobalHotkeys(options: UseGlobalHotkeysOptions = {}): void {
  const { onEscape, soundEnabled = true } = options;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const hasPrimaryModifier = event.metaKey || event.ctrlKey;
      const keyLower = event.key.toLowerCase();
      const editable = isEditableTarget(event.target);

      // Cmd/Ctrl + K -> Open Unified Search (works even inside inputs)
      if (hasPrimaryModifier && !event.altKey && keyLower === 'k') {
        event.preventDefault();
        useJarvisStore.getState().setUnifiedSearchOpen(true);
        playSoundEffect('click', soundEnabled);
        return;
      }

      // Cmd/Ctrl + / -> Open Shortcut Guide (works even inside inputs)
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

      // Alt + S -> Toggle Settings Modal (matches button title hint "Open Settings (Alt+S)")
      if (event.altKey && !hasPrimaryModifier && !event.repeat && keyLower === 's') {
        event.preventDefault();
        const store = useJarvisStore.getState();
        store.setSettingsOpen(!store.isSettingsOpen);
        playSoundEffect('click', soundEnabled);
        return;
      }

      // Escape -> Close TOPMOST open modal/overlay only (search > settings > toolbox > guide)
      if (event.key === 'Escape') {
        const store = useJarvisStore.getState();

        if (store.isUnifiedSearchOpen) {
          event.preventDefault();
          store.setUnifiedSearchOpen(false);
          playSoundEffect('click', soundEnabled);
          return;
        }
        if (store.isSettingsOpen) {
          event.preventDefault();
          store.setSettingsOpen(false);
          playSoundEffect('click', soundEnabled);
          return;
        }
        if (store.isSecurityMeshOpen) {
          event.preventDefault();
          store.setSecurityMeshOpen(false);
          playSoundEffect('click', soundEnabled);
          return;
        }
        if (store.isAiCapabilitiesOpen) {
          event.preventDefault();
          store.setAiCapabilitiesOpen(false);
          playSoundEffect('click', soundEnabled);
          return;
        }
        if (store.isConsolidatedNotificationOpen) {
          event.preventDefault();
          store.setConsolidatedNotificationOpen(false);
          playSoundEffect('click', soundEnabled);
          return;
        }
        if (onEscape?.()) {
          event.preventDefault();
          playSoundEffect('click', soundEnabled);
          return;
        }
        if (store.isShortcutGuideOpen) {
          event.preventDefault();
          store.setShortcutGuideOpen(false);
          playSoundEffect('click', soundEnabled);
          return;
        }
        if (store.isUserDeveloperGuideOpen) {
          event.preventDefault();
          store.setuserDeveloperGuideOpen(false);
          playSoundEffect('click', soundEnabled);
          return;
        }
        if (store.activeDrawer !== 'none' || store.dockActiveTool !== null) {
          event.preventDefault();
          store.setActiveDrawer('none');
          store.setDockActiveTool(null);
          playSoundEffect('click', soundEnabled);
          return;
        }
        return;
      }

      // Ignore any other non-Cmd/Ctrl shortcuts while typing in editable elements
      if (editable) return;
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onEscape, soundEnabled]);
}
