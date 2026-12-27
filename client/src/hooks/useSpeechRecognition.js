import { useCallback, useEffect, useRef, useState } from "react";

export function useSpeechRecognition({ onTranscript, language = "en-US" } = {}) {
  const Recognition = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
  const recognitionRef = useRef(null);
  const keepListeningRef = useRef(false);
  const onTranscriptRef = useRef(onTranscript);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [permission, setPermission] = useState("unknown");
  const [error, setError] = useState(null);

  useEffect(() => { onTranscriptRef.current = onTranscript; }, [onTranscript]);

  const stop = useCallback(() => {
    keepListeningRef.current = false;
    recognitionRef.current?.stop();
    setIsListening(false);
    setInterimTranscript("");
  }, []);

  useEffect(() => () => {
    keepListeningRef.current = false;
    recognitionRef.current?.abort();
  }, []);

  const start = useCallback(async () => {
    if (!Recognition) {
      setError("Speech recognition is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setPermission("granted");
    } catch (permissionError) {
      setPermission("denied");
      setError(permissionError.name === "NotAllowedError" ? "Microphone permission was denied." : "The microphone is unavailable.");
      return;
    }

    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language;
    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const text = event.results[index][0].transcript;
        if (event.results[index].isFinal) finalText += text;
        else interimText += text;
      }
      setInterimTranscript(interimText);
      if (finalText.trim()) onTranscriptRef.current?.(finalText.trim());
    };
    recognition.onerror = (event) => {
      if (event.error === "aborted") return;
      const recoverable = ["no-speech", "network"].includes(event.error);
      setError(recoverable ? "Listening was interrupted; reconnecting…" : `Speech recognition error: ${event.error}`);
      if (!recoverable) keepListeningRef.current = false;
    };
    recognition.onend = () => {
      if (keepListeningRef.current) {
        window.setTimeout(() => {
          try { recognition.start(); } catch { keepListeningRef.current = false; setIsListening(false); }
        }, 300);
      } else {
        setIsListening(false);
      }
    };

    recognitionRef.current = recognition;
    keepListeningRef.current = true;
    setError(null);
    setIsListening(true);
    recognition.start();
  }, [Recognition, language]);

  return { supported: Boolean(Recognition), isListening, interimTranscript, permission, error, start, stop };
}
