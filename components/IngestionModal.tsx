
import React, { useState } from 'react';
import { X, FileText, Image as ImageIcon, MessageSquare, Video, Link, Cloud, Mic, Plus, ArrowUpRight } from 'lucide-react';
import { SourceType } from '../types';

interface Props {
  onClose: () => void;
  onIngest: (type: SourceType, data: any) => void;
}

const IngestionModal: React.FC<Props> = ({ onClose, onIngest }) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'link' | 'cloud'>('upload');

  const options: { id: SourceType; icon: React.ReactNode; label: string; desc: string; color: string }[] = [
    { id: 'pdf', icon: <FileText />, label: 'Document', desc: 'PDFs, DOCX, or Text', color: 'text-red-400' },
    { id: 'image', icon: <ImageIcon />, label: 'Visual', desc: 'Screenshots & Images', color: 'text-blue-400' },
    { id: 'whatsapp', icon: <MessageSquare />, label: 'WhatsApp', desc: 'Exported Chat Archives', color: 'text-emerald-400' },
    { id: 'video', icon: <Video />, label: 'Dynamic', desc: 'Video & Visual Streams', color: 'text-green-400' },
    { id: 'audio', icon: <Mic />, label: 'Aural', desc: 'Voice Notes & Audio', color: 'text-purple-400' },
    { id: 'link', icon: <Link />, label: 'Web Stream', desc: 'URLs & External Refs', color: 'text-yellow-400' },
  ];

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-[#030014]/90 backdrop-blur-2xl" onClick={onClose} />
      
      <div className="relative w-full max-w-4xl glass rounded-[48px] border-white/10 overflow-hidden shadow-[0_0_100px_rgba(59,130,246,0.1)] animate-in zoom-in duration-300">
        <div className="flex flex-col md:flex-row h-[600px]">
          
          {/* Sidebar Tabs */}
          <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-white/5 p-8 space-y-2">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-600 mb-6">Neural Input</h2>
            <button 
              onClick={() => setActiveTab('upload')}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'upload' ? 'bg-white text-black' : 'text-gray-500 hover:text-white'}`}
            >
              <ArrowUpRight className="w-4 h-4" /> Direct
            </button>
            <button 
              onClick={() => setActiveTab('link')}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'link' ? 'bg-white text-black' : 'text-gray-500 hover:text-white'}`}
            >
              <Link className="w-4 h-4" /> Web Link
            </button>
            <button 
              onClick={() => setActiveTab('cloud')}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'cloud' ? 'bg-white text-black' : 'text-gray-500 hover:text-white'}`}
            >
              <Cloud className="w-4 h-4" /> Drive
            </button>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 p-10 flex flex-col relative">
            <button onClick={onClose} className="absolute top-8 right-8 p-3 glass rounded-full hover:bg-white/10 transition-all">
              <X className="w-6 h-6" />
            </button>

            {activeTab === 'upload' && (
              <div className="h-full flex flex-col">
                <div className="mb-8">
                  <h3 className="text-3xl font-black italic tracking-tighter uppercase mb-2">Initialize Ingest</h3>
                  <p className="text-gray-500 text-sm">Select the cognitive source to map into your subconscious.</p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto custom-scrollbar pr-2 flex-1">
                  {options.map(opt => (
                    <label 
                      key={opt.id}
                      className="glass p-6 rounded-[32px] cursor-pointer hover:border-white/20 transition-all group flex flex-col items-center text-center relative overflow-hidden active:scale-95"
                    >
                      <input 
                        type="file" 
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) onIngest(opt.id, file);
                        }} 
                      />
                      <div className={`p-4 rounded-2xl bg-white/[0.03] mb-4 group-hover:scale-110 transition-transform duration-500 ${opt.color}`}>
                        {opt.icon}
                      </div>
                      <span className="text-sm font-black uppercase tracking-widest mb-1">{opt.label}</span>
                      <span className="text-[10px] text-gray-500 font-bold">{opt.desc}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {(activeTab === 'link' || activeTab === 'cloud') && (
              <div className="h-full flex flex-col justify-center max-w-md mx-auto w-full">
                <div className="text-center mb-10">
                  <div className="w-20 h-20 bg-blue-600/10 rounded-[32px] flex items-center justify-center mx-auto mb-6 text-blue-500">
                    {activeTab === 'link' ? <Link className="w-10 h-10" /> : <Cloud className="w-10 h-10" />}
                  </div>
                  <h3 className="text-3xl font-black italic tracking-tighter uppercase mb-2">
                    {activeTab === 'link' ? 'Web Synapse' : 'Cloud Sync'}
                  </h3>
                  <p className="text-gray-500 text-sm">
                    {activeTab === 'link' ? 'Enter a URL to scrape and analyze content instantly.' : 'Connect your Google Drive or Dropbox shared links.'}
                  </p>
                </div>
                
                <div className="space-y-4">
                  <input 
                    type="text" 
                    placeholder="https://..." 
                    className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium" 
                  />
                  <button 
                    onClick={() => onIngest('link', 'Simulated Link Ingest')}
                    className="w-full py-5 bg-white text-black rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-gray-200 shadow-xl transition-all"
                  >
                    Bridge Connection
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IngestionModal;
