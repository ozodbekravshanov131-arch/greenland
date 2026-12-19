import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * SpeechSynthesis wrapper.
 * - Uses a native Uzbek voice when available, then an optional audio endpoint.
 * - `speaking` state drives the animated wave UI.
 * - Cancels speech automatically on unmount (also covers tab changes,
 *   because inactive tabs are unmounted by App).
 */
export function useSpeech() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const edgeEndpoint = import.meta.env.VITE_EDGE_TTS_URL as string | undefined;
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    audioRef.current?.pause();
    audioRef.current = null;
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    if (supported) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    async (text: string) => {
      if (!text) return;
      stop();
      const voice = supported ? window.speechSynthesis.getVoices().find((item) => /^uz(?:-|$)/i.test(item.lang)) : undefined;
      if (supported && voice) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.rate = 0.95;
        utterance.onstart = () => setSpeaking(true);
        utterance.onend = () => setSpeaking(false);
        utterance.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utterance);
        setSpeaking(true);
        return;
      }

      if (edgeEndpoint) {
        const controller = new AbortController();
        abortRef.current = controller;
        setSpeaking(true);
        try {
          const response = await fetch(edgeEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, language: 'uz-UZ' }),
            signal: controller.signal,
          });
          if (!response.ok) throw new Error('Voice endpoint request failed');
          const audioUrl = URL.createObjectURL(await response.blob());
          objectUrlRef.current = audioUrl;
          const audio = new Audio(audioUrl);
          audioRef.current = audio;
          audio.onended = () => stop();
          audio.onerror = () => stop();
          await audio.play();
          return;
        } catch {
          if (!controller.signal.aborted && supported) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'uz-UZ';
            utterance.rate = 0.95;
            utterance.onstart = () => setSpeaking(true);
            utterance.onend = () => setSpeaking(false);
            utterance.onerror = () => setSpeaking(false);
            window.speechSynthesis.speak(utterance);
            return;
          }
        } finally {
          if (abortRef.current === controller) abortRef.current = null;
        }
      }

      if (supported) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'uz-UZ';
        utterance.rate = 0.95;
        utterance.onstart = () => setSpeaking(true);
        utterance.onend = () => setSpeaking(false);
        utterance.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utterance);
      }
    },
    [edgeEndpoint, stop, supported],
  );

  // Cancel speech when the component (or tab) unmounts.
  useEffect(() => () => stop(), [stop]);

  return { speaking, supported: supported || Boolean(edgeEndpoint), speak, stop };
}
