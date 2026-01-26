
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Brain, Search, Users, LayoutDashboard, Globe, Upload, Layers, Activity, X, 
  PlusCircle, Zap, Mic, Bell, RefreshCcw, Star, Trophy, Flame, LogOut, 
  Gamepad2, BookOpen, Filter, MessageSquare, Info
} from 'lucide-react';
import { MemoryItem, Classroom, User, SourceType } from './types';
import { processContent, extractImageText } from './geminiService';
import MemoryCard from './components/MemoryCard';
import NeuralGalaxy from './components/NeuralGalaxy';
import ChatInterface from './components/ChatInterface';
import IntelligenceLab from './components/IntelligenceLab';
import WhisperMode from './components/WhisperMode';
import Auth from './components/Auth';
import IngestionModal from './components/IngestionModal';
import BraneRun from './components/BraneRun';
import FlashcardForge from './components/FlashcardForge';
import ClassroomView from './components/ClassroomView';

const initialUser: User = {
  name: "Alex Johnson",
  email: "alex@synapse.xyz",
  avatar: "https://picsum.photos/seed/alex/100/100",
  stats: { notes: 124, classes: 4, accuracy: 94 },
  gamification: {
    level: 3,
    xp: 450,
    maxXp: 1000,
    streak: 12,
    achievements: ['Early Adapter', 'Memory Master']
  }
};

const initialClassrooms: Classroom[] = [
  { 
    id: '1', 
    name: 'CS 301: Neural Architectures', 
    inviteCode: 'SYN-301', 
    members: [
      { name: 'Alex J.', avatar: 'https://picsum.photos/seed/alex/100/100', xp: 4500 },
      { name: 'Sarah K.', avatar: 'https://picsum.photos/seed/sarah/100/100', xp: 3200 },
    ], 
    itemIds: ['1', '2', '3'],
    leaderboard: [
      { name: 'Alex J.', score: 4500 },
      { name: 'Sarah K.', score: 3200 }
    ]
  },
];

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<'vault' | 'galaxy' | 'chat' | 'classrooms' | 'labs' | 'run' | 'flashcards'>('vault');
  const [items, setItems] = useState<MemoryItem[]>([]);
  const [user, setUser] = useState<User>(initialUser);
  const [classrooms, setClassrooms] = useState<Classroom[]>(initialClassrooms);
  const [isIngestModalOpen, setIsIngestModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const dummyItems: MemoryItem[] = [
      {
        id: '1',
        title: 'Recursion & Stack Frames',
        summary: 'Deep dive into recursive calls and how they affect memory allocation.',
        content: 'Recursion occurs when a function calls itself...',
        type: 'pdf',
        tags: ['CS', 'algorithms'],
        createdAt: Date.now() - 86400000 * 5,
        lastAccessedAt: Date.now() - 86400000 * 2,
        accessCount: 12,
        concepts: ['Base Case', 'Memory Stack'],
        links: [],
        xpValue: 50
      },
      {
        id: '2',
        title: 'Neural Networks Basics',
        summary: 'Introductory concepts of weights, biases, and activation functions.',
        content: 'Neural networks are inspired by the biological brain...',
        type: 'image',
        tags: ['AI', 'deep-learning'],
        createdAt: Date.now() - 86400000,
        lastAccessedAt: Date.now(),
        accessCount: 25,
        concepts: ['Neurons', 'Weights'],
        links: [],
        xpValue: 75
      }
    ];
    setItems(dummyItems);
  }, []);

  const addXp = (amount: number) => {
    setUser(prev => {
      let newXp = prev.gamification.xp + amount;
      let newLevel = prev.gamification.level;
      if (newXp >= prev.gamification.maxXp) {
        newXp = newXp - prev.gamification.maxXp;
        newLevel++;
      }
      return { ...prev, gamification: { ...prev.gamification, xp: newXp, level: newLevel } };
    });
  };

  const filteredItems = useMemo(() => {
    return items.filter(item => 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [items, searchQuery]);

  if (!isLoggedIn) {
    return <Auth onLogin={(u) => { setUser({ ...initialUser, ...u }); setIsLoggedIn(true); }} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#020617] text-slate-100">
      {/* Sidebar: Solid Command Panel */}
      <aside className="w-72 bg-[#0f172a] border-r border-[#1e293b] flex flex-col z-20">
        <div className="p-8 flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white uppercase">Brane OS</h1>
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-indigo-400">System v2.5.0</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          <h2 className="px-4 text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4">Core Modules</h2>
          {[
            { id: 'vault', icon: LayoutDashboard, label: 'Memory Vault' },
            { id: 'chat', icon: MessageSquare, label: 'Neural Chat' },
            { id: 'classrooms', icon: Users, label: 'Hubs' },
            { id: 'run', icon: Gamepad2, label: 'Recall Sprint' },
            { id: 'labs', icon: Activity, label: 'Intell. Lab' },
            { id: 'flashcards', icon: BookOpen, label: 'Forge' },
            { id: 'galaxy', icon: Layers, label: 'Galaxy' },
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-colors ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40' : 'text-slate-400 hover:bg-[#1e293b] hover:text-white'}`}
            >
              <tab.icon className="w-4 h-4" /> {tab.label}
            </button>
          ))}
        </nav>

        {/* User Stats: Solid Blocks */}
        <div className="p-6 bg-[#020617]/50 border-t border-[#1e293b]">
          <div className="mb-4">
            <div className="flex justify-between text-[10px] font-black uppercase mb-1">
              <span className="text-slate-500">Sync Rank</span>
              <span className="text-indigo-400">Lv.{user.gamification.level}</span>
            </div>
            <div className="h-1.5 w-full bg-[#1e293b] rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500" style={{ width: `${(user.gamification.xp / user.gamification.maxXp) * 100}%` }} />
            </div>
          </div>
          <button onClick={() => setShowHelp(!showHelp)} className="w-full flex items-center justify-center gap-2 py-3 bg-[#1e293b] hover:bg-[#334155] rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
            <Info className="w-3.5 h-3.5" /> Guide
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 flex flex-col relative">
        <header className="h-20 bg-[#020617] border-b border-[#1e293b] flex items-center justify-between px-10">
          <div className="flex-1 max-w-lg relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Query memory banks..." 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
              className="w-full bg-[#0f172a] border border-[#1e293b] rounded-xl py-3 pl-12 pr-4 text-xs focus:outline-none focus:border-indigo-500 transition-all font-medium"
            />
          </div>
          <button onClick={() => setIsIngestModalOpen(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-900/40">
            <PlusCircle className="w-4 h-4" /> Ingest Data
          </button>
        </header>

        {/* Neural Glossary Overlay */}
        {showHelp && (
          <div className="absolute top-24 right-10 w-80 bg-[#1e293b] border border-indigo-500/30 p-6 rounded-2xl z-[100] shadow-2xl animate-in slide-in-from-top-4 duration-200">
            <div className="flex justify-between items-center mb-4">
               <h3 className="text-xs font-black uppercase tracking-widest text-indigo-400">System Glossary</h3>
               <button onClick={() => setShowHelp(false)}><X className="w-4 h-4 text-slate-500" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-black uppercase text-white mb-1">Decay Radar</p>
                <p className="text-[11px] text-slate-400">Tracks how fast you're forgetting notes based on the Ebbinghaus curve. Low % = Review urgently.</p>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase text-white mb-1">Confusion Heatmap</p>
                <p className="text-[11px] text-slate-400">Detects high-friction items. Topics you access frequently but fail in sprints are marked 'Hot'.</p>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase text-white mb-1">Recall Sprint</p>
                <p className="text-[11px] text-slate-400">Active recall gamified. Correct answers restore stability; errors trigger system alerts.</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-[#020617]">
          {activeTab === 'vault' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredItems.map(item => <MemoryCard key={item.id} item={item} onClick={() => {}} />)}
            </div>
          )}
          {activeTab === 'labs' && <IntelligenceLab items={items} />}
          {activeTab === 'chat' && <ChatInterface memoryItems={items} />}
          {activeTab === 'classrooms' && <ClassroomView classrooms={classrooms} items={items} onStartRun={() => setActiveTab('run')} onJoinClassroom={() => {}} onCreateClassroom={() => {}} />}
          {activeTab === 'run' && <BraneRun items={items} onFinish={(xp) => { addXp(xp); setActiveTab('vault'); }} />}
          {activeTab === 'flashcards' && <FlashcardForge items={items} onFinish={(xp) => { addXp(xp); setActiveTab('vault'); }} />}
          {activeTab === 'galaxy' && <div className="h-full border border-[#1e293b] rounded-3xl overflow-hidden"><NeuralGalaxy items={items} /></div>}
        </div>
      </main>

      {isIngestModalOpen && <IngestionModal onClose={() => setIsIngestModalOpen(false)} onIngest={() => setIsIngestModalOpen(false)} />}
    </div>
  );
};

export default App;
