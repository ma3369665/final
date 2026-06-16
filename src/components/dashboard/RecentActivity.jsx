import React from 'react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';
import { useGamificationStore } from '../../store/useGamificationStore';
import { Activity, CheckCircle2, Clock, Zap, BookOpen } from 'lucide-react';

export default function RecentActivity() {
  const { tasks, focusMode } = useStudyStore();
  const { assignments, spaces } = useGrowthHubStore();
  const { level } = useGamificationStore();
  
  const allActivity = [];

  tasks.filter(t => t.completed).forEach(t => {
    allActivity.push({
      id: `task-${t.id}`,
      title: `Completed task: ${t.title}`,
      time: 'Recently',
      timestamp: 0,
      icon: CheckCircle2,
      color: 'emerald'
    });
  });

  assignments.filter(a => {
    const space = spaces.find(s => s.id === a.spaceId);
    return space && space.role !== 'advisor' && (a.status === 'completed' || a.status === 'graded');
  }).forEach(a => {
    allActivity.push({
      id: `assign-${a.id}`,
      title: `Submitted: ${a.title}`,
      time: 'Recently',
      timestamp: 0,
      icon: BookOpen,
      color: 'purple'
    });
  });

  focusMode.history.filter(h => h.type === 'work').forEach((h, i) => {
    const d = new Date(h.date);
    allActivity.push({
      id: `focus-${i}`,
      title: `Completed ${Math.floor(h.duration / 60)}m Focus Session`,
      time: d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      timestamp: d.getTime(),
      icon: Clock,
      color: 'cyan'
    });
  });

  allActivity.push({
    id: `level-up`,
    title: `Reached Level ${level}`,
    time: 'Lifetime',
    timestamp: -1,
    icon: Zap,
    color: 'yellow'
  });

  allActivity.sort((a, b) => b.timestamp - a.timestamp);
  const activities = allActivity.slice(0, 5);

  return (
    <div className="w-full h-full bg-slate-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-6 flex flex-col relative overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
          <Activity size={16} className="text-purple-400" /> Recent Activity
        </h3>
        <span className="text-[10px] uppercase tracking-widest font-bold text-white/40">Live Feed</span>
      </div>

      <div className="flex-1 overflow-y-auto thin-scroll pr-2 space-y-4 relative">
        <div className="absolute left-3 top-2 bottom-2 w-px bg-white/5" />
        
        {activities.map((act, i) => {
          const Icon = act.icon;
          const iconColors = {
            emerald: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
            cyan: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
            yellow: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
            purple: 'text-purple-400 bg-purple-400/10 border-purple-400/20'
          };
          
          return (
            <div key={act.id} className="flex gap-4 relative z-10">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${iconColors[act.color]}`}>
                <Icon size={10} />
              </div>
              <div className="flex-1 pb-2">
                <p className="text-sm font-medium text-white/90 leading-tight">{act.title}</p>
                <p className="text-[10px] text-white/40 mt-1 font-bold tracking-wider uppercase">{act.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
