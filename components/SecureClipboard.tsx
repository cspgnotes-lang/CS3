import React, { useState } from 'react';
import { Clipboard, Copy, Check, Lock, ArrowRight, RefreshCw } from 'lucide-react';
import { saveClipboardContent, getClipboardContent } from '../services/api';

const SecureClipboard: React.FC = () => {
  // Tabs: 'paste' or 'retrieve'
  const [activeTab, setActiveTab] = useState<'paste' | 'retrieve'>('paste');
  
  // Paste State
  const [pasteContent, setPasteContent] = useState('');
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isCopiedCode, setIsCopiedCode] = useState(false);

  // Retrieve State
  const [inputCode, setInputCode] = useState('');
  const [retrievedContent, setRetrievedContent] = useState<string | null>(null);
  const [isRetrieving, setIsRetrieving] = useState(false);
  const [retrieveError, setRetrieveError] = useState<string | null>(null);
  const [isCopiedContent, setIsCopiedContent] = useState(false);

  const handleSave = async () => {
    if (!pasteContent.trim()) return;
    setIsSaving(true);
    setGeneratedCode(null);
    
    try {
      const code = await saveClipboardContent(pasteContent);
      setGeneratedCode(code);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRetrieve = async () => {
    if (inputCode.length !== 4) return;
    setIsRetrieving(true);
    setRetrieveError(null);
    setRetrievedContent(null);

    try {
      const content = await getClipboardContent(inputCode);
      if (content) {
        setRetrievedContent(content);
      } else {
        setRetrieveError('Invalid code or expired content.');
      }
    } catch (error) {
      setRetrieveError('Failed to retrieve content.');
    } finally {
      setIsRetrieving(false);
    }
  };

  const copyToClipboard = (text: string, isCode: boolean) => {
    navigator.clipboard.writeText(text);
    if (isCode) {
      setIsCopiedCode(true);
      setTimeout(() => setIsCopiedCode(false), 2000);
    } else {
      setIsCopiedContent(true);
      setTimeout(() => setIsCopiedContent(false), 2000);
    }
  };

  const resetPaste = () => {
    setPasteContent('');
    setGeneratedCode(null);
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-indigo-500/30 text-white">
      <div className="p-6 md:p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <Lock className="w-6 h-6 text-indigo-400" />
              Secure Clipboard
            </h2>
            <p className="text-indigo-200 text-sm mt-1">Share text securely with a temporary 4-digit code.</p>
          </div>
          
          <div className="flex bg-slate-800/50 p-1 rounded-lg border border-indigo-500/20">
            <button
              onClick={() => setActiveTab('paste')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'paste' ? 'bg-indigo-600 shadow-lg text-white' : 'text-indigo-300 hover:text-white'}`}
            >
              New Paste
            </button>
            <button
              onClick={() => setActiveTab('retrieve')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'retrieve' ? 'bg-indigo-600 shadow-lg text-white' : 'text-indigo-300 hover:text-white'}`}
            >
              Retrieve
            </button>
          </div>
        </div>

        {activeTab === 'paste' ? (
          <div className="space-y-6">
            {!generatedCode ? (
              <div className="space-y-4 animate-fade-in">
                <textarea
                  value={pasteContent}
                  onChange={(e) => setPasteContent(e.target.value)}
                  placeholder="Paste your text here (code, notes, links)..."
                  className="w-full h-40 bg-slate-800/50 border border-indigo-500/30 rounded-xl p-4 text-indigo-50 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none placeholder-indigo-400/50 font-mono text-sm"
                />
                <button
                  onClick={handleSave}
                  disabled={isSaving || !pasteContent.trim()}
                  className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${isSaving || !pasteContent.trim() ? 'bg-indigo-900/50 text-indigo-400 cursor-not-allowed' : 'bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg shadow-indigo-500/20'}`}
                >
                  {isSaving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Lock className="w-5 h-5" />}
                  {isSaving ? 'Generating Secure Code...' : 'Generate 4-Digit Code'}
                </button>
              </div>
            ) : (
              <div className="text-center py-8 animate-fade-in">
                <div className="mb-2 text-indigo-300">Your Secure Code</div>
                <div className="text-6xl font-mono font-bold tracking-widest text-white mb-6 drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                  {generatedCode}
                </div>
                
                <div className="flex justify-center gap-4">
                  <button
                    onClick={() => copyToClipboard(generatedCode, true)}
                    className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center gap-2 transition-colors border border-slate-600"
                  >
                    {isCopiedCode ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    {isCopiedCode ? 'Copied' : 'Copy Code'}
                  </button>
                  <button
                    onClick={resetPaste}
                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg flex items-center gap-2 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                    New Paste
                  </button>
                </div>
                <p className="mt-6 text-sm text-indigo-300/60">Share this code to allow others to retrieve your text.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
            <div className="flex gap-4">
              <input
                type="text"
                value={inputCode}
                onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
                    setInputCode(val);
                }}
                placeholder="0000"
                className="flex-1 bg-slate-800/50 border border-indigo-500/30 rounded-xl px-4 text-center font-mono text-2xl tracking-widest text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none placeholder-indigo-800"
              />
              <button
                onClick={handleRetrieve}
                disabled={isRetrieving || inputCode.length !== 4}
                className={`px-8 rounded-xl font-bold flex items-center gap-2 transition-all ${isRetrieving || inputCode.length !== 4 ? 'bg-indigo-900/50 text-indigo-400 cursor-not-allowed' : 'bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg shadow-indigo-500/20'}`}
              >
                {isRetrieving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
              </button>
            </div>

            {retrieveError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-200 text-center text-sm">
                {retrieveError}
              </div>
            )}

            {retrievedContent && (
              <div className="space-y-2 animate-fade-in">
                <div className="flex items-center justify-between text-indigo-200 text-xs uppercase tracking-wider font-semibold px-1">
                  <span>Retrieved Content</span>
                  <button 
                    onClick={() => copyToClipboard(retrievedContent, false)}
                    className="flex items-center gap-1 hover:text-white transition-colors"
                  >
                    {isCopiedContent ? <Check className="w-3 h-3 text-green-400" /> : <Clipboard className="w-3 h-3" />}
                    {isCopiedContent ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 font-mono text-sm text-indigo-50 whitespace-pre-wrap max-h-60 overflow-y-auto custom-scrollbar">
                  {retrievedContent}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SecureClipboard;