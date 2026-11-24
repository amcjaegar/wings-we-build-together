import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { audioEngine, type SfxName } from '../audio/engine';
import { bookConfig } from '../data/config';

audioEngine.configure(bookConfig.audio);

/** React bindings for the audio engine. */
export function useAudio() {
  const state = useSyncExternalStore(audioEngine.subscribe, audioEngine.getSnapshot);

  // Find out which audio files exist as soon as the page loads (silent).
  useEffect(() => {
    void audioEngine.prepare();
  }, []);

  const start = useCallback(() => audioEngine.start(), []);
  const play = useCallback((name: SfxName) => audioEngine.play(name), []);
  const setMusicOn = useCallback((on: boolean) => audioEngine.setMusicOn(on), []);
  const setVolume = useCallback((v: number) => audioEngine.setVolume(v), []);
  const setChapterMusic = useCallback((src?: string) => void audioEngine.setChapterMusic(src), []);

  return { ...state, start, play, setMusicOn, setVolume, setChapterMusic };
}
