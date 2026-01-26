
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Zap, Heart, Trophy, RefreshCcw, Brain, Shield, ChevronLeft, ChevronRight, Target, Swords, Activity, Info, Play, Flame } from 'lucide-react';
import { MemoryItem, GameQuestion } from '../types';
import { generateGamePack } from '../geminiService';

interface Props {
  items: MemoryItem[];
  onFinish: (xpEarned: number) => void;
}

const LANES = [-1, 0, 1]; 
const LANE_WIDTH = 130;
const INITIAL_SPEED = 7;
const MAX_SPEED = 25;

const BraneRun: React.FC<Props> = ({ items, onFinish }) => {
  const [gameState, setGameState] = useState<'lobby' | 'topic-select' | 'loading' | 'running' | 'gameover'>('lobby');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [questions, setQuestions] = useState<GameQuestion[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<GameQuestion | null>(null);
  const [feedback, setFeedback] = useState<{ msg: string, correct: boolean } | null>(null);
  
  const [lane, setLane] = useState(0); 
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [distance, setDistance] = useState(0);
  const [obstacles, setObstacles] = useState<{ id: number, x: number, y: number, type: 'block' | 'gate' }[]>([]);
  const [difficultyLevel, setDifficultyLevel] = useState(1);
  const [multiplier, setMultiplier] = useState(1);
  
  const requestRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const obstacleIdRef = useRef(0);

  const availableTopics: string[] = Array.from(new Set<string>(items.flatMap(i => i.tags))).slice(0, 10);

  const startRace = async (topic: string) => {
    setSelectedTopic(topic);
    setGameState('loading');
    const topicItems = topic === 'Total Recall' ? items : items.filter(i => i.tags.includes(topic));
    const pack = await generateGamePack(topicItems.length > 0 ? topicItems : items.slice(0, 5));
    setQuestions(pack);
    setGameState('running');
    setScore(0);
    setDistance(0);
    setLives(3);
    setSpeed(INITIAL_SPEED);
    setObstacles([]);
    setLane(0);
    setDifficultyLevel(1);
    setMultiplier(1);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameState !== 'running' || activeQuestion || feedback) return;
    if (e.key === 'ArrowLeft' || e.key === 'a') setLane(prev => Math.max(-1, prev - 1));
    if (e.key === 'ArrowRight' || e.key === 'd') setLane(prev => Math.min(1, prev + 1));
  }, [gameState, activeQuestion, feedback]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const update = (time: number) => {
    if (lastTimeRef.current !== undefined) {
      if (gameState === 'running' && !activeQuestion && !feedback) {
        setDistance(prev => prev + speed);
        setScore(prev => prev + Math.floor(speed * multiplier));

        setObstacles(prev => {
          const next = prev.map(o => ({ ...o, y: o.y + speed })).filter(o => o.y < 1100);
          
          const spawnChance = 0.02 + (difficultyLevel * 0.008);
          if (next.length < 10 && Math.random() < spawnChance) {
            const isGate = Math.random() < 0.35;
            next.push({
              id: obstacleIdRef.current++,
              x: LANES[Math.floor(Math.random() * LANES.length)],
              y: -200,
              type: isGate ? 'gate' : 'block'
            });
          }
          return next;
        });

        setObstacles(prev => {
          return prev.filter(o => {
            const isColliding = Math.abs(o.y - 650) < 60 && o.x === lane;
            if (isColliding) {
              if (o.type === 'block') {
                setLives(l => l - 1);
                // Difficulty UP on collision
                setSpeed(s => Math.min(MAX_SPEED, s + 3));
                setDifficultyLevel(d => d + 1);
                setMultiplier(1);
                setFeedback({ msg: "COLLISION! SYSTEM DEGRADED", correct: false });
                setTimeout(() => setFeedback(null), 800);
                return false;
              } else if (o.type === 'gate') {
                const nextQ = questions[Math.floor(Math.random() * questions.length)];
                if (nextQ) setActiveQuestion(nextQ);
                return false;
              }
            }
            return true;
          });
        });

        if (lives <= 0) setGameState('gameover');
      }
    }
    lastTimeRef.current = time;
    requestRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameState, activeQuestion, feedback, lane, speed, questions, lives, difficultyLevel]);

  const handleAnswer = (correct: boolean) => {
    if (correct) {
      setScore(s => s + 5000);
      setMultiplier(m => m + 1);
      setLives(l => Math.min(3, l + 1));
      setSpeed(s => Math.max(INITIAL_SPEED, s - 2)); // Correct answer slows down for recovery
      setFeedback({ msg: `CORE SYNC! +5000 (${multiplier+1}x)`, correct: true });
    } else {
      setLives(l => l - 1);
      setDifficultyLevel(d => d + 2); // WRONG ANSWERS MAKE IT CRAZY FAST
      setSpeed(s => Math.min(MAX_SPEED, s + 5));
      setMultiplier(1);
      setFeedback({ msg: "NEURAL MISFIRE! OVERLOAD DETECTED", correct: false });
    }
    setActiveQuestion(null);
    setTimeout(() => setFeedback(null), 1500);
  };

  if (gameState === 'lobby') {
    return (
      <div className="h-full flex flex-col items-center justify-center p-10 bg-[#05071a]">
        <div className="w-28 h-28 bg-indigo-600 rounded-[36px] flex items-center justify-center shadow-[0_0_60px_rgba(79,70,229,0.5)] mb-10 animate-float">
          <Brain className="w-14 h-14 text-white" />
        </div>
        <h2 className="text-7xl font-black italic tracking-tighter uppercase mb-6 text-white neon-text">Synapse Run</h2>
        <p className="text-gray-400 text-center max-w-md mb-12 text-xs font-bold uppercase tracking-[0.4em] leading-relaxed">
          High-frequency active recall. Hit purple gates to stabilize. Avoid red blocks to survive.
        </p>
        <button 
          onClick={() => setGameState('topic-select')} 
          className="px-20 py-7 bg-white text-black rounded-[32px] font-black uppercase tracking-widest text-sm hover:scale-105 transition-all shadow-[0_0_40px_rgba(255,255,255,0.2)] group flex items-center gap-4"
        >
          <Play className="w-5 h-5 fill-black" />
          Initialize Sprint
        </button>
      </div>
    );
  }

  if (gameState === 'topic-select') {
    return (
      <div className="h-full flex flex-col items-center justify-center p-10 bg-[#05071a] animate-in fade-in zoom-in duration-500">
        <h2 className="text-5xl font-black italic uppercase text-white mb-2 tracking-tighter">Choose Memory Cluster</h2>
        <p className="text-gray-500 text-[11px] font-black uppercase tracking-widest mb-12">The AI will build questions from this topic</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-4xl">
           {availableTopics.map(topic => (
             <button 
               key={topic}
               onClick={() => startRace(topic)}
               className="glass p-10 rounded-[40px] border-white/5 hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-all flex flex-col items-center gap-5 group"
             >
                <div className="p-5 bg-white/5 rounded-2xl group-hover:scale-110 group-hover:bg-indigo-600 group-hover:shadow-[0_0_20px_rgba(79,70,229,0.5)] transition-all">
                   <Target className="w-7 h-7 text-indigo-400 group-hover:text-white" />
                </div>
                <span className="text-xs font-black uppercase tracking-widest text-gray-400 group-hover:text-white transition-colors">{topic}</span>
             </button>
           ))}
           <button 
             onClick={() => startRace('Total Recall')}
             className="glass p-10 rounded-[40px] border-white/5 hover:border-purple-500/50 hover:bg-purple-500/10 transition-all flex flex-col items-center gap-5 group"
           >
              <div className="p-5 bg-white/5 rounded-2xl group-hover:scale-110 group-hover:bg-purple-600 transition-all">
                 <Swords className="w-7 h-7 text-purple-400 group-hover:text-white" />
              </div>
              <span className="text-xs font-black uppercase tracking-widest text-gray-400 group-hover:text-white">Total Recall</span>
           </button>
        </div>
      </div>
    );
  }

  if (gameState === 'loading') {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-8 bg-[#05071a]">
        <div className="relative">
          <RefreshCcw className="w-20 h-20 animate-spin text-indigo-500" />
          <Brain className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-indigo-300 animate-pulse" />
        </div>
        <p className="text-xs font-black uppercase tracking-[0.6em] text-indigo-500 animate-pulse text-center">
          Synthesizing Neural Pack<br/>
          <span className="text-gray-600 mt-2 block">{selectedTopic} Mode</span>
        </p>
      </div>
    );
  }

  if (gameState === 'gameover') {
    return (
      <div className="h-full flex flex-col items-center justify-center p-10 bg-[#05071a] animate-in zoom-in duration-500">
        <Trophy className="w-32 h-32 text-yellow-400 mb-10 drop-shadow-[0_0_40px_rgba(250,204,21,0.5)]" />
        <h2 className="text-6xl font-black italic uppercase text-white mb-4 tracking-tighter">Cognitive Limit Reached</h2>
        <p className="text-5xl font-black text-indigo-400 mb-12 tabular-nums tracking-tighter">{score.toLocaleString()} PTS</p>
        <div className="flex gap-8">
           <button onClick={() => setGameState('topic-select')} className="px-12 py-6 glass border-white/10 rounded-[28px] font-black uppercase tracking-widest text-xs hover:bg-white/10 transition-all">Retry Sprint</button>
           <button onClick={() => onFinish(Math.floor(score / 50))} className="px-12 py-6 bg-indigo-600 text-white rounded-[28px] font-black uppercase tracking-widest text-xs hover:scale-110 transition-all shadow-2xl shadow-indigo-900/50">Establish Sync & Exit</button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#010208] relative overflow-hidden">
      {/* Dynamic 3D Environment */}
      <div className="absolute inset-0 perspective-[1500px] overflow-hidden">
         <div className="absolute top-[35%] left-1/2 -translate-x-1/2 w-[800px] h-[3000px] origin-top rotate-x-[75deg] bg-gradient-to-t from-indigo-900/20 via-blue-900/5 to-transparent border-x border-white/10">
            <div className="absolute inset-0 animate-grid-flow grid-lines-arcade" />
            <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/10" />
            <div className="absolute right-1/3 top-0 bottom-0 w-px bg-white/10" />
            {/* Speed Streaks */}
            <div className={`absolute inset-0 opacity-${Math.floor(speed/3)*10} transition-opacity duration-1000`}>
                {[...Array(20)].map((_, i) => (
                  <div key={i} className="absolute h-40 w-px bg-white/20 animate-streak" style={{ left: `${Math.random()*100}%`, top: `${Math.random()*100}%`, animationDelay: `${Math.random()*2}s` }} />
                ))}
            </div>
         </div>
      </div>

      {/* HUD Overlay */}
      <div className="absolute top-0 left-0 right-0 p-12 flex justify-between items-start z-[70] pointer-events-none">
        <div className="flex flex-col gap-4">
           <div className="glass px-8 py-4 rounded-[28px] border-white/10 flex items-center gap-5 shadow-2xl">
              <Heart className={`w-6 h-6 ${lives < 2 ? 'text-red-500 animate-pulse' : 'text-red-400'}`} fill="currentColor" />
              <span className="text-3xl font-black tabular-nums">{lives}</span>
           </div>
           <div className="glass px-8 py-4 rounded-[28px] border-white/10 flex items-center gap-5 shadow-2xl">
              <Activity className="w-6 h-6 text-indigo-400" />
              <span className="text-3xl font-black text-indigo-400 tabular-nums">LV.{difficultyLevel}</span>
           </div>
        </div>
        <div className="text-right flex flex-col items-end">
           <div className="flex items-center gap-4 mb-2">
              {multiplier > 1 && <span className="text-2xl font-black text-yellow-400 italic animate-bounce">{multiplier}X COMBO</span>}
              <p className="text-5xl font-black italic tracking-tighter text-white neon-text tabular-nums">{score.toLocaleString()}</p>
           </div>
           <p className="text-[11px] font-black uppercase tracking-[0.4em] text-indigo-500/60">SYNAPSE SCORE</p>
        </div>
      </div>

      {/* Game Entities */}
      <div className="absolute inset-0 z-50 flex justify-center pointer-events-none">
         <div className="relative w-[500px] h-full overflow-hidden">
            {obstacles.map(o => {
               const z = Math.max(0.4, (o.y / 700));
               return (
                 <div 
                   key={o.id}
                   className={`absolute w-24 h-24 rounded-3xl flex items-center justify-center transition-transform duration-75 ${
                     o.type === 'block' ? 'bg-red-500/20 border-2 border-red-500/60 shadow-[0_0_20px_rgba(239,68,68,0.3)]' : 'bg-indigo-600 border-2 border-indigo-400 shadow-[0_0_50px_rgba(79,70,229,1)] scale-110'
                   }`}
                   style={{ 
                     left: `calc(50% + ${o.x * LANE_WIDTH}px - 48px)`, 
                     top: `${o.y}px`,
                     transform: `scale(${z}) translateY(${o.y * 0.1}px)`
                   }}
                 >
                   {o.type === 'block' ? <Shield className="w-12 h-12 text-red-500/60" /> : <Zap className="w-14 h-14 text-white animate-pulse" />}
                 </div>
               );
            })}

            {/* Avatar */}
            <div 
              className="absolute w-28 h-28 transition-all duration-150 bottom-48"
              style={{ left: `calc(50% + ${lane * LANE_WIDTH}px - 56px)` }}
            >
               <div className="w-full h-full bg-indigo-600 rounded-[36px] flex items-center justify-center shadow-[0_0_80px_rgba(79,70,229,0.7)] relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent" />
                  <Brain className="w-14 h-14 text-white drop-shadow-lg" />
                  {multiplier > 1 && <div className="absolute inset-0 bg-yellow-400/20 animate-pulse" />}
                  <div className="absolute -bottom-4 w-full h-8 bg-indigo-400/30 blur-2xl" />
               </div>
               <div className={`w-20 h-3 bg-indigo-500/40 blur-lg mx-auto mt-6 rounded-full animate-pulse transition-transform ${speed > 15 ? 'scale-x-150' : ''}`} />
            </div>
         </div>
      </div>

      {/* Toasts */}
      {feedback && (
        <div className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-[200px] px-12 py-5 rounded-[24px] glass border-2 z-[150] animate-in slide-in-from-bottom-10 fade-in duration-300 ${feedback.correct ? 'border-green-500 text-green-400 shadow-[0_0_40px_rgba(34,197,94,0.3)]' : 'border-red-500 text-red-400 shadow-[0_0_40px_rgba(239,68,68,0.3)]'}`}>
           <span className="text-sm font-black uppercase tracking-[0.2em]">{feedback.msg}</span>
        </div>
      )}

      {/* Interactive Question Overlay */}
      {activeQuestion && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-8 bg-[#010208]/98 backdrop-blur-3xl animate-in zoom-in fade-in duration-500">
           <div className="w-full max-w-3xl glass p-20 rounded-[64px] border-white/10 text-center relative overflow-hidden shadow-[0_0_100px_rgba(79,70,229,0.2)]">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-transparent via-indigo-500 to-transparent animate-pulse" />
              
              <div className="mb-14">
                <div className="flex items-center justify-center gap-3 mb-8">
                   <div className="p-3 bg-indigo-600 rounded-2xl">
                      <Zap className="w-6 h-6 text-white" />
                   </div>
                   <span className="text-xs font-black uppercase tracking-[0.8em] text-indigo-400">Knowledge Breach Identified</span>
                </div>
                <h3 className="text-4xl md:text-5xl font-black text-white leading-[1.1] tracking-tighter italic">
                  {activeQuestion.question}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activeQuestion.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleAnswer(i === activeQuestion.correctAnswer)}
                    className="glass p-10 rounded-[32px] text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black hover:border-transparent transition-all active:scale-95 border border-white/5 text-gray-500 group relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="relative z-10">{opt}</span>
                  </button>
                ))}
              </div>

              <div className="mt-12 flex items-center justify-center gap-2 opacity-30">
                 <Info className="w-4 h-4" />
                 <span className="text-[10px] font-bold uppercase tracking-widest">Select correctly to restore neural stability</span>
              </div>
           </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .grid-lines-arcade {
          background-image: linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
          background-size: 100px 100px;
        }
        @keyframes grid-flow {
          0% { background-position: 0 0; }
          100% { background-position: 0 1000px; }
        }
        .animate-grid-flow {
          animation: grid-flow 2.5s linear infinite;
        }
        @keyframes streak {
          from { transform: translateY(-100vh); opacity: 0; }
          50% { opacity: 1; }
          to { transform: translateY(100vh); opacity: 0; }
        }
        .animate-streak {
          animation: streak 0.8s linear infinite;
        }
      `}} />
    </div>
  );
};

export default BraneRun;
