export class AudioManager {
  private static audioContext: AudioContext | null = null;
  private static sounds: Map<string, HTMLAudioElement> = new Map();

  static async initialize() {
    if (typeof window === 'undefined') return;
    
    try {
      this.audioContext = new AudioContext();
      this.preloadSounds();
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
  }

  private static preloadSounds() {
    // Create audio elements for different sounds
    const soundUrls = {
      'incoming-call': this.generateTone(480, 620, 2000), // Dual tone
      'outgoing-call': this.generateTone(440, 480, 2000), // Dual tone
      'notification': this.generateTone(800, 0, 300), // Single short beep
      'message': this.generateTone(600, 0, 200), // Short message sound
      'success': this.generateTone(523, 659, 150), // C to E
      'error': this.generateTone(200, 150, 300), // Low buzz
    };

    // In production, you'd use actual audio files:
    // const soundUrls = {
    //   'incoming-call': '/sounds/incoming-call.mp3',
    //   'outgoing-call': '/sounds/outgoing-call.mp3',
    //   ...
    // };
  }

  private static generateTone(freq1: number, freq2: number, duration: number): string {
    if (!this.audioContext) return '';
    
    // Generate a simple tone using Web Audio API
    // This creates a data URL with generated audio
    // For production, use actual audio files
    return '';
  }

  static playSound(soundName: string, loop: boolean = false) {
    if (typeof window === 'undefined') return null;

    try {
      const audio = this.createBeep(soundName);
      if (!audio) return null;

      audio.loop = loop;
      audio.volume = 0.5;
      
      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch((error) => {
          console.warn('Audio play failed:', error);
        });
      }

      return audio;
    } catch (error) {
      console.error('Failed to play sound:', error);
      return null;
    }
  }

  private static createBeep(type: string): HTMLAudioElement | null {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }

    const audio = new Audio();
    
    // Use Web Audio API to generate tones
    const context = this.audioContext;
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(context.destination);

    switch (type) {
      case 'incoming-call':
        oscillator.frequency.value = 480;
        gainNode.gain.value = 0.3;
        audio.setAttribute('data-duration', '2000');
        break;
      case 'outgoing-call':
        oscillator.frequency.value = 440;
        gainNode.gain.value = 0.3;
        audio.setAttribute('data-duration', '2000');
        break;
      case 'notification':
        oscillator.frequency.value = 800;
        gainNode.gain.value = 0.2;
        audio.setAttribute('data-duration', '200');
        break;
      case 'message':
        oscillator.frequency.value = 600;
        gainNode.gain.value = 0.2;
        audio.setAttribute('data-duration', '150');
        break;
      default:
        oscillator.frequency.value = 440;
        gainNode.gain.value = 0.2;
    }

    return audio;
  }

  static stopSound(audio: HTMLAudioElement | null) {
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
  }

  static stopAllSounds() {
    this.sounds.forEach((audio) => {
      this.stopSound(audio);
    });
    this.sounds.clear();
  }

  // Simple tone generation for notifications
  static playTone(frequency: number, duration: number = 200) {
    if (typeof window === 'undefined') return;

    try {
      if (!this.audioContext) {
        this.audioContext = new AudioContext();
      }

      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration / 1000);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + duration / 1000);
    } catch (error) {
      console.error('Failed to play tone:', error);
    }
  }

  static playIncomingCallRing() {
    // Play a continuous ringing tone
    this.playTone(480, 400);
    setTimeout(() => this.playTone(620, 400), 450);
  }

  static playOutgoingCallRing() {
    this.playTone(440, 400);
    setTimeout(() => this.playTone(480, 400), 450);
  }

  static playNotificationSound() {
    this.playTone(800, 200);
  }

  static playMessageSound() {
    this.playTone(600, 150);
  }
}

// Initialize on load
if (typeof window !== 'undefined') {
  AudioManager.initialize();
}
