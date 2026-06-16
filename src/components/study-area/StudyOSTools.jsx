import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, Headphones, Sparkles, Play, Pause, Plus, BookOpen, Layers, Network, ZoomIn, ZoomOut, Maximize, Share2 } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

export default function StudyOSTools({ activeView }) {
  const { flashcardDecks, addCardToDeck, updateDeckStats } = useStudyStore();
  
  // Use first deck by default (persisted from store #6)
  const activeDeck = flashcardDecks[0] || { id: 'default', name: 'My Deck', cards: [], sessionStats: { easy: 0, good: 0, hard: 0 } };
  const flashcards = activeDeck.cards || [];
  
  const [isFlipped, setIsFlipped] = useState(false);
  const [currentCard, setCurrentCard] = useState(0);
  const [deckCompleted, setDeckCompleted] = useState(false);
  const [sessionStats, setSessionStats] = useState({ easy: 0, good: 0, hard: 0 });
  
  // Audio state
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(252);
  const [selectedSources, setSelectedSources] = useState({ bio: true, history: false });
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioTitle, setAudioTitle] = useState("Understanding the Mitochondria");
  const [audioDuration, setAudioDuration] = useState("14:22");
  const [audioDurationSecs, setAudioDurationSecs] = useState(862);

  // Mind Map state
  const [isGeneratingMap, setIsGeneratingMap] = useState(false);
  const [nodes, setNodes] = useState([
    { id: '1', x: 350, y: 220, label: 'Cell Biology', type: 'core' },
    { id: '2', x: 120, y: 100, label: 'Mitochondria', type: 'Organelle' },
    { id: '3', x: 580, y: 100, label: 'Nucleus', type: 'Structure' },
    { id: '4', x: 350, y: 380, label: 'Mitosis', type: 'Process' },
  ]);

  // Audio progress ticker
  useEffect(() => {
    let interval;
    if (isPlaying && audioProgress < audioDurationSecs) {
      interval = setInterval(() => setAudioProgress(p => Math.min(p + 1, audioDurationSecs)), 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, audioProgress, audioDurationSecs]);

  const [isGenerating, setIsGenerating] = useState(false);

  const generateFlashcard = () => {
    if (isGenerating) return;
    setIsGenerating(true);
    
    const newCards = [
      { q: 'What is the function of the Golgi apparatus?', a: 'It is responsible for modifying, sorting, and packaging proteins and lipids for delivery to targeted destinations.' },
      { q: 'What are lysosomes?', a: 'Membrane-bound cell organelles that contain digestive enzymes, acting as the waste disposal system of the cell.' },
      { q: 'What is the purpose of the cell membrane?', a: 'It provides protection for a cell, and regulates what enters and exits the cell.' },
      { q: 'What is osmosis?', a: 'The movement of water molecules through a semipermeable membrane from a region of lower solute concentration to higher solute concentration.' },
      { q: 'What is the role of ribosomes?', a: 'Ribosomes are responsible for protein synthesis by translating mRNA into polypeptide chains.' }
    ];
    
    setTimeout(() => {
      const randomCard = newCards[Math.floor(Math.random() * newCards.length)];
      addCardToDeck(activeDeck.id, randomCard);
      setCurrentCard(flashcards.length); // Jump to new card
      setIsFlipped(false);
      setDeckCompleted(false);
      setIsGenerating(false);
    }, 1500);
  };

  const handleCardReview = (quality) => {
    const newStats = { ...sessionStats, [quality]: sessionStats[quality] + 1 };
    setSessionStats(newStats);

    if (currentCard < flashcards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentCard(c => c + 1), 300);
    } else {
      updateDeckStats(activeDeck.id, newStats);
      setTimeout(() => setDeckCompleted(true), 300);
    }
  };

  const restartDeck = () => {
    setCurrentCard(0);
    setIsFlipped(false);
    setDeckCompleted(false);
    setSessionStats({ easy: 0, good: 0, hard: 0 });
  };

  const generateDeepDive = () => {
    if (isGeneratingAudio) return;
    setIsGeneratingAudio(true);
    setIsPlaying(false);
    
    setTimeout(() => {
      let title = "Cellular Architecture & Transport";
      let duration = "12:15";
      let secs = 735;
      
      if (selectedSources.history && !selectedSources.bio) {
        title = "The Renaissance: Rebirth of Art & Science";
        duration = "10:42";
        secs = 642;
      } else if (selectedSources.history && selectedSources.bio) {
        title = "Interdisciplinary Deep Dive: Biology & History";
        duration = "18:30";
        secs = 1110;
      }
      
      setAudioTitle(title);
      setAudioDuration(duration);
      setAudioDurationSecs(secs);
      setAudioProgress(0);
      setIsPlaying(true);
      setIsGeneratingAudio(false);
    }, 2000);
  };

  const generateMindMap = () => {
    if (isGeneratingMap) return;
    setIsGeneratingMap(true);
    setTimeout(() => {
      setIsGeneratingMap(false);
      const newNodeId = Date.now().toString();
      setNodes(nds => [
        ...nds,
        { 
          id: newNodeId, 
          x: 580, 
          y: 350, 
          label: 'Ribosomes', 
          type: 'Structure'
        }
      ]);
    }, 2500);
  };

  const getHeaderInfo = () => {
    if (activeView === 'tools_audio') return { icon: <Headphones size={32} />, title: 'Audio Deep Dives', desc: 'Generate conversational podcasts from your notes.', color: 'bg-purple-500/20 text-purple-400' };
    if (activeView === 'tools_mindmap') return { icon: <Network size={32} />, title: 'AI Knowledge Maps', desc: 'Visualize the connections between concepts dynamically.', color: 'bg-orange-500/20 text-orange-400' };
    return { icon: <BrainCircuit size={32} />, title: 'Flashcards & Quizzes', desc: 'Master your concepts with AI-generated spaced repetition.', color: 'bg-emerald-500/20 text-emerald-400' };
  };

  const header = getHeaderInfo();

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full h-full flex flex-col overflow-y-auto scrollbar-hide relative font-sans text-slate-200"
    >
      {/* Background Glows based on tool */}
      <div className={`absolute top-0 right-0 w-[600px] h-[600px] blur-[120px] pointer-events-none rounded-full transition-colors duration-1000 ${
        activeView === 'tools_audio' ? 'bg-purple-500/10' : activeView === 'tools_mindmap' ? 'bg-orange-500/10' : 'bg-emerald-500/10'
      }`} />

      <div className="max-w-5xl mx-auto w-full p-6 md:p-8 lg:p-12 relative z-10 flex flex-col h-full">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8 md:mb-12">
          <div className={`w-14 h-14 md:w-16 md:h-16 rounded-[1.2rem] md:rounded-[1.5rem] flex items-center justify-center shadow-2xl shrink-0 ${header.color}`}>
            {header.icon}
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white leading-tight">{header.title}</h1>
            <p className="text-xs md:text-sm text-slate-400 font-medium mt-1">{header.desc}</p>
          </div>
        </div>

        {/* --- FLASHCARDS UI --- */}
        {activeView === 'tools_quiz' && (
          <div className="flex-1 flex flex-col">
            
            {/* Deck Info Bar */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-white/[0.03] border border-white/10 rounded-2xl p-4 mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg"><Layers size={18} /></div>
                <div>
                  <h3 className="font-bold text-white text-sm">{activeDeck.name}</h3>
                  <p className="text-xs text-slate-400">Generated from "{activeDeck.sourceNotebook || 'Notes'}" • {flashcards.length} cards</p>
                </div>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <button className="flex-1 sm:flex-none px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-sm font-bold rounded-xl transition-colors border border-white/10">Edit Cards</button>
                <button 
                  onClick={generateFlashcard}
                  disabled={isGenerating}
                  className="flex-1 sm:flex-none px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-bold rounded-xl transition-colors shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Sparkles size={16} className={isGenerating ? "animate-spin" : ""} /> {isGenerating ? 'Generating...' : 'Generate New'}
                </button>
              </div>
            </div>            {/* 3D Flashcard Container */}
            <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
              {deckCompleted ? (
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-full max-w-2xl bg-white/[0.04] border border-white/10 rounded-[2.5rem] shadow-2xl p-8 md:p-12 text-center relative overflow-hidden"
                >
                  <div className="absolute -top-32 -right-32 w-64 h-64 bg-emerald-500/10 blur-[80px] pointer-events-none rounded-full" />
                  
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-500/10">
                    <BrainCircuit size={36} />
                  </div>
                  
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Deck Completed! 🎉</h2>
                  <p className="text-slate-400 text-xs md:text-sm mb-8 font-medium">Excellent work. Spaced repetition routine complete for today.</p>
                  
                  <div className="grid grid-cols-3 gap-3 md:gap-4 mb-8 max-w-md mx-auto">
                    <div className="bg-white/5 border border-white/5 p-3 md:p-4 rounded-2xl flex flex-col items-center">
                      <span className="text-[10px] md:text-xs font-bold text-slate-500 uppercase">Easy</span>
                      <span className="text-lg md:text-xl font-bold text-emerald-400 mt-1">{sessionStats.easy}</span>
                    </div>
                    <div className="bg-white/5 border border-white/5 p-3 md:p-4 rounded-2xl flex flex-col items-center">
                      <span className="text-[10px] md:text-xs font-bold text-slate-500 uppercase">Good</span>
                      <span className="text-lg md:text-xl font-bold text-yellow-400 mt-1">{sessionStats.good}</span>
                    </div>
                    <div className="bg-white/5 border border-white/5 p-3 md:p-4 rounded-2xl flex flex-col items-center">
                      <span className="text-[10px] md:text-xs font-bold text-slate-500 uppercase">Hard</span>
                      <span className="text-lg md:text-xl font-bold text-red-400 mt-1">{sessionStats.hard}</span>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-2 rounded-2xl text-xs font-bold mb-8">
                    🌟 +20 Study XP Earned!
                  </div>

                  <div className="flex gap-4 max-w-xs mx-auto">
                    <button 
                      onClick={restartDeck}
                      className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/20"
                    >
                      Review Again
                    </button>
                  </div>
                </motion.div>
              ) : (
                <>
                  <div className="w-full max-w-2xl h-80 relative perspective-[2000px]" onClick={() => setIsFlipped(!isFlipped)}>
                    <motion.div
                      className="w-full h-full relative preserve-3d cursor-pointer"
                      animate={{ rotateX: isFlipped ? 180 : 0 }}
                      transition={{ duration: 0.6, type: "spring", stiffness: 200, damping: 20 }}
                    >
                      
                      {/* Front of Card (Question) */}
                      <div className="absolute inset-0 backface-hidden bg-white/[0.05] border border-white/10 rounded-[2.5rem] shadow-2xl flex flex-col items-center justify-center p-6 md:p-12 text-center group hover:bg-white/[0.08] transition-colors">
                        <span className="absolute top-6 left-8 text-emerald-400 font-bold tracking-widest text-xs uppercase">Question {currentCard + 1}</span>
                        <h2 className="text-xl md:text-3xl font-bold text-white leading-relaxed px-4">
                          {flashcards[currentCard].q}
                        </h2>
                        <span className="absolute bottom-6 text-slate-500 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">Click to flip</span>
                      </div>

                      {/* Back of Card (Answer) */}
                      <div className="absolute inset-0 backface-hidden rotate-x-180 bg-gradient-to-br from-emerald-900/40 to-teal-900/40 border border-emerald-500/30 rounded-[2.5rem] shadow-2xl flex flex-col items-center justify-center p-6 md:p-12 text-center">
                        <span className="absolute top-6 left-8 text-emerald-400 font-bold tracking-widest text-xs uppercase">Answer</span>
                        <p className="text-lg md:text-2xl font-medium text-emerald-50 leading-relaxed px-4">
                          {flashcards[currentCard].a}
                        </p>
                        
                        {/* Recall Quality Buttons */}
                        <div className="absolute bottom-6 flex gap-3" onClick={(e) => e.stopPropagation()}>
                          <button className="px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 rounded-xl text-sm font-bold transition-colors" onClick={() => handleCardReview('hard')}>Hard</button>
                          <button className="px-4 py-2 bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/30 rounded-xl text-sm font-bold transition-colors" onClick={() => handleCardReview('good')}>Good</button>
                          <button className="px-4 py-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 rounded-xl text-sm font-bold transition-colors" onClick={() => handleCardReview('easy')}>Easy</button>
                        </div>
                      </div>

                    </motion.div>
                  </div>

                  {/* Progress */}
                  <div className="mt-8 flex items-center gap-4">
                    <div className="flex gap-1.5">
                      {flashcards.map((_, i) => (
                        <div key={i} className={`h-1.5 rounded-full transition-all ${i === currentCard ? 'w-8 bg-emerald-400' : i < currentCard ? 'w-4 bg-emerald-500/30' : 'w-4 bg-white/10'}`} />
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

          </div>
        )}

        {/* --- AUDIO OVERVIEWS UI --- */}
        {activeView === 'tools_audio' && (
          <div className="flex-1 flex flex-col">
            
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
              {/* Generator Panel */}
              <div className="bg-white/[0.03] border border-white/10 rounded-[2rem] p-6 lg:p-8 flex flex-col">
                <h3 className="text-lg md:text-xl font-bold text-white mb-6">Create New Episode</h3>
                
                <div className="space-y-4 mb-8 flex-1">
                  <div 
                    onClick={() => setSelectedSources(s => ({ ...s, bio: !s.bio }))}
                    className={`p-3 md:p-4 border rounded-xl cursor-pointer transition-colors flex items-center gap-3 ${
                      selectedSources.bio ? 'bg-purple-500/10 border-purple-500/30' : 'bg-white/5 border-white/10 hover:border-purple-500/50'
                    }`}
                  >
                    <div className={`w-4 h-4 md:w-5 md:h-5 rounded border flex items-center justify-center shrink-0 ${selectedSources.bio ? 'border-purple-500 bg-purple-500/20' : 'border-slate-500 bg-transparent'}`}>
                      {selectedSources.bio && <div className="w-2.5 h-2.5 bg-purple-400 rounded-sm" />}
                    </div>
                    <BookOpen size={16} className={`shrink-0 ${selectedSources.bio ? 'text-purple-400' : 'text-slate-400'}`} />
                    <span className={`text-xs md:text-sm font-medium ${selectedSources.bio ? 'text-slate-200' : 'text-slate-400'}`}>Biology 101: Cell Structure</span>
                  </div>
                  <div 
                    onClick={() => setSelectedSources(s => ({ ...s, history: !s.history }))}
                    className={`p-3 md:p-4 border rounded-xl cursor-pointer transition-colors flex items-center gap-3 ${
                      selectedSources.history ? 'bg-purple-500/10 border-purple-500/30' : 'bg-white/5 border-white/10 hover:border-purple-500/50'
                    }`}
                  >
                    <div className={`w-4 h-4 md:w-5 md:h-5 rounded border flex items-center justify-center shrink-0 ${selectedSources.history ? 'border-purple-500 bg-purple-500/20' : 'border-slate-500 bg-transparent'}`}>
                      {selectedSources.history && <div className="w-2.5 h-2.5 bg-purple-400 rounded-sm" />}
                    </div>
                    <BookOpen size={16} className={`shrink-0 ${selectedSources.history ? 'text-purple-400' : 'text-slate-400'}`} />
                    <span className={`text-xs md:text-sm font-medium ${selectedSources.history ? 'text-slate-200' : 'text-slate-400'}`}>World History: Renaissance</span>
                  </div>
                  
                  <button className="w-full p-3 md:p-4 border border-dashed border-white/20 rounded-xl text-slate-500 hover:text-white hover:border-white/40 transition-colors flex items-center justify-center gap-2 text-xs md:text-sm font-medium">
                    <Plus size={16} /> Add more sources
                  </button>
                </div>

                <button 
                  onClick={generateDeepDive}
                  disabled={isGeneratingAudio || (!selectedSources.bio && !selectedSources.history)}
                  className="w-full py-4 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl shadow-lg shadow-purple-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Sparkles size={18} className={isGeneratingAudio ? "animate-spin" : ""} />
                  {isGeneratingAudio ? 'Generating Deep Dive...' : 'Generate Deep Dive'}
                </button>
              </div>

              {/* Player Panel */}
              <div className="bg-gradient-to-br from-purple-900/40 to-indigo-900/40 border border-purple-500/30 rounded-[2rem] p-6 lg:p-8 relative overflow-hidden flex flex-col justify-end min-h-[400px]">
                {/* Abstract Visualizer */}
                <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${isPlaying ? 'opacity-60' : 'opacity-20'}`}>
                  <div className="flex items-center gap-1.5 h-32">
                    {[...Array(12)].map((_, i) => (
                      <motion.div 
                        key={i}
                        className="w-3 bg-purple-400 rounded-full"
                        animate={isPlaying ? { height: ['20%', '80%', '20%'] } : { height: '20%' }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1, ease: "easeInOut" }}
                      />
                    ))}
                  </div>
                </div>

                <div className="relative z-10 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <h4 className="font-bold text-white text-lg mb-1">{audioTitle}</h4>
                  <p className="text-sm text-purple-300 mb-6">AI Deep Dive • {audioDuration}</p>

                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="w-14 h-14 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform shrink-0 shadow-lg"
                    >
                      {isPlaying 
                        ? <Pause size={24} className="fill-current" />
                        : <Play size={24} className="fill-current translate-x-0.5" />
                      }
                    </button>
                    <div className="flex-1 flex flex-col gap-2">
                      <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden cursor-pointer" onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const pct = (e.clientX - rect.left) / rect.width;
                        setAudioProgress(Math.round(pct * audioDurationSecs));
                      }}>
                        <div className="h-full bg-purple-500 rounded-full relative transition-all" style={{ width: `${(audioProgress / audioDurationSecs) * 100}%` }}>
                           <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow" />
                        </div>
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                        <span>{String(Math.floor(audioProgress / 60)).padStart(2, '0')}:{String(audioProgress % 60).padStart(2, '0')}</span>
                        <span>{audioDuration}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* --- MIND MAPS UI --- */}
        {activeView === 'tools_mindmap' && (
          <div className="flex-1 flex flex-col relative">
            
            {/* Control Panel */}
            <div className="absolute top-0 left-0 w-80 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 z-20 shadow-2xl">
              <h3 className="text-sm font-bold text-white mb-4">Map Generator</h3>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Source Material</label>
                  <button className="w-full p-3 bg-white/5 border border-white/10 hover:border-white/20 rounded-xl text-left flex items-center justify-between transition-colors">
                    <div className="flex items-center gap-2 text-sm text-slate-200">
                      <BookOpen size={16} className="text-orange-400" />
                      Biology 101 Notes
                    </div>
                    <span className="text-[10px] text-slate-500">Change</span>
                  </button>
                </div>
                
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Depth Level</label>
                  <div className="flex gap-2">
                    <button className="flex-1 py-1.5 bg-white/5 rounded-lg text-xs font-medium text-slate-400 hover:bg-white/10 transition-colors">Basic</button>
                    <button className="flex-1 py-1.5 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-lg text-xs font-bold shadow-inner">Detailed</button>
                    <button className="flex-1 py-1.5 bg-white/5 rounded-lg text-xs font-medium text-slate-400 hover:bg-white/10 transition-colors">Expert</button>
                  </div>
                </div>
              </div>

              <button 
                onClick={generateMindMap}
                disabled={isGeneratingMap}
                className="w-full py-3 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Network size={16} className={isGeneratingMap ? "animate-pulse" : ""} /> 
                {isGeneratingMap ? 'Mapping Concepts...' : 'Generate Mind Map'}
              </button>
            </div>

            {/* Pure Framer Motion Interactive Mind Map Canvas */}
            <div className="absolute inset-0 rounded-3xl overflow-hidden bg-[#050505]/50 select-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.03) 1px, transparent 0)', backgroundSize: '30px 30px' }}>
              
              {/* Dynamic SVG Connections */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" style={{ filter: 'drop-shadow(0 0 8px rgba(249, 115, 22, 0.3))' }}>
                {nodes.map(node => {
                  if (node.id === '1') return null;
                  const core = nodes.find(n => n.id === '1');
                  if (!core) return null;
                  return (
                    <motion.path
                      key={`edge-${node.id}`}
                      d={`M ${core.x + 60} ${core.y + 25} C ${(core.x + node.x) / 2 + 60} ${core.y + 25}, ${(core.x + node.x) / 2 + 60} ${node.y + 25}, ${node.x + 60} ${node.y + 25}`}
                      fill="none"
                      stroke={node.id === '2' ? 'rgba(249, 115, 22, 0.8)' : 'rgba(249, 115, 22, 0.4)'}
                      strokeWidth="2"
                      strokeDasharray={node.id === '2' ? '4 4' : undefined}
                      animate={{ pathLength: [0, 1] }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    />
                  );
                })}
              </svg>

              {/* Draggable Nodes */}
              {nodes.map(node => {
                const isCore = node.id === '1';
                return (
                  <motion.div
                    key={node.id}
                    drag
                    dragMomentum={false}
                    onDrag={(event, info) => {
                      setNodes(nds => nds.map(n => n.id === node.id ? { ...n, x: n.x + info.delta.x, y: n.y + info.delta.y } : n));
                    }}
                    style={{ left: node.x, top: node.y }}
                    className={`absolute z-10 cursor-grab active:cursor-grabbing p-3 rounded-2xl shadow-xl transition-shadow select-none ${
                      isCore 
                        ? 'bg-gradient-to-br from-orange-500 to-rose-600 border border-white/20 text-white font-bold w-[120px] text-center'
                        : 'bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 text-white w-[130px]'
                    }`}
                  >
                    {!isCore && (
                      <div className="flex items-center gap-1.5 mb-1 select-none">
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          node.type === 'Organelle' ? 'bg-emerald-400' : node.type === 'Structure' ? 'bg-blue-400' : 'bg-fuchsia-400'
                        }`} />
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">{node.type}</span>
                      </div>
                    )}
                    <span className="text-xs font-semibold select-none">{node.label}</span>
                  </motion.div>
                );
              })}

              {/* Generating overlay node */}
              <AnimatePresence>
                {isGeneratingMap && (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    className="absolute top-[350px] left-[580px] z-10 w-[130px] bg-orange-500/20 backdrop-blur-md border border-orange-500/50 rounded-2xl p-3 shadow-xl"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
                      <span className="text-[9px] font-bold uppercase tracking-wider text-orange-400">Analyzing...</span>
                    </div>
                    <div className="h-3 w-16 bg-white/10 rounded animate-pulse" />
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

          </div>
        )}

      </div>
    </motion.div>
  );
}
