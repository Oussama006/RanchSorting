import React, { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

const BackgroundAudio = ({ active = true, play = false }) => {
  const soundRef = useRef(null);
  const webAudioRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      if (!active || !play) return;
      try {
        if (Platform.OS === 'web') {
          const src = require('./assets/bg.mp3');
          const audio = new Audio(src);
          audio.loop = true;
          audio.volume = 0.3;
          await audio.play().catch(() => {});
          if (cancelled) {
            audio.pause();
            return;
          }
          webAudioRef.current = audio;
        } else {
          const { Audio } = await import('expo-av');
          await Audio.setAudioModeAsync({
            playsInSilentModeIOS: true,
            staysActiveInBackground: false,
          });
          const { sound } = await Audio.Sound.createAsync(
            require('./assets/bg.mp3'),
            { shouldPlay: true, isLooping: true, volume: 0.3 }
          );
          if (cancelled) {
            await sound.unloadAsync();
            return;
          }
          soundRef.current = sound;
        }
      } catch {}
    };
    start();
    return () => {
      cancelled = true;
      if (soundRef.current) {
        soundRef.current.unloadAsync();
        soundRef.current = null;
      }
      if (webAudioRef.current) {
        webAudioRef.current.pause();
        webAudioRef.current = null;
      }
    };
  }, [active, play]);

  return null;
};

export default BackgroundAudio;
