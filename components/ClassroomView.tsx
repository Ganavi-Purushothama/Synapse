
import React, { useState } from 'react';
// Added Brain to the imports from lucide-react
import { Users, Plus, UserPlus, FileText, Gamepad2, Trophy, ArrowRight, X, Shield, Star, Crown, Share2, BookOpen, Brain } from 'lucide-react';
import { Classroom, MemoryItem } from '../types';

interface Props {
  classrooms: Classroom[];
  items: MemoryItem[];
  onStartRun: (topic: string) => void;
  onJoinClassroom: (code: string) => void;
  onCreateClassroom: (name: string) => void;
}

const ClassroomView: React.FC<Props> = ({ classrooms, items, onStartRun, onJoinClassroom, onCreateClassroom }) => {
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [selectedClassId, setSelectedClassId] = useState<string | null>(classrooms[0]?.id || null);

  const activeClass = classrooms.find(c => c.id === selectedClassId);

  return (
    <div className="h-full flex flex-col gap-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between">
         <div className="flex items-center gap-5">
            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
               <Users className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white">Neural Hubs</h2>
              <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.4em] mt-1">Multi-user knowledge distribution</p>
            </div>
         </div>
         <div className="flex gap-4">
            <button 
              onClick={() => setIsJoinModalOpen(true)}
              className="px-8 py-4 glass border-white/10 text-gray-400 rounded-2xl flex items-center gap-3 hover:bg-white/[0.05] hover:text-white transition-all text-[11px] font-black uppercase tracking-widest"
            >
               <UserPlus className="w-4 h-4" /> Join Node
            </button>
            <button 
              onClick={() => onCreateClassroom(prompt('New Hub Name:') || 'Subconscious Beta')}
              className="px-8 py-4 bg-indigo-600 text-white rounded-2xl flex items-center gap-3 hover:bg-indigo-500 transition-all text-[11px] font-black uppercase tracking-widest shadow-xl shadow-indigo-900/40"
            >
               <Plus className="w-4 h-4" /> Forge Node
            </button>
         </div>
      </div>

      <div className="flex-1 flex gap-8 min-h-0">
        {/* Sidebar: Hub List */}
        <div className="w-80 flex flex-col gap-3 overflow-y-auto custom-scrollbar pr-3">
           {classrooms.map(c => (
             <button
               key={c.id}
               onClick={() => setSelectedClassId(c.id)}
               className={`p-7 rounded-[36px] text-left transition-all border ${
                 selectedClassId === c.id 
                   ? 'bg-indigo-600 border-transparent shadow-[0_25px_50px_rgba(79,70,229,0.3)] scale-[1.02]' 
                   : 'glass border-white/5 hover:border-white/20 hover:bg-white/[0.08]'
               }`}
             >
                <div className="flex items-center justify-between mb-5">
                   <div className={`p-3 rounded-xl ${selectedClassId === c.id ? 'bg-white/20' : 'bg-white/5'}`}>
                      <Users className="w-4 h-4" />
                   </div>
                   <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className={`text-[10px] font-black uppercase tracking-widest ${selectedClassId === c.id ? 'text-white' : 'text-gray-500'}`}>
                        {c.members.length} ONLINE
                      </span>
                   </div>
                </div>
                <h3 className="font-black text-lg uppercase tracking-tight mb-1">{c.name}</h3>
                <div className="flex items-center gap-3 mt-3">
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded ${selectedClassId === c.id ? 'bg-white/20 text-white' : 'bg-white/5 text-gray-600'}`}>CODE: {c.inviteCode}</span>
                    <span className={`text-[9px] font-black ${selectedClassId === c.id ? 'text-white/60' : 'text-gray-700'}`}>{c.itemIds.length} CLUSTERS</span>
                </div>
             </button>
           ))}
        </div>

        {/* Hub Active View */}
        {activeClass ? (
          <div className="flex-1 flex flex-col gap-6 overflow-hidden animate-in slide-in-from-right-10 duration-500">
             
             {/* Hub Header Card */}
             <div className="glass p-12 rounded-[56px] border-white/5 relative overflow-hidden flex flex-col md:flex-row gap-12 items-center bg-gradient-to-br from-white/[0.02] to-transparent">
                <div className="absolute top-0 right-0 p-16 opacity-[0.03] pointer-events-none rotate-12 scale-150">
                  <Brain className="w-64 h-64 text-white" />
                </div>
                
                <div className="w-40 h-40 bg-indigo-600 rounded-[48px] flex items-center justify-center shadow-2xl shrink-0 group hover:rotate-6 transition-transform">
                   <Crown className="w-20 h-20 text-white drop-shadow-2xl" />
                </div>

                <div className="flex-1 text-center md:text-left">
                   <div className="flex flex-wrap items-center gap-3 mb-6 justify-center md:justify-start">
                      <span className="text-[11px] font-black px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl uppercase tracking-[0.2em]">INVITE: {activeClass.inviteCode}</span>
                      <span className="text-[11px] font-black px-4 py-2 bg-green-500/10 border border-green-500/20 text-green-400 rounded-2xl uppercase tracking-[0.2em]">SYNC ACTIVE</span>
                   </div>
                   <h2 className="text-6xl font-black italic uppercase tracking-tighter text-white mb-6 leading-[0.9]">{activeClass.name}</h2>
                   
                   <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                      <button 
                        onClick={() => onStartRun(activeClass.name)}
                        className="px-12 py-5 bg-white text-black rounded-[28px] font-black uppercase tracking-widest text-xs hover:scale-110 transition-all flex items-center gap-3 shadow-2xl"
                      >
                         <Gamepad2 className="w-5 h-5 fill-black" /> Collective Sprint
                      </button>
                      <button className="px-10 py-5 glass border-white/10 rounded-[28px] text-[11px] font-black uppercase tracking-widest hover:bg-white/5 transition-all flex items-center gap-3">
                         <Share2 className="w-4 h-4" /> Share Hub
                      </button>
                   </div>
                </div>
             </div>

             <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-0">
                {/* Leaderboard Tier */}
                <div className="glass p-10 rounded-[48px] border-white/5 flex flex-col bg-white/[0.01]">
                   <div className="flex items-center justify-between mb-10">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 bg-yellow-400/10 rounded-xl flex items-center justify-center border border-yellow-400/20">
                            <Trophy className="w-5 h-5 text-yellow-400" />
                         </div>
                         <h3 className="text-sm font-black uppercase tracking-[0.3em] text-gray-400">Recall Rankings</h3>
                      </div>
                      <span className="text-[10px] font-black text-yellow-400/60 uppercase">Updated LIVE</span>
                   </div>
                   <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar pr-3">
                      {activeClass.members.sort((a,b) => b.xp - a.xp).map((member, i) => (
                        <div key={member.name} className={`p-5 rounded-3xl border flex items-center justify-between group transition-all ${i === 0 ? 'bg-yellow-400/5 border-yellow-400/10 shadow-[0_10px_30px_rgba(250,204,21,0.05)]' : 'bg-white/5 border-white/5 hover:border-white/10'}`}>
                           <div className="flex items-center gap-5">
                              <span className={`text-sm font-black w-6 text-center ${i === 0 ? 'text-yellow-400' : 'text-gray-600'}`}>{i + 1}</span>
                              <div className="relative">
                                 <img src={member.avatar} className={`w-12 h-12 rounded-2xl border-2 p-0.5 ${i === 0 ? 'border-yellow-400' : 'border-white/10'}`} alt="" />
                                 {i === 0 && <Star className="absolute -top-2 -right-2 w-5 h-5 text-yellow-400 fill-yellow-400 animate-pulse" />}
                              </div>
                              <div>
                                 <span className="text-sm font-black text-white block">{member.name}</span>
                                 <span className="text-[10px] font-bold text-gray-600 uppercase">SYNAPSE LV.{(i % 5) + 3}</span>
                              </div>
                           </div>
                           <div className="text-right">
                              <span className={`text-sm font-black block ${i === 0 ? 'text-yellow-400' : 'text-indigo-400'}`}>{member.xp.toLocaleString()}</span>
                              <span className="text-[9px] font-black text-gray-700 uppercase">SYNC XP</span>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>

                {/* Resource Bank */}
                <div className="glass p-10 rounded-[48px] border-white/5 flex flex-col bg-white/[0.01]">
                   <div className="flex items-center justify-between mb-10">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center border border-indigo-500/20">
                            <BookOpen className="w-5 h-5 text-indigo-400" />
                         </div>
                         <h3 className="text-sm font-black uppercase tracking-[0.3em] text-gray-400">Collective Clusters</h3>
                      </div>
                      <button className="text-[11px] font-black text-indigo-500 hover:text-indigo-400 uppercase flex items-center gap-2 group">
                         <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" /> Contribute
                      </button>
                   </div>
                   <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar pr-3">
                      {items.filter(i => activeClass.itemIds.includes(i.id)).map(item => (
                        <div key={item.id} className="p-6 bg-white/5 rounded-3xl border border-white/5 flex items-center justify-between group hover:bg-white/[0.08] hover:scale-[1.01] transition-all cursor-pointer">
                           <div className="flex items-center gap-5">
                              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all text-gray-600">
                                 <FileText className="w-5 h-5" />
                              </div>
                              <div>
                                 <p className="text-sm font-black text-white group-hover:text-indigo-400 transition-colors uppercase tracking-tight">{item.title}</p>
                                 <div className="flex items-center gap-3 mt-1.5">
                                    <span className="text-[10px] text-gray-500 font-bold">SYN-ID: {item.id.slice(0,4)}</span>
                                    <span className="text-[10px] text-indigo-500 font-black uppercase">SHARED BY ME</span>
                                 </div>
                              </div>
                           </div>
                           <ArrowRight className="w-5 h-5 text-gray-700 group-hover:text-white transition-all" />
                        </div>
                      ))}
                      {activeClass.itemIds.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center opacity-20 text-center p-16">
                           <Shield className="w-16 h-16 mb-6" />
                           <p className="text-sm font-black uppercase tracking-[0.4em]">Node Storage Empty</p>
                           <p className="text-[11px] font-bold mt-2">Add shared resources to start collective learning</p>
                        </div>
                      )}
                   </div>
                </div>
             </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center opacity-30 animate-pulse">
             <div className="w-24 h-24 bg-white/5 rounded-[40px] flex items-center justify-center mb-8">
                <Users className="w-12 h-12" />
             </div>
             <p className="text-2xl font-black uppercase tracking-[0.6em]">Select Neural Hub</p>
             <p className="text-[11px] font-bold mt-4 uppercase tracking-widest text-gray-500">Pick a classroom to begin synchronized study</p>
          </div>
        )}
      </div>

      {/* Join Hub Overlay */}
      {isJoinModalOpen && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-8 bg-[#010208]/95 backdrop-blur-3xl animate-in zoom-in duration-500">
           <div className="w-full max-w-lg glass p-16 rounded-[64px] border-white/10 text-center relative shadow-[0_0_100px_rgba(79,70,229,0.2)]">
              <button onClick={() => setIsJoinModalOpen(false)} className="absolute top-10 right-10 p-4 glass rounded-full hover:bg-white/10 transition-all"><X className="w-6 h-6"/></button>
              <div className="w-24 h-24 bg-indigo-600/20 rounded-[40px] flex items-center justify-center mx-auto mb-10 text-indigo-500 border border-indigo-500/20">
                 <UserPlus className="w-12 h-12" />
              </div>
              <h3 className="text-4xl font-black italic uppercase text-white mb-3 tracking-tighter">Sync with Hub</h3>
              <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-12">Establish a link with an existing classroom node</p>
              
              <div className="relative mb-10 group">
                <input 
                  type="text" 
                  placeholder="SYN-XXX-XXX"
                  value={inviteCode}
                  onChange={e => setInviteCode(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/10 rounded-3xl py-7 px-8 text-center text-2xl font-black uppercase tracking-[0.5em] focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder:text-gray-800"
                />
              </div>

              <button 
                onClick={() => { onJoinClassroom(inviteCode); setIsJoinModalOpen(false); }}
                className="w-full py-6 bg-white text-black rounded-3xl font-black uppercase tracking-widest text-sm hover:scale-105 transition-all shadow-[0_20px_40px_rgba(255,255,255,0.1)] active:scale-95"
              >
                Establish Neural Link
              </button>
              
              <p className="mt-8 text-[11px] font-bold text-gray-600 uppercase tracking-widest">Secure Link • Synapse OS</p>
           </div>
        </div>
      )}
    </div>
  );
};

export default ClassroomView;
