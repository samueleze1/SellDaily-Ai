/**
 * SellDaily AI - Professional UI Sound Service
 * 
 * Provides subtle, lightweight, non-intrusive sound confirmation using the Web Audio API.
 * - 0KB external download overhead (pure synthesis)
 * - Complies strictly with browser autoplay policies (no audio on startup)
 * - Graceful fallback on silent/restricted browsers or mobile webviews
 * - User preference persisted via localStorage ('selldaily_sound_enabled')
 */

const SOUND_STORAGE_KEY = 'selldaily_sound_enabled';

class SoundService {
  private audioCtx: AudioContext | null = null;
  private hasUserInteracted = false;
  private playedNotificationIds = new Set<string>();
  private listeners = new Set<(enabled: boolean) => void>();

  constructor() {
    // Listen for the first user interaction to safely unlock the AudioContext per browser autoplay rules
    if (typeof window !== 'undefined') {
      const unlockInteraction = () => {
        this.hasUserInteracted = true;
        window.removeEventListener('pointerdown', unlockInteraction);
        window.removeEventListener('keydown', unlockInteraction);
        window.removeEventListener('touchstart', unlockInteraction);
      };

      window.addEventListener('pointerdown', unlockInteraction, { capture: true, passive: true });
      window.addEventListener('keydown', unlockInteraction, { capture: true, passive: true });
      window.addEventListener('touchstart', unlockInteraction, { capture: true, passive: true });
    }
  }

  /**
   * Check whether notification sounds are enabled by the merchant.
   * Default is true.
   */
  public isSoundEnabled(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      const saved = localStorage.getItem(SOUND_STORAGE_KEY);
      if (saved === null) return true; // Default ON
      return saved === 'true';
    } catch {
      return true;
    }
  }

  /**
   * Set user preference and persist to localStorage
   */
  public setSoundEnabled(enabled: boolean): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, enabled ? 'true' : 'false');
      this.listeners.forEach((fn) => fn(enabled));
    } catch (err) {
      console.warn('[SoundService] Could not persist sound preference:', err);
    }
  }

  /**
   * Subscribe to sound preference changes
   */
  public onPreferenceChange(callback: (enabled: boolean) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  /**
   * Safely obtain or initialize the AudioContext
   */
  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    try {
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) return null;
        this.audioCtx = new AudioContextClass();
      }

      if (this.audioCtx.state === 'suspended' && this.hasUserInteracted) {
        this.audioCtx.resume().catch(() => {
          // Handled silently if browser restrictions apply
        });
      }

      return this.audioCtx;
    } catch {
      return null;
    }
  }

  /**
   * 1. SUCCESS SOUND:
   * Short, soft confirmation chime for recording a sale, adding a product, adding a customer,
   * or saving important business profile settings.
   * Dual harmonious sine chime (D5 -> G5) with gentle exponential decay.
   */
  public playSuccessSound(forcePreview = false): void {
    if (!forcePreview && !this.isSoundEnabled()) return;
    if (!this.hasUserInteracted && !forcePreview) return;

    try {
      const ctx = this.getAudioContext();
      if (!ctx || ctx.state === 'suspended') return;

      const now = ctx.currentTime;

      // Note 1: 587.33 Hz (D5) - soft confirmation
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now);

      gain1.gain.setValueAtTime(0.0001, now);
      gain1.gain.linearRampToValueAtTime(0.07, now + 0.015);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.12);

      // Note 2: 783.99 Hz (G5) - gentle upward chime
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(783.99, now + 0.06);

      gain2.gain.setValueAtTime(0.0001, now + 0.06);
      gain2.gain.linearRampToValueAtTime(0.08, now + 0.08);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.06);
      osc2.stop(now + 0.22);
    } catch {
      // Audio playback fails safely without interrupting application flow
    }
  }

  /**
   * 2. NOTIFICATION SOUND:
   * Short, professional notification tone for new important customer/order notifications,
   * business alerts, or follow-up reminders.
   * Prevents playing repeatedly for the same notification ID.
   */
  public playNotificationSound(notificationId?: string, forcePreview = false): void {
    if (notificationId) {
      if (this.playedNotificationIds.has(notificationId)) {
        return; // Do not play sounds repeatedly for the same notification
      }
      this.playedNotificationIds.add(notificationId);
    }

    if (!forcePreview && !this.isSoundEnabled()) return;
    if (!this.hasUserInteracted && !forcePreview) return;

    try {
      const ctx = this.getAudioContext();
      if (!ctx || ctx.state === 'suspended') return;

      const now = ctx.currentTime;

      // Bell chime tone (E5: 659.25 Hz -> A5: 880 Hz)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, now);
      osc.frequency.setValueAtTime(880, now + 0.05);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.065, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      // Safe no-op
    }
  }

  /**
   * 3. ERROR SOUND:
   * Short, subtle error tone for serious business errors only (not minor input validation).
   * Soft descending neutral tone (240 Hz -> 200 Hz).
   */
  public playErrorSound(forcePreview = false): void {
    if (!forcePreview && !this.isSoundEnabled()) return;
    if (!this.hasUserInteracted && !forcePreview) return;

    try {
      const ctx = this.getAudioContext();
      if (!ctx || ctx.state === 'suspended') return;

      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.linearRampToValueAtTime(196, now + 0.14);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } catch {
      // Safe no-op
    }
  }
}

export const soundService = new SoundService();
