
import React, { useState, useMemo } from 'react';
import { Zap, Activity, ShieldAlert, Fingerprint, RefreshCcw, Sparkles, Thermometer, BrainCircuit, Info, AlertTriangle, TrendingUp } from 'lucide-react';
import { MemoryItem, FusionResult } from '../types';
import { fuseIdeas } from '../geminiService';

interface Props {
  items: MemoryItem[];
}

const IntelligenceLab: React.FC<Props> = ({ items }) => {
  const [selectedForFusion, setSelectedForFusion] = useState<MemoryItem[]>([]);
  const [fusionResult, setFusionResult] = useState<FusionResult | null>(null);
  const [isFusing, setIsFusing] = useState(false);

  // Cognitive Metrics Simulation
  const metrics = useMemo(() => {
    const now = Date.now();
    return items.map(item => {
      const lastAccessed = item.lastAccessedAt || item.createdAt;
      const hoursSinceAccess = (now - lastAccessed) / (1000 * 60 * 60);
      const stability = Math.max(10, 100 - (hoursSinceAccess * 0.5) + (item.accessCount * 2));
      const friction = (item.accessCount * 5) > 80 ? 'HIGH' : (item.accessCount * 5) > 40 ? 'MEDIUM' : 'LOW';
      return { ...item, stability, friction };
    });
  }, [items]);

  const handleFusion = async () => {
    if (selectedForFusion.length !== 2) return;
    setIsFusing(true);
    try {
      const result = await fuseIdeas(selectedForFusion[0], selectedForFusion[1]);
      setFusionResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsFusing(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Header Info Bar */}
      <div className="bg-[#0f172a] border border-[#1e293b] p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
         <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600/10 border border-indigo-500/20 rounded-xl flex items-center justify-center">
               <Activity className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
               <h2 className="text-xl font-black uppercase tracking-tight">Intelligence Lab</h2>
               <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Advanced Neural Mapping & Synthesis</p>
            </div>
         </div>
         <div className="flex gap-3">
            <span className="info-badge bg-green-500/10 text-green-400 border border-green-500/20 flex items-center gap-2">
               <TrendingUp className="w-3 h-3" /> System Stable
            </span>
            <span className="info-badge bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
               Recall Active
            </span>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Memory Stability Panel (Decay Radar) */}
        <div className="bg-[#0f172a] border border-[#1e293b] p-8 rounded-[32px] relative overflow-hidden group">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
               <ShieldAlert className="w-5 h-5 text-orange-400" />
               <h3 className="text-xs font-black uppercase tracking-[0.2em]">Stability Monitor</h3>
            </div>
            <div className="group/info relative cursor-help">
               <Info className="w-4 h-4 text-slate-600" />
               <div className="absolute bottom-full right-0 mb-2 w-48 bg-black text-[10px] p-3 rounded-lg opacity-0 group-hover/info:opacity-100 transition-opacity z-50 pointer-events-none">
                 Calculates recall probability using the Ebbinghaus forgetting curve.
               </div>
            </div>
          </div>
          <div className="space-y-6">
            {metrics.slice(0, 4).map(m => (
              <div key={m.id}>
                <div className="flex justify-between text-[10px] font-bold uppercase mb-2">
                   <span className="text-slate-400 truncate w-32">{m.title}</span>
                   <span className={m.stability < 40 ? 'text-orange-500' : 'text-slate-500'}>{Math.round(m.stability)}%</span>
                </div>
                <div className="h-1.5 w-full bg-[#1e293b] rounded-full overflow-hidden">
                   <div className={`h-full transition-all duration-1000 ${m.stability < 40 ? 'bg-orange-500' : 'bg-indigo-500'}`} style={{ width: `${m.stability}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-8 text-[9px] text-slate-600 font-bold uppercase italic">* Low stability triggers 'Recall Sprint' prompts.</p>
        </div>

        {/* Cognitive Load Panel (Confusion Heatmap) */}
        <div className="bg-[#0f172a] border border-[#1e293b] p-8 rounded-[32px]">
          <div className="flex items-center justify-between mb-8">
             <div className="flex items-center gap-3">
                <Thermometer className="w-5 h-5 text-red-400" />
                <h3 className="text-xs font-black uppercase tracking-[0.2em]">Friction Zones</h3>
             </div>
             <div className="group/info relative cursor-help">
               <Info className="w-4 h-4 text-slate-600" />
               <div className="absolute bottom-full right-0 mb-2 w-48 bg-black text-[10px] p-3 rounded-lg opacity-0 group-hover/info:opacity-100 transition-opacity z-50 pointer-events-none">
                 Identifies notes that require frequent access but haven't been synthesized.
               </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
             {metrics.map((m, i) => (
               <div key={m.id} className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center gap-2 transition-all ${m.friction === 'HIGH' ? 'bg-red-500/10 border-red-500/20' : 'bg-[#1e293b] border-transparent'}`}>
                  {m.friction === 'HIGH' && <AlertTriangle className="w-4 h-4 text-red-400" />}
                  <span className="text-[9px] font-black uppercase tracking-tight text-white line-clamp-1">{m.title}</span>
                  <span className={`text-[8px] font-black px-2 py-0.5 rounded ${m.friction === 'HIGH' ? 'bg-red-500 text-white' : 'bg-slate-700 text-slate-400'}`}>{m.friction} LOAD</span>
               </div>
             ))}
          </div>
        </div>

        {/* Neural DNA Panel */}
        <div className="bg-[#0f172a] border border-[#1e293b] p-8 rounded-[32px]">
           <div className="flex items-center justify-between mb-8">
             <div className="flex items-center gap-3">
                <BrainCircuit className="w-5 h-5 text-blue-400" />
                <h3 className="text-xs font-black uppercase tracking-[0.2em]">Knowledge DNA</h3>
             </div>
             <div className="group/info relative cursor-help">
               <Info className="w-4 h-4 text-slate-600" />
               <div className="absolute bottom-full right-0 mb-2 w-48 bg-black text-[10px] p-3 rounded-lg opacity-0 group-hover/info:opacity-100 transition-opacity z-50 pointer-events-none">
                 Visualizes the recurring fundamental concepts extracted from your memory vault.
               </div>
            </div>
          </div>
          <div className="space-y-3">
             {Array.from(new Set(items.flatMap(i => i.concepts))).slice(0, 8).map((concept, i) => (
               <div key={i} className="flex items-center gap-4 group">
                  <div className="w-1 h-8 bg-blue-500/20 group-hover:bg-blue-400 transition-colors" />
                  <div>
                     <p className="text-[10px] font-black text-white uppercase tracking-wider">{concept}</p>
                     <p className="text-[8px] text-slate-600 font-bold uppercase">Mapped Concept ID-0{i+1}</p>
                  </div>
               </div>
             ))}
          </div>
        </div>

      </div>

      {/* Synthesis Lab (Idea Fusion) */}
      <div className="bg-[#0f172a] border-2 border-indigo-600/30 p-12 rounded-[48px] relative overflow-hidden">
         <div className="flex flex-col lg:flex-row gap-16">
            <div className="flex-1">
               <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center">
                     <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-black uppercase tracking-tighter">Synthesis Terminal</h2>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 mt-1">Idea Fusion Protocol</p>
                  </div>
               </div>
               
               <p className="text-sm text-slate-400 mb-8 leading-relaxed max-w-md">
                  Select two disparate cognitive clusters to generate a unique third-order insight. 
                  The system will analyze structural similarities to forge a new project blueprint.
               </p>

               <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar pr-4">
                  {items.map(item => (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (selectedForFusion.find(i => i.id === item.id)) {
                          setSelectedForFusion(prev => prev.filter(i => i.id !== item.id));
                        } else if (selectedForFusion.length < 2) {
                          setSelectedForFusion(prev => [...prev, item]);
                        }
                      }}
                      className={`w-full text-left p-5 rounded-2xl border transition-all ${selectedForFusion.find(i => i.id === item.id) ? 'bg-indigo-600 border-transparent shadow-lg text-white' : 'bg-[#1e293b] border-[#334155] text-slate-400 hover:border-slate-400'}`}
                    >
                      <div className="flex items-center justify-between">
                         <span className="text-[10px] font-black uppercase tracking-widest">{item.title}</span>
                         {selectedForFusion.find(i => i.id === item.id) && <CheckCircle className="w-4 h-4" />}
                      </div>
                    </button>
                  ))}
               </div>

               <button 
                  disabled={selectedForFusion.length !== 2 || isFusing}
                  onClick={handleFusion}
                  className="w-full mt-8 py-5 bg-white text-black rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-200 disabled:opacity-30 transition-all flex items-center justify-center gap-3"
               >
                  {isFusing ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Execute Fusion
               </button>
            </div>

            <div className="flex-1 bg-[#020617] border border-[#1e293b] rounded-[40px] p-10 flex flex-col items-center justify-center min-h-[450px]">
               {fusionResult ? (
                 <div className="w-full animate-in zoom-in duration-500">
                    <span className="info-badge bg-indigo-500 text-white mb-6 inline-block">Synthesis Successful</span>
                    <h3 className="text-4xl font-black italic tracking-tighter uppercase text-white mb-6 leading-none">{fusionResult.title}</h3>
                    <div className="space-y-6">
                       <p className="text-sm text-slate-400 italic leading-relaxed">"{fusionResult.insight}"</p>
                       <div className="p-6 bg-indigo-600/10 border border-indigo-500/20 rounded-3xl">
                          <p className="text-[10px] font-black text-indigo-400 uppercase mb-2 tracking-widest">Project Blueprint</p>
                          <p className="text-sm font-bold text-white">{fusionResult.projectIdea}</p>
                       </div>
                    </div>
                 </div>
               ) : (
                 <div className="text-center opacity-20">
                    <Fingerprint className="w-20 h-20 mx-auto mb-6" />
                    <p className="text-xs font-black uppercase tracking-[0.5em]">Awaiting Linkage</p>
                 </div>
               )}
            </div>
         </div>
      </div>
    </div>
  );
};

const CheckCircle = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
  </svg>
);

export default IntelligenceLab;
