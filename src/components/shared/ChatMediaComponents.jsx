import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Send, FileText, Download } from 'lucide-react';

export const MediaViewerModal = ({ resource, isDark, onClose }) => {
  const isVideo = ['mp4', 'webm', 'ogg', 'mov'].includes(resource.type.toLowerCase());
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(resource.type.toLowerCase());
  const isAudio = ['mp3', 'wav', 'ogg'].includes(resource.type.toLowerCase());
  const isPdf = resource.type.toLowerCase() === 'pdf';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full h-full max-w-6xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden shadow-2xl ${isDark ? 'bg-slate-900 border border-white/10' : 'bg-white border border-slate-200'}`}
      >
        <div className={`p-4 border-b flex justify-between items-center ${isDark ? 'bg-slate-900/50 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
          <div>
            <h3 className="font-bold text-lg">{resource.name}</h3>
            <p className="text-xs opacity-50 uppercase">{resource.type} {resource.size ? `• ${resource.size}` : ''}</p>
          </div>
          <button onClick={onClose} className={`p-2 rounded-xl transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-200'}`}>
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 bg-black/5 flex items-center justify-center p-4 relative overflow-hidden">
          {isVideo && resource.url && (
            <video controls autoPlay className="max-w-full max-h-full rounded-lg shadow-xl" src={resource.url} />
          )}
          {isImage && resource.url && (
            <img className="max-w-full max-h-full rounded-lg shadow-xl object-contain" src={resource.url} alt={resource.name} />
          )}
          {isAudio && resource.url && (
            <audio controls autoPlay className="w-full max-w-md shadow-xl" src={resource.url} />
          )}
          {isPdf && resource.url && (
            <iframe className="w-full h-full rounded-lg shadow-xl bg-white" src={resource.url} title={resource.name} />
          )}
          
          {!resource.url && (
            <div className="text-center opacity-50">
              <FileText size={48} className="mx-auto mb-4 opacity-50" />
              <p>This is a mock resource. Upload a real file to preview it.</p>
            </div>
          )}
          
          {!isVideo && !isImage && !isAudio && !isPdf && resource.url && (
            <div className="text-center">
              <FileText size={48} className="mx-auto mb-4 opacity-50" />
              <p className="font-bold mb-2">No preview available for .{resource.type} files</p>
              <a href={resource.url} download={resource.name} className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-lg font-bold hover:bg-emerald-600 transition-colors">
                <Download size={16} /> Download File
              </a>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export const VoicePlayer = ({ isDark, duration = "0:12", audioUrl }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = React.useRef(null);
  const heights = [12, 8, 16, 10, 14, 8, 18, 10, 12, 16, 8, 14];

  React.useEffect(() => {
    if (!audioUrl) return;

    const audio = new Audio(audioUrl);
    audioRef.current = audio;

    const handleTimeUpdate = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, [audioUrl]);

  const togglePlay = (e) => {
    e.stopPropagation();
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(err => console.error("Audio playback failed:", err));
      setIsPlaying(true);
    }
  };

  return (
    <div className={`flex items-center gap-3 p-2 rounded-full border ${isDark ? 'bg-slate-800 border-white/10' : 'bg-slate-50 border-slate-200'} w-fit min-w-[200px]`}>
      <button 
        onClick={togglePlay}
        className={`w-8 h-8 flex items-center justify-center shrink-0 rounded-full text-white transition-transform active:scale-95 ${isPlaying ? 'bg-amber-500' : 'bg-emerald-500'}`}
      >
        {isPlaying ? <span className="w-3 h-3 bg-white rounded-sm" /> : <div className="ml-1 w-0 h-0 border-t-[5px] border-t-transparent border-l-[8px] border-l-white border-b-[5px] border-b-transparent" />}
      </button>
      
      <div className="flex-1 flex items-center gap-1">
        {heights.map((h, i) => {
          const isActive = progress >= (i / heights.length) * 100;
          return (
            <div 
              key={i} 
              className={`w-1 rounded-full transition-all duration-300 ${isActive ? 'bg-emerald-500' : isDark ? 'bg-white/20' : 'bg-slate-300'}`}
              style={{ height: `${h}px` }}
            />
          );
        })}
      </div>
      
      <span className={`text-[10px] font-mono font-bold px-2 shrink-0 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
        {duration}
      </span>
    </div>
  );
};

export const VoiceRecorder = ({ isDark, onSend, onCancel }) => {
  const [seconds, setSeconds] = useState(0);
  const mediaRecorderRef = React.useRef(null);
  const audioChunksRef = React.useRef([]);
  
  React.useEffect(() => {
    let interval;
    const startRecording = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("MediaDevices API not available. You must be on localhost or HTTPS.");
        }
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        mediaRecorderRef.current.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };
        mediaRecorderRef.current.start();
        interval = setInterval(() => setSeconds(s => s + 1), 1000);
      } catch (err) {
        console.error("Microphone access denied or error:", err);
        alert(`Microphone error: ${err.message}. If testing locally, ensure you use 'localhost' and not an IP address.`);
        onCancel();
      }
    };
    
    startRecording();
    
    return () => {
      clearInterval(interval);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [onCancel]);

  const handleSend = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.onstop = () => {
        const mimeType = mediaRecorderRef.current.mimeType || '';
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        const audioUrl = URL.createObjectURL(audioBlob);
        onSend(`Voice message`, formatTime(seconds), audioUrl);
        // Clean up tracks
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorderRef.current.stop();
    } else {
      onCancel();
    }
  };

  const handleCancel = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    onCancel();
  };

  const formatTime = (s) => `0:${s.toString().padStart(2, '0')}`;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`flex items-center gap-3 flex-1 px-4 py-2.5 rounded-xl border ${isDark ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-red-50 border-red-200 text-red-500'}`}
    >
      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
      <span className="font-mono text-sm font-bold flex-1">{formatTime(seconds)}</span>
      
      <button onClick={handleCancel} className="p-1.5 rounded-lg hover:bg-black/10 transition-colors">
        <X size={16} />
      </button>
      <button 
        onClick={handleSend} 
        className="p-1.5 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
      >
        <Send size={16} />
      </button>
    </motion.div>
  );
};
