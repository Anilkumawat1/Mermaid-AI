import { useState, useEffect } from 'react';
import {
  Send,
  Download,
  Sparkles,
  Image as ImageIcon,
  Loader2,
  Code,
  RefreshCw,
  Copy,
  Check,
  PenLine,
  MessageSquare,
  Maximize2,
  X
} from 'lucide-react';

function App() {
  const [prompt, setPrompt] = useState('');
  const [mermaidCode, setMermaidCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('prompt'); // 'prompt' or 'code'
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError('');
    setImageUrl(null);
    setMermaidCode('');

    try {
      const response = await fetch('http://localhost:8081/api/mermaid/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate diagram');
      }

      const data = await response.json();
      setMermaidCode(data.mermaidCode);
      setImageUrl(`data:image/png;base64,${data.imageBase64}`);
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please check if the backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateDiagram = async () => {
    if (!mermaidCode.trim()) return;

    setIsUpdating(true);
    setError('');

    try {
      const response = await fetch('http://localhost:8081/api/mermaid/convert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mermaidCode }),
      });

      if (!response.ok) {
        throw new Error('Failed to update diagram');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setImageUrl(url);
    } catch (err) {
      console.error(err);
      setError('Failed to update diagram from code.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDownload = (e) => {
    e.stopPropagation();
    if (imageUrl) {
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = 'flow-diagram.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const copyToClipboard = async () => {
    if (mermaidCode) {
      await navigator.clipboard.writeText(mermaidCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen p-2 md:p-4 flex flex-col items-center font-sans text-slate-200">

      {/* Fullscreen Viewer */}
      {isFullscreen && imageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsFullscreen(false)}
        >
          {/* Close Button - Outside image container for better visibility */}
          <button
            onClick={() => setIsFullscreen(false)}
            className="absolute top-4 right-4 z-[60] p-3 bg-black/60 hover:bg-black/80 backdrop-blur-md rounded-full text-white transition-all shadow-xl border border-white/20 hover:scale-110"
            title="Close (Esc)"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="relative max-w-full max-h-full overflow-auto bg-white rounded-lg p-2 md:p-8" onClick={(e) => e.stopPropagation()}>
            <img
              src={imageUrl}
              alt="Generated Flow Fullscreen"
              className="max-w-full max-h-[90vh] rounded shadow-2xl"
            />
            {/* Download Button */}
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                onClick={handleDownload}
                className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-lg transition-colors"
                title="Download PNG"
              >
                <Download className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="mb-4 text-center space-y-2 mt-2 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium">
          <Sparkles className="w-3 h-3" />
          <span>AI Diagram Generator</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
          Flow to Mermaid
        </h1>
        {/* <p className="text-slate-400 text-sm max-w-lg mx-auto">
          Describe your flow and let AI handle the rest.
        </p> */}
      </header>

      {/* Main Grid */}
      <main className="w-full max-w-[1600px] grid grid-cols-1 lg:grid-cols-2 gap-4 items-start px-2 h-[calc(100vh-140px)] min-h-[500px]">

        {/* Left Column: Controls (Tabs) */}
        <div className="flex flex-col gap-6 sticky top-8 h-full min-h-[600px]">

          <div className="glass-panel p-1 rounded-xl flex gap-1 bg-slate-800/40 border-slate-700/50">
            <button
              onClick={() => setActiveTab('prompt')}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 ${activeTab === 'prompt'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
            >
              <MessageSquare className="w-4 h-4" />
              Description
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 ${activeTab === 'code'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
            >
              <Code className="w-4 h-4" />
              Editor
            </button>
          </div>

          <div className="glass-panel p-6 min-h-[600px] flex flex-col relative transition-all duration-300 flex-1">
            {activeTab === 'prompt' ? (
              <div className="flex flex-col h-full gap-4 animate-in fade-in slide-in-from-left-4 duration-300 flex-1">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold text-slate-300">
                    Describe your process flow
                  </label>
                  <span className="text-xs text-slate-500 font-mono">{prompt.length} chars</span>
                </div>

                <div className="relative flex-1 input-glow rounded-xl bg-slate-900/50 border border-slate-700/50 transition-colors focus-within:border-indigo-500/50 focus-within:bg-slate-900/80 min-h-[450px]">
                  <textarea
                    className="w-full h-full min-h-[450px] bg-transparent p-6 text-slate-200 outline-none resize-none placeholder:text-slate-600 text-lg leading-relaxed font-medium"
                    placeholder="e.g. A user signs up, verifies email, logs in, and views the dashboard..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                  />
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleGenerate}
                    disabled={isLoading || !prompt.trim()}
                    className="group w-full py-4 px-6 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 disabled:opacity-70 disabled:cursor-not-allowed rounded-xl font-bold text-white shadow-xl shadow-indigo-900/20 transition-all flex items-center justify-center gap-2 active:scale-[0.98] text-lg"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        <span>Generate Diagram</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col h-full gap-4 animate-in fade-in slide-in-from-right-4 duration-300 flex-1">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
                    <PenLine className="w-4 h-4" />
                    Edit Mermaid Code
                  </label>
                  <button
                    onClick={copyToClipboard}
                    className="text-xs flex items-center gap-1.5 text-slate-400 hover:text-emerald-400 transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <div className="relative flex-1 group input-glow rounded-xl bg-[#0d1117] border border-slate-700/50 transition-all focus-within:border-emerald-500/50 min-h-[450px]">
                  <textarea
                    className="w-full h-full min-h-[450px] bg-transparent p-6 text-emerald-300 outline-none resize-none font-mono text-sm leading-relaxed"
                    value={mermaidCode}
                    onChange={(e) => setMermaidCode(e.target.value)}
                    spellCheck="false"
                  />
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleUpdateDiagram}
                    disabled={isUpdating || !mermaidCode.trim()}
                    className="w-full py-4 px-6 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-emerald-500/30 text-emerald-400 hover:text-emerald-300 rounded-xl font-bold transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 text-lg"
                  >
                    {isUpdating ? <Loader2 className="w-6 h-6 animate-spin" /> : <RefreshCw className="w-6 h-6" />}
                    <span>Update Diagram</span>
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 text-sm text-red-300 bg-red-900/20 border border-red-500/20 rounded-lg animate-in fade-in slide-in-from-top-2">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Preview */}
        <div className="sticky top-8 h-full">
          <div className="glass-panel p-1.5 flex flex-col h-full min-h-[600px]">
            <div className="flex items-center justify-between p-4 border-b border-slate-700/30 bg-white/5 rounded-t-xl">
              <h2 className="text-base font-semibold text-slate-300 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-indigo-400" />
                Diagram Preview
              </h2>
              <div className="flex items-center gap-2">
                {imageUrl && (
                  <>
                    <button
                      onClick={() => setIsFullscreen(true)}
                      className="text-xs font-medium flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-all border border-slate-700"
                      title="View Fullscreen"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      Expand
                    </button>
                    <button
                      onClick={handleDownload}
                      className="text-xs font-medium flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-all shadow-lg shadow-indigo-900/20 active:scale-95"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download PNG
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex-1 bg-[#ffffff] m-1.5 rounded-lg border border-slate-200/10 shadow-inner flex items-center justify-center overflow-auto relative p-8 min-h-[450px]">
              {/* Grid Background Pattern */}
              <div className="absolute inset-0 opacity-[0.03]"
                style={{
                  backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)',
                  backgroundSize: '20px 20px'
                }}
              ></div>

              {imageUrl ? (
                <div
                  className="relative group cursor-zoom-in transition-all hover:scale-[1.01]"
                  onClick={() => setIsFullscreen(true)}
                >
                  <img
                    src={imageUrl}
                    alt="Generated Flow"
                    className="max-w-full h-auto rounded shadow-lg relative z-10 animate-in zoom-in-95 duration-500"
                  />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/5 z-20 rounded">
                    <div className="bg-black/50 text-white px-3 py-1 rounded-full text-xs backdrop-blur-sm flex items-center gap-2 pointer-events-none">
                      <Maximize2 className="w-3 h-3" /> Click to expand
                    </div>
                  </div>
                </div>
              ) : isLoading || isUpdating ? (
                <div className="text-center space-y-4 relative z-10">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
                    <div className="w-16 h-16 border-4 border-transparent border-b-purple-500 rounded-full animate-spin direction-reverse absolute inset-0 mx-auto opacity-50"></div>
                  </div>
                  <p className="text-slate-400 font-medium animate-pulse text-sm">
                    {isUpdating ? 'Updating visual representation...' : 'Architecting your flow...'}
                  </p>
                </div>
              ) : (
                <div className="text-center text-slate-400/60 space-y-3 relative z-10">
                  <div className="w-20 h-20 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-2 shadow-sm rotate-3 transform transition-transform hover:rotate-6">
                    <Sparkles className="w-10 h-10 text-slate-300" />
                  </div>
                  <p className="font-medium text-slate-400">Ready to create</p>
                  <p className="text-sm max-w-[200px] mx-auto">
                    Enter a description on the left to generate your first diagram.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}

export default App;
