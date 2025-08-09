import { useCallback, useRef } from 'react';

export const useAudio = () => {
  const audioContextRef = useRef<AudioContext | null>(null);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const playTone = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.1) => {
    try {
      const audioContext = getAudioContext();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      oscillator.type = type;

      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(volume, audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.warn('Audio playback failed:', error);
    }
  }, [getAudioContext]);

  const playMoveSound = useCallback(() => {
    playTone(800, 0.1, 'square', 0.05);
  }, [playTone]);

  const playWinSound = useCallback(() => {
    // Victory fanfare
    const notes = [523, 659, 784, 1047]; // C, E, G, C (octave higher)
    notes.forEach((note, index) => {
      setTimeout(() => {
        playTone(note, 0.3, 'triangle', 0.08);
      }, index * 150);
    });
  }, [playTone]);

  const playDrawSound = useCallback(() => {
    // Neutral sound
    playTone(400, 0.5, 'sawtooth', 0.03);
  }, [playTone]);

  const playErrorSound = useCallback(() => {
    playTone(200, 0.2, 'square', 0.05);
  }, [playTone]);

  const playAIThinkingSound = useCallback(() => {
    playTone(600, 0.1, 'sine', 0.02);
  }, [playTone]);

  return {
    playMoveSound,
    playWinSound,
    playDrawSound,
    playErrorSound,
    playAIThinkingSound
  };
};