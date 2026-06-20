import { useState, useRef } from "react";
import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

export default function App() {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState("idle"); // idle | recording | transcribing | summarizing | done

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    setError("");
    setTranscript("");
    setSummary("");
    setStep("recording");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"]
        .find((m) => MediaRecorder.isTypeSupported(m)) || "";

      const mr = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      chunksRef.current = [];

      mr.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      mr.onstop = () => handleStop(stream, mimeType);
      mr.start(250);
      mediaRecorderRef.current = mr;
      setRecording(true);
    } catch (err) {
      setError("Microphone access denied. Please allow mic permission.");
      setStep("idle");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const handleStop = async (stream, mimeType) => {
    stream.getTracks().forEach((t) => t.stop());
    setStep("transcribing");
    setLoading(true);

    try {
      // Step 1 — Transcribe
      const ext = mimeType.includes("mp4") ? "mp4" : "webm";
      const blob = new Blob(chunksRef.current, { type: mimeType || "audio/webm" });
      const fd = new FormData();
      fd.append("file", blob, `audio.${ext}`);

      const { data: transcribeData } = await axios.post(
        `${BACKEND_URL}/transcribe`,
        fd
      );
      const text = transcribeData.transcript;
      setTranscript(text);

      // Step 2 — Summarize
      setStep("summarizing");
      const { data: summaryData } = await axios.post(
        `${BACKEND_URL}/summarize`,
        { transcript: text }
      );
      setSummary(summaryData.summary);
      setStep("done");

    } catch (err) {
      setError("Something went wrong. Please try again.");
      setStep("idle");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setTranscript("");
    setSummary("");
    setError("");
    setStep("idle");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center px-4 py-12">

      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-2">🎙 AI Notes Summarizer</h1>
        <p className="text-slate-400 text-sm">
          Speak your notes — AI will transcribe and summarize them instantly.
        </p>
      </div>

      {/* Record Button */}
      <div className="flex flex-col items-center gap-4 mb-10">
        {!recording ? (
          <button
            onClick={startRecording}
            disabled={loading}
            className="w-24 h-24 rounded-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50 flex items-center justify-center text-4xl shadow-lg transition hover:scale-105"
          >
            🎙
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="w-24 h-24 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center text-4xl shadow-lg animate-pulse transition"
          >
            ⏹
          </button>
        )}

        {/* Status */}
        <p className="text-sm text-slate-400">
          {step === "idle" && "Click to start recording"}
          {step === "recording" && "🔴 Recording... Click to stop"}
          {step === "transcribing" && "⏳ Transcribing audio..."}
          {step === "summarizing" && "🤖 Generating summary..."}
          {step === "done" && "✅ Done!"}
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="w-full max-w-2xl bg-red-950/60 border border-red-800 text-red-300 text-sm px-4 py-3 rounded-xl mb-6">
          ⚠️ {error}
        </div>
      )}

      {/* Transcript */}
      {transcript && (
        <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-lg">📄 Transcript</h2>
            <button
              onClick={() => navigator.clipboard.writeText(transcript)}
              className="text-xs text-slate-400 hover:text-white transition"
            >
              Copy
            </button>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
            {transcript}
          </p>
        </div>
      )}

      {/* Summary */}
      {summary && (
        <div className="w-full max-w-2xl bg-slate-900 border border-violet-800/50 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-lg text-violet-300">📝 AI Summary</h2>
            <button
              onClick={() => navigator.clipboard.writeText(summary)}
              className="text-xs text-slate-400 hover:text-white transition"
            >
              Copy
            </button>
          </div>
          <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
            {summary}
          </div>
        </div>
      )}

      {/* Reset Button */}
      {step === "done" && (
        <button
          onClick={reset}
          className="mt-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-medium transition"
        >
          🔄 Record Again
        </button>
      )}

    </div>
  );
}