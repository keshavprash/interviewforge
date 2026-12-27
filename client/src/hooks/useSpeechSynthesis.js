import { useCallback, useEffect, useState } from "react";

export function useSpeechSynthesis() {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [voices, setVoices] = useState([]);
  const [voiceURI, setVoiceURI] = useState("");
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    if (!supported) return undefined;
    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      setVoices(available);
      setVoiceURI((current) => current || available.find((voice) => voice.lang.startsWith("en"))?.voiceURI || available[0]?.voiceURI || "");
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const play = useCallback((text) => {
    if (!supported || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voices.find((voice) => voice.voiceURI === voiceURI) || null;
    utterance.onstart = () => setStatus("playing");
    utterance.onpause = () => setStatus("paused");
    utterance.onresume = () => setStatus("playing");
    utterance.onend = () => setStatus("idle");
    utterance.onerror = () => setStatus("idle");
    window.speechSynthesis.speak(utterance);
  }, [supported, voiceURI, voices]);

  const pause = useCallback(() => { window.speechSynthesis?.pause(); setStatus("paused"); }, []);
  const resume = useCallback(() => { window.speechSynthesis?.resume(); setStatus("playing"); }, []);
  const stop = useCallback(() => { window.speechSynthesis?.cancel(); setStatus("idle"); }, []);

  return { supported, voices, voiceURI, setVoiceURI, status, play, pause, resume, stop };
}
