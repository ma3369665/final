import React from 'react';
import { motion } from 'framer-motion';
import { useStudyStore } from '../../store/useStudyStore';
import { Maximize2, Minimize2 } from 'lucide-react';
import DatabaseView from './workspace/DatabaseView';

export default function TaskManager() {
  const { focusMode, maximizedView, setMaximizedView } = useStudyStore();
  
  const isMaximized = maximizedView === 'tasks';

  if (focusMode.active) {
    return null;
  }

  return (
    <motion.div 
      layout
      className={`an-card accent-green flex flex-col ${
        isMaximized 
          ? 'fixed inset-0 z-[200] w-full h-full rounded-none m-0' 
          : 'h-[550px]'
      }`}
      style={{ padding: 20 }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <span style={{ fontSize: 13, fontWeight: 800, color: '#fff', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Task Board</span>
        <button 
          onClick={() => setMaximizedView(isMaximized ? null : 'tasks')}
          className="p-1.5 text-gray-400 hover:text-white transition-colors bg-white/5 rounded-md border border-white/10 hover:bg-white/10"
        >
          {isMaximized ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
      </div>

      {/* Embedded Database View (Kanban/Table) */}
      <div className="flex-1 overflow-hidden relative">
        <DatabaseView pageId="2" />
      </div>
    </motion.div>
  );
}
