import React, { useState } from 'react';
import { convertToLatex } from './services/geminiService';
import { FileText, Download, Loader2, Send, FileCode, CheckCircle2, AlertCircle, ExternalLink, Info } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [inputText, setInputText] = useState('');
  const [latexCode, setLatexCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateLatex = async () => {
    if (!inputText.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      const code = await convertToLatex(inputText);
      setLatexCode(code);
    } catch (err: any) {
      console.error(err);
      setError('生成 LaTeX 失败，请检查输入内容或稍后重试。');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadTex = () => {
    const blob = new Blob([latexCode], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'document.tex';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#202124] font-sans">
      {/* Header */}
      <header className="bg-white border-b border-[#DADCE0] py-4 px-8 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-[#1A73E8] p-2 rounded-lg">
            <FileText className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-medium tracking-tight">Gemini LaTeX Pro</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-[#5F6368] hidden sm:inline">Powered by Gemini 3.1 Pro</span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-80px)]">
        {/* Input Section */}
        <section className="flex flex-col gap-4 h-full">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium flex items-center gap-2">
              <Send className="w-5 h-5 text-[#1A73E8]" />
              Gemini 对话文案
            </h2>
            <button
              onClick={() => setInputText('')}
              className="text-sm text-[#1A73E8] hover:underline"
            >
              清空
            </button>
          </div>
          <div className="flex-1 relative bg-white rounded-xl border border-[#DADCE0] shadow-sm overflow-hidden flex flex-col">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="在此粘贴 Gemini 生成的对话内容、数学公式或论文草稿..."
              className="flex-1 p-6 resize-none outline-none text-base leading-relaxed placeholder:text-[#80868B]"
            />
            <div className="p-4 bg-[#F1F3F4] border-t border-[#DADCE0] flex justify-end">
              <button
                onClick={handleGenerateLatex}
                disabled={isGenerating || !inputText.trim()}
                className={cn(
                  "px-8 py-3 rounded-full font-medium transition-all flex items-center gap-2 text-lg",
                  isGenerating || !inputText.trim()
                    ? "bg-[#E8EAED] text-[#9AA0A6] cursor-not-allowed"
                    : "bg-[#1A73E8] text-white hover:bg-[#1765CC] shadow-md hover:shadow-lg active:scale-95"
                )}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    正在转换...
                  </>
                ) : (
                  <>
                    <FileCode className="w-5 h-5" />
                    转换为 LaTeX
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Output Section */}
        <section className="flex flex-col gap-4 h-full">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#34A853]" />
              LaTeX 源码
            </h2>
            <div className="flex gap-2">
              {latexCode && (
                <button
                  onClick={handleDownloadTex}
                  className="text-sm px-3 py-1.5 rounded-md border border-[#DADCE0] hover:bg-[#F1F3F4] transition-colors flex items-center gap-1"
                >
                  <Download className="w-4 h-4" />
                  下载 .tex
                </button>
              )}
            </div>
          </div>
          
          <div className="flex-1 flex flex-col gap-4 min-h-0">
            <div className="flex-1 bg-[#202124] rounded-xl border border-[#3C4043] shadow-xl overflow-hidden relative group">
              <pre className="p-6 h-full overflow-auto text-[#E8EAED] font-mono text-sm leading-relaxed selection:bg-[#1A73E8] selection:text-white">
                {latexCode || (
                  <div className="h-full flex flex-col items-center justify-center text-[#9AA0A6] gap-4">
                    <FileCode className="w-12 h-12 opacity-20" />
                    <p>生成后的代码将显示在这里</p>
                  </div>
                )}
              </pre>
            </div>

            {latexCode && (
              <div className="bg-white rounded-xl border border-[#DADCE0] p-6 shadow-sm flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex items-start gap-4">
                  <div className="bg-[#E8F0FE] p-3 rounded-full">
                    <Info className="w-6 h-6 text-[#1A73E8]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-[#202124] mb-1">下一步：在 Overleaf 中生成 PDF</h3>
                    <p className="text-sm text-[#5F6368] leading-relaxed">
                      由于中文 LaTeX 需要特定的编译引擎，请在跳转后执行以下操作：
                    </p>
                    <ol className="mt-3 text-sm text-[#202124] space-y-2 list-decimal list-inside">
                      <li>点击左上角的 <span className="font-bold">Menu</span> 菜单</li>
                      <li>在 Settings 中找到 <span className="font-bold">Compiler</span></li>
                      <li>将编译器更改为 <span className="font-bold text-[#D93025]">XeLaTeX</span></li>
                      <li>点击 <span className="font-bold">Recompile</span> 即可渲染中文 PDF</li>
                    </ol>
                  </div>
                </div>

                <form
                  action="https://www.overleaf.com/docs"
                  method="post"
                  target="_blank"
                  className="w-full"
                >
                  <input type="hidden" name="snip" value={latexCode} />
                  <button
                    type="submit"
                    className="w-full py-4 rounded-xl bg-[#474747] text-white hover:bg-[#333333] transition-all flex items-center justify-center gap-3 font-medium text-lg shadow-md hover:shadow-lg active:scale-[0.98]"
                  >
                    <ExternalLink className="w-6 h-6" />
                    立即在 Overleaf 中打开并编译
                  </button>
                </form>
              </div>
            )}
            
            {error && (
              <div className="bg-[#FDE2E1] border border-[#F28B82] p-4 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[#D93025] shrink-0 mt-0.5" />
                <div className="text-sm text-[#D93025]">
                  <p className="font-medium">错误</p>
                  <p>{error}</p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer Info */}
      <footer className="max-w-7xl mx-auto px-6 py-8 text-[#5F6368] text-xs flex flex-col sm:flex-row justify-between items-center gap-4">
        <p>© 2026 Gemini LaTeX Pro. 专为中文学术写作优化的 Gemini 转换工具。</p>
        <div className="flex gap-6">
          <a href="#" className="hover:text-[#1A73E8]">使用指南</a>
          <a href="#" className="hover:text-[#1A73E8]">LaTeX 模板</a>
          <a href="#" className="hover:text-[#1A73E8]">关于</a>
        </div>
      </footer>
    </div>
  );
}
