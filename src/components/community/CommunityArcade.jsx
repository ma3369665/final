import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Trophy, Flame, Target, ChevronRight, Play, X, Loader2, Sparkles } from 'lucide-react';
import useCommunityStore from '../../store/useCommunityStore';

const MEMORY_ITEMS = ['🚀', '🔥', '💻', '☕', '🌟', '🧠', '⚡', '💯'];

function MemoryMatchGame({ onWin }) {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [hasWon, setHasWon] = useState(false);

  useEffect(() => {
    // Initialize game
    const shuffled = [...MEMORY_ITEMS, ...MEMORY_ITEMS]
      .sort(() => Math.random() - 0.5)
      .map((item, id) => ({ id, item }));
    setCards(shuffled);
  }, []);

  // Check win condition via useEffect to avoid stale state
  useEffect(() => {
    if (cards.length > 0 && matched.length === cards.length && !hasWon) {
      setHasWon(true);
      setTimeout(onWin, 500);
    }
  }, [matched, cards.length, hasWon, onWin]);

  const handleCardClick = (index) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(index)) return;
    
    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      if (cards[first].item === cards[second].item) {
        setMatched(m => [...m, first, second]);
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full p-8 z-10 relative">
      <div className="flex items-center justify-between w-full max-w-lg mb-6 text-white">
        <h3 className="font-bold text-xl">Memory Match</h3>
        <div className="font-medium text-slate-400">Moves: {moves}</div>
      </div>
      <div className="grid grid-cols-4 gap-3 max-w-lg w-full">
        {cards.map((card, index) => {
          const isFlipped = flipped.includes(index) || matched.includes(index);
          return (
            <button
              key={card.id}
              onClick={() => handleCardClick(index)}
              className={`aspect-square text-3xl flex items-center justify-center rounded-xl transition-all duration-300 transform-gpu ${
                isFlipped 
                  ? 'bg-slate-800 border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                  : 'bg-slate-900 border border-white/10 hover:border-white/30 cursor-pointer'
              }`}
              style={{ transformStyle: 'preserve-3d', transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
            >
              <div style={{ transform: isFlipped ? 'rotateY(180deg)' : 'none' }}>
                {isFlipped ? card.item : '❓'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const INVADER_TYPES = ['📱', '📺', '🎮', '🔔', '💬'];

function FocusInvadersGame({ onWin }) {
  const [invaders, setInvaders] = useState([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  
  // Game Loop - Spawner only
  useEffect(() => {
    if (gameOver) return;

    const spawnInterval = setInterval(() => {
      setInvaders(prev => [
        ...prev, 
        { 
          id: Date.now() + Math.random(), 
          x: Math.random() * 80 + 10, // 10% to 90% width
          type: INVADER_TYPES[Math.floor(Math.random() * INVADER_TYPES.length)],
          duration: Math.random() * 2 + 2.5 // 2.5s to 4.5s to fall
        }
      ]);
    }, 1000);

    return () => clearInterval(spawnInterval);
  }, [gameOver]);

  // Win condition check
  useEffect(() => {
    if (score >= 20 && !gameOver) {
      setGameOver(true);
      setTimeout(onWin, 500);
    }
  }, [score, gameOver, onWin]);

  const handleHit = (id) => {
    if (gameOver) return;
    setInvaders(prev => prev.filter(i => i.id !== id));
    setScore(s => s + 1);
  };

  const handleMiss = (id) => {
    if (gameOver) return;
    setInvaders(prev => prev.filter(i => i.id !== id));
    setLives(l => {
      const newLives = l - 1;
      if (newLives <= 0) setGameOver(true);
      return newLives;
    });
  };

  return (
    <div className="flex flex-col items-center w-full h-full p-4 z-10 relative overflow-hidden">
      <style>
        {`
          @keyframes invaderFall {
            0% { top: -10%; transform: translate(-50%, -50%) scale(1); }
            100% { top: 110%; transform: translate(-50%, -50%) scale(1); }
          }
        `}
      </style>
      
      <div className="flex items-center justify-between w-full max-w-2xl mb-4 text-white bg-slate-900/80 p-4 rounded-xl border border-white/10 z-20 shadow-xl">
        <h3 className="font-bold text-xl flex items-center gap-2"><Target size={20} className="text-pink-500" /> Focus Invaders</h3>
        <div className="flex gap-6">
          <div className="font-medium text-slate-400">Destroyed: <span className="text-emerald-400 font-bold">{score}/20</span></div>
          <div className="font-medium text-slate-400">Lives: <span className="text-pink-500 font-bold">{'❤️'.repeat(Math.max(0, lives))}</span></div>
        </div>
      </div>

      <div className="relative flex-1 w-full max-w-2xl bg-slate-900/80 border border-white/10 rounded-2xl overflow-hidden cursor-crosshair shadow-inner">
        {gameOver && lives <= 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-30 backdrop-blur-sm">
            <h2 className="text-3xl font-black text-pink-500 mb-4">Focus Broken!</h2>
            <button 
              onClick={() => { setScore(0); setLives(3); setGameOver(false); setInvaders([]); }}
              className="px-6 py-2 bg-pink-500 hover:bg-pink-400 text-white font-bold rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : null}

        {invaders.map(invader => (
          <button
            key={invader.id}
            onMouseDown={() => handleHit(invader.id)}
            onAnimationEnd={() => handleMiss(invader.id)}
            className="absolute text-5xl hover:scale-125 hover:drop-shadow-[0_0_15px_rgba(236,72,153,0.8)] transition-transform select-none"
            style={{ 
              left: `${invader.x}%`, 
              animation: `invaderFall ${invader.duration}s linear forwards`
            }}
          >
            {invader.type}
          </button>
        ))}
        
        {/* Bottom target line */}
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-pink-500/80 to-transparent shadow-[0_-5px_20px_rgba(236,72,153,0.5)] z-20" />
      </div>
    </div>
  );
}

function TypingRacerGame({ onWin }) {
  const paragraph = "The Pomodoro Technique is a time management method developed by Francesco Cirillo in the late 1980s. It uses a timer to break work into intervals, typically 25 minutes in length, separated by short breaks. Each interval is known as a pomodoro, from the Italian word for tomato.";
  
  const [input, setInput] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [wpm, setWpm] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (input.length === 1 && !startTime) {
      setStartTime(Date.now());
    }

    if (input === paragraph && !completed) {
      setCompleted(true);
      const timeTakenMinutes = (Date.now() - startTime) / 60000;
      const words = paragraph.split(' ').length;
      const calculatedWpm = Math.round(words / timeTakenMinutes);
      setWpm(calculatedWpm);
      setTimeout(onWin, 2000);
    }
  }, [input, startTime, completed, paragraph, onWin]);

  const getCharClass = (char, index) => {
    if (index >= input.length) return 'text-slate-500';
    if (input[index] === char) return 'text-emerald-400 font-bold';
    return 'text-red-500 font-bold bg-red-500/20';
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full p-8 z-10 relative">
      <div className="flex items-center justify-between w-full max-w-3xl mb-8 text-white bg-slate-900/80 p-4 rounded-xl border border-white/10 z-20 shadow-xl">
        <h3 className="font-bold text-xl flex items-center gap-2">⌨️ Typing Racer</h3>
        <div className="flex gap-6">
          <div className="font-medium text-slate-400">Progress: <span className="text-emerald-400 font-bold">{Math.min(100, Math.round((input.length / paragraph.length) * 100))}%</span></div>
          {completed && <div className="font-medium text-slate-400">WPM: <span className="text-cyan-400 font-bold">{wpm}</span></div>}
        </div>
      </div>

      <div className="w-full max-w-3xl bg-slate-900/80 border border-white/10 rounded-2xl p-8 relative shadow-2xl backdrop-blur-sm">
        {completed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-30 rounded-2xl backdrop-blur-md">
            <h2 className="text-4xl font-black text-cyan-400 mb-2">Text Completed!</h2>
            <p className="text-xl text-white font-bold mb-6">Your Speed: <span className="text-emerald-400">{wpm} WPM</span></p>
          </div>
        )}
        
        <div className="text-2xl leading-relaxed mb-8 tracking-wide font-medium select-none pointer-events-none">
          {paragraph.split('').map((char, i) => (
            <span key={i} className={getCharClass(char, i)}>
              {char}
            </span>
          ))}
        </div>

        <textarea
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={completed}
          className="w-full bg-black/50 border border-white/20 rounded-xl p-4 text-white text-lg focus:outline-none focus:border-cyan-500/50 transition-colors shadow-inner resize-none h-32"
          placeholder="Start typing the text above..."
        />
      </div>
    </div>
  );
}

function GameLauncherOverlay({ isOpen, game, onClose }) {
  const { recordGamePlay, addToast } = useCommunityStore();
  const [loading, setLoading] = useState(true);
  const [gameState, setGameState] = useState('playing'); // playing, won

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      setGameState('playing');
      const timer = setTimeout(() => setLoading(false), 1500);
      return () => clearTimeout(timer);
    }
  }, [isOpen, game]);

  const handleWin = () => {
    setGameState('won');
    recordGamePlay(50); // Award 50 coins and some XP
  };

  if (!isOpen || !game) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-4xl h-[80vh] bg-slate-950 border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden z-10">
        <div className="flex items-center justify-between p-4 border-b border-white/5 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <Gamepad2 className="text-emerald-400" size={20} />
            <h2 className="text-lg font-bold text-white">{game.title}</h2>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden bg-black">
          {loading ? (
            <div className="flex flex-col items-center gap-4 z-10">
              <Loader2 size={48} className="text-emerald-500 animate-spin" />
              <p className="text-slate-400 font-bold animate-pulse">Initializing engine...</p>
            </div>
          ) : (
            <div className="w-full h-full relative flex flex-col items-center justify-center">
               {/* Blurred background image of the game to simulate an active game window */}
               <div className="absolute inset-0" style={{ backgroundImage: `url(${game.image})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.15, filter: 'blur(16px)' }} />
               
               {gameState === 'won' ? (
                 <div className="z-10 flex flex-col items-center text-center p-8 bg-black/50 backdrop-blur-xl border border-emerald-500/30 rounded-3xl">
                   <Sparkles size={64} className="text-yellow-400 mb-6 animate-pulse" />
                   <h2 className="text-4xl font-black text-white mb-2">Level Cleared!</h2>
                   <p className="text-emerald-400 font-bold text-lg mb-8">+50 Coins & +10 XP added to your account</p>
                   <button 
                     onClick={onClose}
                     className="px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl transition-colors"
                   >
                     Return to Arcade
                   </button>
                 </div>
               ) : (
                 game.id === 1 ? (
                   <MemoryMatchGame onWin={handleWin} />
                 ) : game.id === 2 ? (
                   <FocusInvadersGame onWin={handleWin} />
                 ) : game.id === 3 ? (
                   <TypingRacerGame onWin={handleWin} />
                 ) : (
                   <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                      <Play size={64} className="text-white/20 mb-4" />
                      <h3 className="text-2xl font-bold text-white mb-2">{game.title} Placeholder</h3>
                      <p className="text-slate-400 max-w-md text-center">In a full production environment, this would render a canvas context for the HTML5 minigame.</p>
                      <button 
                        onClick={handleWin}
                        className="mt-8 px-6 py-2 border border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                      >
                        Simulate Win
                      </button>
                   </div>
                 )
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CommunityArcade() {
  const { challenges: storeChallenges, leaderboard: storeLeaderboard } = useCommunityStore();
  const [activeTab, setActiveTab] = useState('games'); // games, challenges, leaderboard
  const [activeGame, setActiveGame] = useState(null);

  const games = [
    { id: 1, title: 'Memory Match', desc: 'Train your brain with this classic card matching game.', image: 'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?auto=format&fit=crop&w=400&q=80', players: 145 },
    { id: 2, title: 'Focus Invaders', desc: 'Destroy distractions before they reach the bottom of the screen.', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=400&q=80', players: 89 },
    { id: 3, title: 'Typing Racer', desc: 'Race against others to type study notes the fastest.', image: 'https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&w=400&q=80', players: 302 }
  ];

  const challenges = storeChallenges.length > 0 ? storeChallenges.map(c => ({
    id: c.id,
    title: c.title,
    desc: c.description,
    progress: c.progress,
    total: c.total,
    xp: c.xp,
    coins: c.coins
  })) : [
    { id: 1, title: 'Daily Deep Work', desc: 'Complete 2 hours of focused study time today.', progress: 45, total: 120, xp: 150, coins: 50 },
    { id: 2, title: 'Social Butterfly', desc: 'Join 3 different co-working spaces this week.', progress: 1, total: 3, xp: 200, coins: 100 },
    { id: 3, title: 'Weekend Warrior', desc: 'Log 5 hours of study time between Saturday and Sunday.', progress: 0, total: 5, xp: 500, coins: 250 }
  ];

  const leaderboard = storeLeaderboard.length > 0 ? storeLeaderboard.map((u, idx) => ({
    rank: u.rank || idx + 1,
    name: u.isMe ? 'You' : u.name,
    xp: u.xp,
    streak: u.streak || 0
  })) : [
    { rank: 1, name: 'Alex Chen', xp: 15420, streak: 45 },
    { rank: 2, name: 'Maria Garcia', xp: 14200, streak: 32 },
    { rank: 3, name: 'David Kim', xp: 13850, streak: 28 },
    { rank: 4, name: 'Sarah Wilson', xp: 12100, streak: 15 },
    { rank: 5, name: 'You', xp: 11050, streak: 12 },
  ];

  return (
    <div className="h-full flex flex-col min-w-0">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-[#0a0c10]/80 backdrop-blur-xl border-b border-white/5 px-6 py-6 flex items-center justify-between shadow-sm">
        <div>
          <h1 className="text-xl font-bold font-heading tracking-tight text-white mb-1">The Arcade</h1>
          <p className="text-sm text-slate-400 font-medium">Take a break, complete challenges, and climb the ranks.</p>
        </div>
        <div className="flex bg-[#0a0c10]/80 backdrop-blur-md border border-white/10 rounded-xl p-1 shadow-inner">
          <button 
            onClick={() => setActiveTab('games')}
            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
              activeTab === 'games' ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Gamepad2 size={16} />
            Games
          </button>
          <button 
            onClick={() => setActiveTab('challenges')}
            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
              activeTab === 'challenges' ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Target size={16} />
            Challenges
          </button>
          <button 
            onClick={() => setActiveTab('leaderboard')}
            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
              activeTab === 'leaderboard' ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Trophy size={16} />
            Leaderboard
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide scroll-smooth px-4 lg:px-8 py-6">
        {activeTab === 'games' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-20">
            {games.map(game => (
              <motion.div 
                key={game.id} 
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="bg-[#0a0c10]/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden group cursor-pointer shadow-lg hover:shadow-2xl hover:shadow-emerald-500/10 transition-all relative"
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-br from-emerald-500/10 to-cyan-500/5 transition-opacity pointer-events-none" />
                <div className="h-48 w-full relative overflow-hidden">
                  <img src={game.image} alt={game.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c10] via-[#0a0c10]/40 to-transparent" />
                  <div className="absolute bottom-4 left-4 flex items-center gap-2">
                    <span className="px-3 py-1 bg-black/60 backdrop-blur-md rounded-lg text-[10px] font-bold text-white uppercase tracking-wider border border-white/10 shadow-sm">
                      {game.players} Playing
                    </span>
                  </div>
                </div>
                <div className="p-6 relative z-10">
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors tracking-tight">{game.title}</h3>
                  <p className="text-sm text-slate-400 mb-6 font-medium">{game.desc}</p>
                  <button 
                    onClick={() => setActiveGame(game)}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_20px_rgba(16,185,129,0.5)]"
                  >
                    <Play size={16} className="fill-current" />
                    Play Now
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {activeTab === 'challenges' && (
          <div className="max-w-3xl mx-auto pb-20">
            <h2 className="text-lg font-bold text-white mb-6">Active Challenges</h2>
            <div className="flex flex-col gap-4">
              {challenges.map(challenge => (
                <div key={challenge.id} className="bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-5 flex items-center gap-6 group hover:bg-white/[0.02] transition-colors">
                  <div className="w-14 h-14 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
                    <Target size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base font-bold text-white mb-1 group-hover:text-cyan-400 transition-colors">{challenge.title}</h3>
                    <p className="text-sm text-slate-400 mb-3">{challenge.desc}</p>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 h-2 bg-black/50 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full" 
                          style={{ width: `${(challenge.progress / challenge.total) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-300">{challenge.progress} / {challenge.total}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg text-xs font-bold">+{challenge.xp} XP</span>
                    <span className="px-3 py-1 bg-yellow-500/10 text-yellow-400 rounded-lg text-xs font-bold">+{challenge.coins} Coins</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div className="max-w-3xl mx-auto pb-20">
            <div className="bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-black/20">
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Global Rankings</h2>
                <div className="text-sm text-emerald-400 font-bold">Season 4 ends in 12 days</div>
              </div>
              <div className="flex flex-col">
                {leaderboard.map((user, idx) => (
                  <div key={user.rank} className={`flex items-center gap-4 px-6 py-4 border-b border-white/5 last:border-0 ${user.name === 'You' ? 'bg-emerald-500/5' : 'hover:bg-white/[0.02]'} transition-colors`}>
                    <div className={`w-8 text-center font-black text-lg ${
                      user.rank === 1 ? 'text-yellow-400' :
                      user.rank === 2 ? 'text-slate-300' :
                      user.rank === 3 ? 'text-amber-600' : 'text-slate-500'
                    }`}>
                      #{user.rank}
                    </div>
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {(user.name || '?')[0]}
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-bold text-[15px] ${user.name === 'You' ? 'text-emerald-400' : 'text-white'}`}>{user.name}</h3>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-1.5 text-orange-400">
                        <Flame size={16} />
                        <span className="font-bold text-sm">{user.streak}</span>
                      </div>
                      <div className="w-24 text-right">
                        <span className="font-black text-white text-sm">{user.xp.toLocaleString()} <span className="text-slate-500 text-xs font-medium">XP</span></span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <GameLauncherOverlay 
        isOpen={!!activeGame} 
        game={activeGame} 
        onClose={() => setActiveGame(null)} 
      />
    </div>
  );
}
