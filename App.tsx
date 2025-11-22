import React, { useState, useEffect } from 'react';
import { AppSettings, DiagramState } from './types';
import { DEFAULT_MODEL, DEFAULT_BASE_URL } from './constants';
import { generateDiagramCode } from './services/geminiService';
import { SettingsModal } from './components/SettingsModal';
import { DiagramRenderer } from './components/DiagramRenderer';
import { 
  Layout, 
  Settings, 
  Image as ImageIcon, 
  Send, 
  Download, 
  Code, 
  Loader2, 
  Trash2,
  AlertCircle,
  Copy,
  Check
} from 'lucide-react';

const App: React.FC = () => {
  // --- State Management ---
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('gemini-visio-settings');
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      model: DEFAULT_MODEL,
      baseUrl: DEFAULT_BASE_URL,
      apiKey: '' // User must provide this
    };
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<{ base64: string; preview: string; mime: string } | null>(null);
  const [copied, setCopied] = useState(false);
  
  const [diagramState, setDiagramState] = useState<DiagramState>({
    vbaCode: '',
    svgContent: null,
    error: null,
    isLoading: false,
  });

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('gemini-visio-settings', JSON.stringify(settings));
  }, [settings]);

  // --- Handlers ---

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64Data = result.split(',')[1];
        const mimeType = result.split(',')[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
        
        setImage({
          base64: base64Data,
          preview: result,
          mime: mimeType
        });
      };
      
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => setImage(null);

  const handleGenerate = async () => {
    if (!settings.apiKey) {
      setIsSettingsOpen(true);
      return;
    }

    if (!prompt && !image) return;

    setDiagramState(prev => ({ 
      ...prev, 
      isLoading: true, 
      error: null, 
      svgContent: null,
      vbaCode: '', 
    }));

    try {
      const response = await generateDiagramCode(
        settings, 
        prompt || "Generate a Visio diagram based on the attached image structure.", 
        image?.base64 || null,
        image?.mime
      );
      
      setDiagramState({
        svgContent: response.svg,
        vbaCode: response.vba,
        error: null,
        isLoading: false
      });
    } catch (err: any) {
      setDiagramState(prev => ({
        ...prev,
        isLoading: false,
        error: err.message || "An unexpected error occurred"
      }));
    }
  };

  const handleCopyVba = () => {
    navigator.clipboard.writeText(diagramState.vbaCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSvg = () => {
    if (!diagramState.svgContent) return;
    const blob = new Blob([diagramState.svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gemini-visio-preview.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-700 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
              <Layout className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl text-slate-800 tracking-tight">Gemini Visio-Gen</span>
          </div>
          <div className="flex items-center gap-3">
             {!settings.apiKey && (
               <span className="text-xs text-amber-600 font-medium px-2 py-1 bg-amber-50 rounded-md border border-amber-200">
                 API Key Missing
               </span>
             )}
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-full transition-colors flex items-center gap-2 text-slate-500 hover:bg-slate-100"
              title="Settings"
            >
              <Settings className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:px-6 lg:px-8 py-8 gap-6 flex flex-col lg:flex-row">
        
        {/* Left Panel: Input */}
        <section className="w-full lg:w-1/3 flex flex-col gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-blue-600 rounded-full"></span>
              Diagram Request
            </h2>
            
            {/* Text Input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the diagram you want in Visio (e.g., 'Network topology with 3 subnets and a firewall')"
                className="w-full h-32 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm outline-none"
              />
            </div>

            {/* Image Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Reference Image</label>
              
              {!image ? (
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors group">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <ImageIcon className="w-8 h-8 text-slate-400 mb-2 group-hover:text-blue-500 transition-colors" />
                    <p className="text-sm text-slate-500">Upload screenshot or sketch</p>
                  </div>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
              ) : (
                <div className="relative w-full h-48 rounded-lg overflow-hidden border border-slate-200 group">
                  <img src={image.preview} alt="Reference" className="w-full h-full object-cover" />
                  <button 
                    onClick={clearImage}
                    className="absolute top-2 right-2 p-1.5 bg-white/90 hover:bg-red-100 text-slate-600 hover:text-red-600 rounded-full shadow-sm transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={handleGenerate}
              disabled={diagramState.isLoading || (!prompt && !image)}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition-all shadow-md shadow-blue-500/20"
            >
              {diagramState.isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing & Generating...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Generate Visio Code
                </>
              )}
            </button>
          </div>

          {/* VBA Code Output */}
          {diagramState.vbaCode && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col min-h-[300px]">
               <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <Code className="w-5 h-5 text-blue-600" />
                  Visio VBA Code
                </h2>
                <button 
                  onClick={handleCopyVba}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-600 transition-colors bg-slate-100 px-2 py-1 rounded"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied!' : 'Copy Macro'}
                </button>
              </div>
              <div className="relative flex-1">
                <textarea 
                  readOnly
                  value={diagramState.vbaCode}
                  className="w-full h-full absolute inset-0 p-3 bg-slate-900 text-blue-100 rounded-lg text-xs font-mono resize-none outline-none border border-slate-800"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-2">
                Paste this into the Visio VBA Editor (Alt+F11) and run the macro.
              </p>
            </div>
          )}
        </section>

        {/* Right Panel: Preview */}
        <section className="w-full lg:w-2/3 flex flex-col">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full min-h-[600px]">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <div className="flex flex-col">
                  <h2 className="text-lg font-semibold text-slate-800">Web Preview</h2>
                  <p className="text-xs text-slate-500">Approximation of final Visio output (Generated SVG)</p>
                </div>
                
                {diagramState.svgContent && (
                  <button
                    onClick={handleDownloadSvg}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download Preview SVG
                  </button>
                )}
             </div>
             
             <div className="flex-1 p-6 flex justify-center items-center bg-slate-50/50 overflow-hidden relative">
                {diagramState.error ? (
                  <div className="text-center p-8 max-w-lg bg-white rounded-lg shadow-sm border border-red-100">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 text-red-500 mb-4">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-900 mb-2">Generation Failed</h3>
                    <p className="text-slate-500 whitespace-pre-line text-sm mb-4">{diagramState.error}</p>
                    <button 
                      onClick={() => setIsSettingsOpen(true)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium underline"
                    >
                      Check API Settings
                    </button>
                  </div>
                ) : diagramState.svgContent ? (
                  <DiagramRenderer 
                    svgContent={diagramState.svgContent} 
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400">
                    <Layout className="w-20 h-20 mb-4 opacity-20" />
                    <p className="text-lg font-medium opacity-50">Ready to generate</p>
                    <p className="text-sm opacity-40">Configure API Key in settings to start</p>
                  </div>
                )}
             </div>
          </div>
        </section>

      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={setSettings}
      />
    </div>
  );
};

export default App;