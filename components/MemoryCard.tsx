
import React from 'react';
import { MemoryItem } from '../types';
import { FileText, Image, Mic, Video, Link, MessageSquare, Zap, Activity } from 'lucide-react';

const icons = {
  pdf: <FileText className="w-4 h-4 text-red-400" />,
  image: <Image className="w-4 h-4 text-blue-400" />,
  audio: <Mic className="w-4 h-4 text-purple-400" />,
  video: <Video className="w-4 h-4 text-green-400" />,
  link: <Link className="w-4 h-4 text-yellow-400" />,
  text: <FileText className="w-4 h-4 text-slate-400" />,
  whatsapp: <MessageSquare className="w-4 h-4 text-emerald-400" />,
};

interface Props {
  item: MemoryItem;
  onClick: (item: MemoryItem) => void;
}

const MemoryCard: React.FC<Props> = ({ item, onClick }) => {
  const isWeak = (Date.now() - (item.lastAccessedAt || item.createdAt)) > 86400000 * 3;

  return (
    <div 
      onClick={() => onClick(item)}
      className="bg-[#0f172a] border border-[#1e293b] p-6 rounded-2xl cursor-pointer hover:border-indigo-500/50 hover:bg-[#1e293b] transition-all group relative overflow-hidden"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-[#020617] flex items-center justify-center border border-[#1e293b]">
          {icons[item.type]}
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-[8px] text-slate-600 font-black uppercase">{new Date(item.createdAt).toLocaleDateString()}</span>
          {isWeak && <span className="text-[8px] bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded uppercase font-black">Decaying</span>}
        </div>
      </div>
      
      <h3 className="text-sm font-black text-white mb-2 line-clamp-1 group-hover:text-indigo-400 transition-colors uppercase tracking-tight">
        {item.title}
      </h3>
      
      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed font-medium mb-6">
        {item.summary}
      </p>

      <div className="flex items-center justify-between mt-auto">
        <div className="flex gap-2">
           {item.tags.slice(0, 1).map(tag => (
             <span key={tag} className="text-[9px] font-black uppercase text-slate-600 bg-white/5 px-2 py-0.5 rounded">#{tag}</span>
           ))}
        </div>
        <div className="flex items-center gap-1.5">
           <Zap className="w-3 h-3 text-yellow-500 fill-yellow-500" />
           <span className="text-[10px] font-black text-slate-400">+{item.xpValue}</span>
        </div>
      </div>
    </div>
  );
};

export default MemoryCard;
