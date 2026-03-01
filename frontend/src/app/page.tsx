"use client";

import { useState } from "react";

export default function Home() {
  const [url, setUrl] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [resultVideo, setResultVideo] = useState<string | null>(null);

  const handleDubbing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setError(null);
    setIsProcessing(true);
    setProgress(5);
    setStatusText("درخواست بھیجی جا رہی ہے..."); // Sending request...

    try {
      // 1. Send URL to backend to start job
      const res = await fetch("http://localhost:8000/api/dub", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!res.ok) throw new Error("Failed to start dubbing job");
      const data = await res.json();
      const jobId = data.job_id;

      // 2. Connect to WebSocket for progress
      const ws = new WebSocket(`ws://localhost:8000/ws/progress/${jobId}`);

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.progress !== undefined) setProgress(msg.progress);
        if (msg.statusText) setStatusText(msg.statusText);

        if (msg.progress === 100) {
          setIsProcessing(false);
          // If the real processing returned a URL, use it, otherwise fallback
          const finalUrl = msg.result || "https://www.w3schools.com/html/mov_bbb.mp4";
          setResultVideo(finalUrl);
          ws.close();
        }
      };

      ws.onerror = () => {
        setError("رابطہ منقطع ہو گیا، براہ کرم دوبارہ کوشش کریں۔");
        setIsProcessing(false);
        ws.close();
      };

    } catch (err: any) {
      setError("کچھ غلط ہو گیا، براہ کرم دوبارہ کوشش کریں۔");
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-10 py-6">

      {/* Hero Section */}
      <div className="text-center space-y-4 max-w-2xl">
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
          اپنی پسندیدہ ویڈیوز کو <span className="gradient-text">اردو میں ڈب کریں</span>
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          یوٹیوب، فیس بک، ٹک ٹاک، یا انسٹاگرام کی ویڈیو کا لنک درج کریں اور اصل پس منظر کی آواز کے ساتھ اعلیٰ معیار کی اردو ڈبنگ حاصل کریں۔
        </p>
      </div>

      {/* Input Form */}
      <div className="w-full max-w-xl glass-panel p-6 rounded-2xl">
        <form onSubmit={handleDubbing} className="flex flex-col gap-4">
          <label htmlFor="url" className="text-sm font-semibold text-gray-700 dark:text-gray-200">
            ویڈیو کا لنک (URL) یہاں چسپاں کریں:
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="url"
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              required
              className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-left"
              dir="ltr"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={isProcessing}
            />
            <button
              type="submit"
              disabled={isProcessing || !url}
              className="px-6 py-3 rounded-xl font-bold text-white bg-emerald-500 hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 disabled:opacity-50 transition-all shadow-md"
            >
              {isProcessing ? "پروسیسنگ..." : "ڈب کریں۔"}
            </button>
          </div>
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </form>
      </div>

      {/* Progress Dashboard */}
      {isProcessing && (
        <div className="w-full max-w-xl glass-panel p-6 rounded-2xl animate-in fade-in zoom-in duration-300">
          <h3 className="text-xl font-bold mb-4">آپ کی ویڈیو تیار ہو رہی ہے...</h3>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 mb-4 overflow-hidden relative">
            <div
              className="bg-emerald-500 h-4 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
            <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
          </div>
          <p className="text-center font-medium text-gray-700 dark:text-gray-300">{statusText}</p>
        </div>
      )}

      {/* Video Player Result */}
      {resultVideo && !isProcessing && (
        <div className="w-full max-w-3xl glass-panel p-6 rounded-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h3 className="text-2xl font-bold mb-6 text-emerald-600 dark:text-emerald-400">تیار شدہ ویڈیو</h3>
          <div className="aspect-video bg-black rounded-lg overflow-hidden relative shadow-lg">
            <video controls className="w-full h-full object-contain" autoPlay>
              {/* Dummy video for testing playback since real video generation is mocked */}
              <source src={resultVideo || ""} type="video/mp4" />
              آپ کا براؤزر ویڈیو ٹیگ کو سپورٹ نہیں کرتا۔
            </video>
          </div>
          <div className="mt-6 flex justify-center gap-4">
            <a
              href={resultVideo || ""}
              download="urdu_dubbed_video.mp4"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-2 rounded-lg font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow flex items-center justify-center cursor-pointer"
            >
              ڈاؤن لوڈ کریں
            </a>
            <button
              onClick={() => { setResultVideo(null); setUrl(""); setProgress(0); }}
              className="px-6 py-2 rounded-lg font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 dark:text-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 transition-colors"
            >
              نئی ویڈیو ڈب کریں
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
