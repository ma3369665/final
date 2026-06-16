import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStudyStore } from '../../store/useStudyStore';
import { Settings, Coffee, Brain, X } from 'lucide-react';

export default function FocusMode() {
  const { 
    focusMode, 
    startFocusTimer, 
    pauseFocusTimer, 
    setCustomTimes,
    skipBreak,
  } = useStudyStore();

  const [showSettings, setShowSettings] = useState(false);
  const [workInput, setWorkInput] = useState(focusMode.customWorkTime / 60);
  const [breakInput, setBreakInput] = useState(focusMode.customBreakTime / 60);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if typing in an input field or the block editor
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
        return;
      }

      // Play/Pause via Spacebar or MediaPlayPause key
      if (e.code === 'Space' || e.key === 'MediaPlayPause') {
        e.preventDefault();
        if (focusMode.isRunning) {
          pauseFocusTimer();
        } else {
          startFocusTimer();
        }
      }

      // Skip break via Right Arrow or MediaTrackNext key
      if ((e.code === 'ArrowRight' || e.key === 'MediaTrackNext') && focusMode.isBreak) {
        e.preventDefault();
        skipBreak();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusMode.isRunning, focusMode.isBreak, startFocusTimer, pauseFocusTimer, skipBreak]);

  const handleSaveSettings = () => {
    setCustomTimes(workInput, breakInput);
    setShowSettings(false);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      className="flex flex-row h-full items-center justify-center gap-4 px-4 py-2 bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-full w-max shadow-2xl relative overflow-visible"
    >
      
      <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setShowSettings(!showSettings)}>
        {focusMode.isBreak ? <Coffee size={18} className="text-sky-400" /> : <Brain size={18} className="text-emerald-400" />}
        <span className="text-3xl font-black font-mono tracking-tighter text-white drop-shadow-md">
          {formatTime(focusMode.timeLeft)}
        </span>
      </div>
      
      <div className="w-px h-8 bg-white/10 mx-1" />

      <div className="flex flex-col items-start gap-1">
        {!focusMode.isRunning ? (
          <button onClick={startFocusTimer} className="text-emerald-400 hover:text-emerald-300 font-bold text-[11px] uppercase tracking-wider transition-colors">Start</button>
        ) : (
          <button onClick={pauseFocusTimer} className="text-amber-400 hover:text-amber-300 font-bold text-[11px] uppercase tracking-wider transition-colors">Pause</button>
        )}
        {focusMode.isBreak && (
            <button onClick={skipBreak} className="text-sky-400 hover:text-sky-300 font-bold text-[11px] uppercase tracking-wider transition-colors">Skip</button>
        )}
      </div>

      <button onClick={() => setShowSettings(!showSettings)} className="text-gray-400 hover:text-white transition-colors ml-2" title="Timer Settings">
        <Settings size={16} />
      </button>

      {/* Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-4 bg-slate-900 border border-white/10 shadow-2xl rounded-2xl p-6 w-[280px]"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Timer Settings</h3>
              <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-white">
                <X size={16} />
              </button>
            </div>
            
            <div className="flex justify-between gap-4 mb-6">
              <div className="flex flex-col items-center flex-1">
                <label className="text-xs text-gray-400 mb-2">Focus (min)</label>
                <input 
                  type="number" 
                  value={workInput}
                  onChange={(e) => setWorkInput(Number(e.target.value))}
                  className="w-full text-center bg-black/30 border border-white/10 rounded-lg p-2 text-white text-lg font-bold"
                  min="1" max="120"
                />
              </div>
              <div className="flex flex-col items-center flex-1">
                <label className="text-xs text-gray-400 mb-2">Break (min)</label>
                <input 
                  type="number" 
                  value={breakInput}
                  onChange={(e) => setBreakInput(Number(e.target.value))}
                  className="w-full text-center bg-black/30 border border-white/10 rounded-lg p-2 text-white text-lg font-bold"
                  min="1" max="30"
                />
              </div>
            </div>
            
            <button 
              onClick={handleSaveSettings}
              className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-bold transition-colors text-sm"
            >
              Save Changes
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
