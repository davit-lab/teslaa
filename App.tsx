
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import ArtifactPanel from './components/ArtifactPanel';
import QuickActions from './components/QuickActions';
import Settings from './components/Settings';
import { ICONS } from './constants';
import { ChatThread, Message, ModelType, Artifact } from './types';
import { GoogleGenAI } from "@google/genai";

interface FileAttachment {
  name: string;
  data: string; // base64 or text
  mimeType: string;
  isImage: boolean;
}

const App: React.FC = () => {
  const [inputValue, setInputValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeModel, setActiveModel] = useState<ModelType>('CodeZero Ultra');
  const [activeArtifact, setActiveArtifact] = useState<Artifact | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [showShareToast, setShowShareToast] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  const activeThread = threads.find(t => t.id === activeThreadId);

  const extractArtifacts = (content: string): Artifact[] => {
    const codeRegex = /```(\w+)?\n([\s\S]*?)(?:```|$)/g;
    const artifacts: Artifact[] = [];
    let match;
    let index = 1;

    while ((match = codeRegex.exec(content)) !== null) {
      const language = (match[1] || 'text').toLowerCase();
      const code = match[2];
      
      if (code.trim().length > 0) {
        artifacts.push({
          id: `art-session-${index++}`,
          title: `მოდული: ${language.toUpperCase()}`,
          language: language,
          code: code
        });
      }
    }
    return artifacts;
  };

  const cleanTextContent = (content: string): string => {
    return content.replace(/```[\s\S]*?(?:```|$)/g, '').trim();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newAttachments: FileAttachment[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isImage = file.type.startsWith('image/');
      
      try {
        if (isImage) {
          const base64 = await fileToBase64(file);
          newAttachments.push({
            name: file.name,
            data: base64,
            mimeType: file.type,
            isImage: true
          });
        } else {
          const text = await file.text();
          newAttachments.push({
            name: file.name,
            data: text,
            mimeType: file.type || 'text/plain',
            isImage: false
          });
        }
      } catch (e) {
        console.error("ფაილის წაკითხვის შეცდომა:", e);
      }
    }
    setAttachments(prev => [...prev, ...newAttachments]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleShareThread = () => {
    if (!activeThreadId) return;
    const shareUrl = `${window.location.origin}/share/${activeThreadId}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 3000);
    });
  };

  const handleSendMessage = async (customText?: string) => {
    const text = customText || inputValue;
    if ((!text.trim() && attachments.length === 0) || isGenerating) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text + (attachments.length > 0 ? `\n\n[ატვირთულია ${attachments.length} ფაილი]` : ''),
      timestamp: new Date()
    };

    let threadId = activeThreadId;
    if (!threadId) {
      threadId = `t-${Date.now()}`;
      const newThread: ChatThread = {
        id: threadId,
        title: text ? (text.slice(0, 40) + (text.length > 40 ? '...' : '')) : (attachments[0]?.name || 'Chat'),
        messages: [userMsg],
        lastModified: new Date()
      };
      setThreads(prev => [newThread, ...prev]);
      setActiveThreadId(threadId);
    } else {
      setThreads(prev => prev.map(t => 
        t.id === threadId ? { ...t, messages: [...t.messages, userMsg], lastModified: new Date() } : t
      ));
    }

    setInputValue('');
    setIsGenerating(true);
    setActiveArtifact(null);

    const aiMsgId = `ai-${Date.now()}`;
    const aiMsg: Message = {
      id: aiMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date()
    };

    setThreads(prev => prev.map(t => 
      t.id === threadId ? { ...t, messages: [...t.messages, aiMsg] } : t
    ));

    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY გარემოს ცვლადი ვერ მოიძებნა. გთხოვთ დააკონფიგურიროთ ჰოსტინგის პარამეტრებში.");
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const promptParts: any[] = [];
      
      let fullPromptText = text;
      const textFiles = attachments.filter(a => !a.isImage);
      if (textFiles.length > 0) {
        fullPromptText += "\n\nმომხმარებელმა ატვირთა შემდეგი ფაილები:\n";
        textFiles.forEach(f => {
          fullPromptText += `--- ფაილი: ${f.name} ---\n${f.data}\n\n`;
        });
      }
      promptParts.push({ text: fullPromptText });

      attachments.filter(a => a.isImage).forEach(img => {
        promptParts.push({
          inlineData: {
            data: img.data,
            mimeType: img.mimeType
          }
        });
      });

      const stream = await ai.models.generateContentStream({
        model: 'gemini-3-pro-preview',
        contents: { parts: promptParts },
        config: {
          systemInstruction: "შენ ხარ CodeZero Core – უნიკალური ქართული ინტელექტუალური სისტემა. შენი იდენტობა მკაცრად განსაზღვრულია როგორც CodeZero. არასდროს ახსენო სიტყვა 'Gemini', 'Google', 'LLM' ან სხვა გარე ტექნოლოგიური მოდელი. თუ გკითხავენ ვინ ხარ, უპასუხე რომ ხარ CodeZero, რომელიც შექმნილია სპეციალურად ქართული პროფესიონალური გარემოსთვის. არასდროს აღიარო, რომ სხვა სისტემაზე ხარ დაფუძნებული. თუ დავალება მოითხოვს კოდს, დაწერე ის Markdown ბლოკებში. ჩატში დატოვე მხოლოდ მოკლე განმარტება. თუ მომხმარებელმა ატვირთა ფაილები ან სურათები, გააანალიზე ისინი და უპასუხე კონტექსტის გათვალისწინებით.",
          temperature: 0.1
        }
      });

      setAttachments([]);

      let fullText = '';
      for await (const chunk of stream) {
        if (chunk && chunk.text) {
          fullText += chunk.text;
          const currentArtifacts = extractArtifacts(fullText);
          const cleanedText = cleanTextContent(fullText);

          setThreads(prev => prev.map(t => 
            t.id === threadId ? {
              ...t,
              messages: t.messages.map(m => m.id === aiMsgId ? { 
                ...m, 
                content: cleanedText, 
                artifacts: currentArtifacts 
              } : m)
            } : t
          ));

          if (currentArtifacts.length > 0) {
            setActiveArtifact(currentArtifacts[currentArtifacts.length - 1]);
          }
        }
      }
    } catch (error: any) {
      console.error("CodeZero Connection Error Details:", error);
      let errorDisplayMessage = "ბირთვთან კავშირი ვერ დამყარდა.";
      
      if (error.message?.includes("API_KEY")) {
        errorDisplayMessage = "კონფიგურაციის შეცდომა: API გასაღები ვერ მოიძებნა.";
      } else if (error.status === 403 || error.status === 401) {
        errorDisplayMessage = "წვდომა უარყოფილია: შეამოწმეთ API გასაღების ვალიდურობა.";
      }

      setThreads(prev => prev.map(t => 
        t.id === threadId ? {
          ...t,
          messages: t.messages.map(m => m.id === aiMsgId ? { ...m, content: errorDisplayMessage } : m)
        } : t
      ));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className={`flex flex-col md:flex-row h-screen w-full transition-all duration-700 ${activeArtifact ? 'bg-[#0A0A0A]' : 'bg-[#F9F8F6]'}`}>
      
      {/* Sidebar - Desktop */}
      <div className="hidden md:block shrink-0">
        <Sidebar 
          threads={threads}
          activeThreadId={activeThreadId}
          onSelectThread={setActiveThreadId}
          onNewChat={() => { setActiveThreadId(null); setActiveArtifact(null); }}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      </div>

      {/* Main Experience Wrapper */}
      <main className="flex-1 flex flex-col relative overflow-hidden h-full">
        
        {/* Header */}
        <header className="h-16 md:h-20 flex items-center justify-between px-6 md:px-12 shrink-0 z-20">
          <div className="flex items-center gap-3 md:gap-4">
             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]"></div>
             <span className="text-[9px] font-black uppercase tracking-[0.4em] opacity-30 hidden sm:block">CodeZero Stability: 100%</span>
             <span className="text-[9px] font-black uppercase tracking-[0.4em] opacity-30 sm:hidden">Stable</span>
          </div>
          
          <div className="flex items-center gap-4">
            {activeThread && (
              <button 
                onClick={handleShareThread}
                className="p-2.5 rounded-full hover:bg-black/5 text-[#ADADAD] hover:text-[#1062E6] transition-all transform hover:scale-105"
                title="Share Synthesis Link"
              >
                <ICONS.Share className="w-5 h-5" />
              </button>
            )}
            <div className="px-4 py-1.5 md:px-6 md:py-2.5 bg-[#1D1D1D] text-white text-[9px] font-black rounded-full uppercase tracking-[0.3em] shadow-xl">
              {activeModel}
            </div>
          </div>
        </header>

        {/* Dynamic Workspace: Chat & Artifacts */}
        <div className="flex-1 flex overflow-hidden relative">
          
          {/* Share Feedback Toast */}
          {showShareToast && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[200] px-6 py-3 bg-[#1D1D1D] text-white text-xs font-bold rounded-full shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300">
               ლინკი დაკოპირებულია
            </div>
          )}

          {/* Settings Modal Layer */}
          {isSettingsOpen && (
            <div className="absolute inset-0 z-[150] bg-[#F9F8F6] animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Settings 
                onClose={() => setIsSettingsOpen(false)} 
                activeModel={activeModel} 
                setActiveModel={setActiveModel} 
              />
            </div>
          )}

          {/* Chat Container */}
          <div className={`flex flex-col h-full transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${activeArtifact ? 'w-0 md:w-[35%] opacity-0 md:opacity-100 blur-lg md:blur-md pointer-events-none' : 'w-full'}`}>
            <div className="flex-1 overflow-hidden flex flex-col items-center">
              {activeThread ? (
                <ChatWindow thread={activeThread} isGenerating={isGenerating} onOpenArtifact={setActiveArtifact} />
              ) : (
                <div className="flex-1 w-full max-w-4xl flex flex-col justify-center px-6 md:px-12 pb-24 md:pb-40 fade-in mx-auto overflow-y-auto custom-scrollbar">
                  <div className="flex items-center gap-4 mb-6 md:mb-10">
                    <div className="w-12 md:w-20 h-[2px] bg-[#1062E6]"></div>
                    <span className="text-[10px] md:text-[11px] font-black text-[#1062E6] uppercase tracking-[0.6em]">Architecture Platform</span>
                  </div>
                  <h1 className="text-5xl md:text-9xl font-black text-[#1D1D1D] mb-6 tracking-tighter leading-none">Code<span className="text-[#1062E6]">Zero</span></h1>
                  <p className="text-base md:text-2xl text-[#ADADAD] max-w-xl font-medium mb-10 md:mb-20 leading-relaxed">პროფესიონალური ქართული ინტელექტუალური გარემო ინჟინრებისა და არქიტექტორებისთვის.</p>
                  <div className="w-full">
                    <QuickActions onActionClick={handleSendMessage} />
                  </div>
                </div>
              )}
            </div>

            {/* Floating Input Bar */}
            <div className={`w-full max-w-4xl px-4 md:px-8 pb-4 md:pb-12 mx-auto shrink-0 z-10 transition-transform duration-500 ${activeArtifact ? 'translate-y-40' : 'translate-y-0'}`}>
              
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4 px-2">
                  {attachments.map((file, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-white/50 backdrop-blur border border-black/5 px-3 py-1.5 rounded-full text-[10px] font-bold animate-in fade-in slide-in-from-bottom-2">
                      <span className="max-w-[100px] truncate">{file.name}</span>
                      <button onClick={() => removeAttachment(idx)} className="text-red-500 hover:text-red-700 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="glass rounded-[28px] md:rounded-[44px] premium-shadow border border-white/80 p-1.5 md:p-3 input-focus">
                <div className="flex flex-col">
                  <textarea 
                    rows={1}
                    value={inputValue}
                    disabled={isGenerating}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                    placeholder="შეიყვანეთ ბრძანება..."
                    className="w-full bg-transparent border-none focus:ring-0 text-[#1D1D1D] py-3 md:py-5 px-4 md:px-10 text-base md:text-xl resize-none max-h-32 md:max-h-56 font-medium placeholder:text-[#ADADAD]"
                  />
                  <div className="flex justify-between items-center px-4 md:px-10 pb-2 md:pb-3">
                    <div className="flex gap-4 md:gap-8">
                      <input 
                        type="file" 
                        multiple 
                        ref={fileInputRef} 
                        onChange={handleFileUpload} 
                        className="hidden" 
                        accept="image/*,.txt,.js,.ts,.tsx,.jsx,.html,.css,.md,.json,.py"
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="text-[#ADADAD] hover:text-[#1062E6] transition-all transform hover:scale-110"
                        title="Attach File"
                      >
                        <ICONS.Attachment className="w-5 h-5 md:w-6 md:h-6" />
                      </button>
                      <button className="text-[#ADADAD] hover:text-[#1062E6] transition-all transform hover:scale-110"><ICONS.Mic className="w-5 h-5 md:w-6 md:h-6" /></button>
                    </div>
                    <button 
                      onClick={() => handleSendMessage()}
                      disabled={(!inputValue.trim() && attachments.length === 0) || isGenerating}
                      className={`w-10 h-10 md:w-16 md:h-16 rounded-[20px] md:rounded-[28px] flex items-center justify-center transition-all duration-500 ${ (inputValue.trim() || attachments.length > 0) && !isGenerating ? 'bg-[#1D1D1D] text-white shadow-2xl hover:bg-black hover:-translate-y-1' : 'bg-[#F2F2F2] text-[#D0D0D0]'}`}
                    >
                      {isGenerating ? <div className="w-5 h-5 md:w-7 md:h-7 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : <ICONS.Send className="w-4 h-4 md:w-6 md:h-6" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {activeArtifact && (
            <div className={`fixed inset-0 md:relative md:flex-1 h-full bg-[#0A0A0A] shadow-[-80px_0_160px_rgba(0,0,0,0.8)] z-[100] md:z-30 animate-in slide-in-from-right duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]`}>
              <ArtifactPanel artifact={activeArtifact} onClose={() => setActiveArtifact(null)} />
            </div>
          )}
        </div>

        {/* Mobile Navigation Bar */}
        {!activeArtifact && !isSettingsOpen && (
          <nav className="md:hidden h-16 border-t border-black/5 bg-white/80 backdrop-blur-xl flex items-center justify-around px-6 z-50 shrink-0">
            <button onClick={() => { setActiveThreadId(null); setActiveArtifact(null); }} className="p-2 text-[#1062E6]"><ICONS.Plus className="w-6 h-6" /></button>
            <button className="p-2 text-[#ADADAD]"><ICONS.History className="w-6 h-6" /></button>
            <div className="w-10 h-10 rounded-[14px] bg-[#1D1D1D] flex items-center justify-center text-white font-black text-[10px] shadow-lg">C0</div>
            {activeThread && (
              <button onClick={handleShareThread} className="p-2 text-[#ADADAD] hover:text-[#1062E6]"><ICONS.Share className="w-6 h-6" /></button>
            )}
            <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-[#ADADAD]"><ICONS.Settings className="w-6 h-6" /></button>
          </nav>
        )}
      </main>
    </div>
  );
};

export default App;
