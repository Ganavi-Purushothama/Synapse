
import React, { useState } from 'react';
import { Sparkles, RefreshCcw, ChevronLeft, ChevronRight, RotateCw, CheckCircle2, XCircle } from 'lucide-react';
import { MemoryItem, Flashcard } from '../types';
import { generateFlashcards } from '../geminiService';

interface Props {
  items: MemoryItem[];
  onFinish: (xp: number) => void;
}

const FlashcardForge: React.FC<Props> = ({ items, onFinish }) => {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [stats, setStats] = useState({ known: 0, forgotten: 0 });

  const startForge = async () => {
    setIsGenerating(true);
    const generated = await generateFlashcards(items);
    setCards(generated);
    setIsGenerating(false);
  };

  const handleNext = (known: boolean) => {
    if (known) setStats(s => ({ ...s, known: s.known + 1 }));
    else setStats(s => ({ ...s, forgotten: s.forgotten + 1 }));

    if (currentIdx < cards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIdx(prev => prev + 1), 300);
    } else {
      onFinish(stats.known * 20);
    }
  };

  if (cards.length === 0 && !isGenerating) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-10">
        <div className="w-24 h-24 bg-indigo-600 rounded-[32px] flex items-center justify-center shadow-[0_0_50px_rgba(79,70,229,0.3)] mb-8">
          <Sparkles className="w-12 h-12 text-white" />
        </div>
        <h2 className="text-4xl font-black italic tracking-tighter uppercase mb-4 text-indigo-400">Flashcard Forge</h2>
        <p className="text-gray-500 text-center max-w-sm mb-10 text-xs font-bold uppercase tracking-widest leading-relaxed">
          Convert your neural clusters into atomic study units. Harness active recall to lock knowledge permanently.
        </p>
        <button 
          onClick={startForge}
          className="px-12 py-5 bg-white text-black rounded-[24px] font-black uppercase tracking-[0.2em] text-xs hover:scale-105 transition-all shadow-xl"
        >
          Forge Cards
        </button>
      </div>
    );
  }

  if (isGenerating) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-6">
        <RefreshCcw className="w-16 h-16 animate-spin text-indigo-500" />
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-indigo-500">Extracting Neural Patterns...</p>
      </div>
    );
  }

  const currentCard = cards[currentIdx];

  return (
    <div className="h-full flex flex-col items-center justify-center p-10">
      <div className="w-full max-w-xl">
        <div className="flex justify-between items-center mb-10">
           <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Card {currentIdx + 1} of {cards.length}</span>
           <div className="flex gap-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-green-500">{stats.known} Known</span>
              <span className="text-[10px] font-black uppercase tracking-widest text-red-500">{stats.forgotten} Lost</span>
           </div>
        </div>

        {/* The Card */}
        <div 
          onClick={() => setIsFlipped(!isFlipped)}
          className={`relative w-full h-80 cursor-pointer perspective-1000 group`}
        >
          <div className={`relative w-full h-full transition-transform duration-700 transform-style-3d shadow-2xl rounded-[48px] ${isFlipped ? 'rotate-y-180' : ''}`}>
            {/* Front */}
            <div className="absolute inset-0 backface-hidden glass bg-[#0a0b1e]/60 border-white/10 rounded-[48px] p-12 flex flex-col items-center justify-center text-center">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-500 mb-6">Question</p>
              <h3 className="text-2xl font-bold text-white leading-tight">{currentCard.front}</h3>
              <div className="mt-12 flex items-center gap-2 text-gray-600 group-hover:text-indigo-400 transition-colors">
                 <RotateCw className="w-4 h-4" />
                 <span className="text-[10px] font-black uppercase tracking-widest">Click to reveal</span>
              </div>
            </div>
            {/* Back */}
            <div className="absolute inset-0 backface-hidden rotate-y-180 glass bg-indigo-600/10 border-indigo-500/30 rounded-[48px] p-12 flex flex-col items-center justify-center text-center">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400 mb-6">Analysis</p>
              <p className="text-lg font-medium text-gray-200 leading-relaxed">{currentCard.back}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-12 flex justify-center gap-6">
           <button 
             onClick={() => handleNext(false)}
             className="px-10 py-5 glass border-red-500/20 text-red-400 rounded-[28px] hover:bg-red-500/10 flex items-center gap-3 transition-all active:scale-95"
           >
              <XCircle className="w-5 h-5" />
              <span className="text-[10px] font-black uppercase tracking-widest">Still Learning</span>
           </button>
           <button 
             onClick={() => handleNext(true)}
             className="px-10 py-5 glass border-green-500/20 text-green-400 rounded-[28px] hover:bg-green-500/10 flex items-center gap-3 transition-all active:scale-95"
           >
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-[10px] font-black uppercase tracking-widest">Mastered</span>
           </button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}} />
    </div>
  );
};

export default FlashcardForge;
