
import React, { useState, useEffect, useRef } from 'react';
import { Mic, X, Volume2, Loader2 } from 'lucide-react';
import { GoogleGenAI, Modality } from '@google/genai';
import { MemoryItem } from '../types';

interface Props {
  memoryItems: MemoryItem[];
  onClose: () => void;
}

const WhisperMode: React.FC<Props> = ({ memoryItems, onClose }) => {
  const [status, setStatus] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const audioContextRef = useRef<AudioContext | null>(null);

  const startListening = () => {
    setStatus('listening');
    // For this prototype, we'll simulate the voice interaction with a prompt
    // In a full production env, we'd use navigator.mediaDevices.getUserMedia + live.connect
    const q = prompt("Speak to Synapse (Whisper Simulation):");
    if (q) {
      handleQuery(q);
    } else {
      setStatus('idle');
    }
  };

  const handleQuery = async (query: string) => {
    setStatus('thinking');
    setTranscript(query);
    
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const context = memoryItems.map(m => `[${m.title}] ${m.summary}`).join('\n');
    
    try {
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash-preview-tts',
        contents: [{ parts: [{ text: `Based on my brain: ${context}. Answer concisely as a voice assistant: ${query}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          }
        }
      });

      setStatus('speaking');
      const base64Audio = result.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        playAudio(base64Audio);
      }
    } catch (e) {
      console.error(e);
      setStatus('idle');
    }
  };

  const playAudio = async (base64: string) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    const ctx = audioContextRef.current;
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
    
    const dataInt16 = new Int16Array(bytes.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.onended = () => setStatus('idle');
    source.start();
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/80 backdrop-blur-xl animate-in fade-in duration-300">
      <button onClick={onClose} className="absolute top-8 right-8 p-3 glass rounded-full hover:bg-white/10">
        <X className="w-6 h-6" />
      </button>

      <div className="flex flex-col items-center gap-12 max-w-lg text-center px-6">
        <div className="relative">
          <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 ${
            status === 'listening' ? 'bg-red-500 scale-125 shadow-[0_0_50px_rgba(239,68,68,0.5)]' :
            status === 'thinking' ? 'bg-indigo-500 animate-pulse' :
            status === 'speaking' ? 'bg-green-500 scale-110 shadow-[0_0_50px_rgba(34,197,94,0.5)]' :
            'bg-white/10'
          }`}>
            {status === 'thinking' ? <Loader2 className="w-12 h-12 animate-spin" /> : <Mic className="w-12 h-12" />}
          </div>
          {status === 'speaking' && (
            <div className="absolute -inset-4 border-2 border-green-500 rounded-full animate-ping opacity-20" />
          )}
        </div>

        <div>
          <h2 className="text-3xl font-black mb-2 uppercase tracking-tighter italic">Whisper Mode</h2>
          <p className="text-gray-400 text-sm">{
            status === 'listening' ? 'Synapse is listening...' :
            status === 'thinking' ? 'Recall in progress...' :
            status === 'speaking' ? 'Voicing insights...' :
            'Ready for voice retrieval'
          }</p>
        </div>

        {transcript && (
          <div className="p-6 glass rounded-2xl bg-white/5 border-white/10 w-full">
             <p className="text-xs text-gray-500 uppercase font-bold mb-2">Query</p>
             <p className="text-sm italic">"{transcript}"</p>
          </div>
        )}

        {status === 'idle' && (
          <button 
            onClick={startListening}
            className="px-8 py-4 bg-white text-black rounded-full font-black uppercase tracking-widest hover:scale-105 transition-transform"
          >
            Activate Voice
          </button>
        )}
      </div>
    </div>
  );
};

export default WhisperMode;
