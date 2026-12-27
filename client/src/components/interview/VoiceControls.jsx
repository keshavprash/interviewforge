import { CircleStop, Mic, MicOff, Pause, Play, RotateCcw, Volume2 } from "lucide-react";

export function VoiceControls({ recognition, speech, question }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950/60" aria-label="Voice controls">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={recognition.isListening ? recognition.stop : recognition.start} disabled={!recognition.supported}
          className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 ${recognition.isListening ? "bg-rose-600" : "bg-teal-700"}`}>
          {recognition.isListening ? <MicOff size={17} /> : <Mic size={17} />}
          {recognition.isListening ? "Stop listening" : "Start dictation"}
        </button>
        <button type="button" onClick={() => speech.play(question)} disabled={!speech.supported || !question} className="rounded-lg border p-2 dark:border-slate-700" aria-label="Read question aloud"><Volume2 size={17} /></button>
        <button type="button" onClick={speech.status === "paused" ? speech.resume : speech.pause} disabled={speech.status === "idle"} className="rounded-lg border p-2 disabled:opacity-40 dark:border-slate-700" aria-label={speech.status === "paused" ? "Resume speech" : "Pause speech"}>{speech.status === "paused" ? <Play size={17} /> : <Pause size={17} />}</button>
        <button type="button" onClick={speech.stop} disabled={speech.status === "idle"} className="rounded-lg border p-2 disabled:opacity-40 dark:border-slate-700" aria-label="Stop speech"><CircleStop size={17} /></button>
        <button type="button" onClick={() => speech.play(question)} disabled={!question} className="rounded-lg border p-2 disabled:opacity-40 dark:border-slate-700" aria-label="Replay question"><RotateCcw size={17} /></button>
        <label className="ml-auto text-xs text-slate-500">
          Voice
          <select value={speech.voiceURI} onChange={(event) => speech.setVoiceURI(event.target.value)} className="ml-2 max-w-48 rounded-md border bg-white p-2 text-sm dark:border-slate-700 dark:bg-slate-900">
            {speech.voices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} ({voice.lang})</option>)}
          </select>
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-xs" role="status" aria-live="polite">
        <span className={`inline-flex items-center gap-1 ${recognition.isListening ? "text-rose-600" : "text-slate-500"}`}><span className={`h-2 w-2 rounded-full ${recognition.isListening ? "animate-pulse bg-rose-500" : "bg-slate-400"}`} />{recognition.isListening ? "Recording" : "Microphone idle"}</span>
        <span className="text-slate-500">Permission: {recognition.permission}</span>
        {!recognition.supported && <span className="text-amber-600">Speech recognition is unavailable in this browser.</span>}
        {recognition.error && <span className="text-rose-600">{recognition.error}</span>}
      </div>
    </div>
  );
}
