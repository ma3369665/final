import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Trophy, Target, TrendingUp } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';
import { useGamificationStore } from '../../store/useGamificationStore';
import useCommunityStore from '../../store/useCommunityStore';

export default function WorkspaceAnalytics() {
  const { environment } = useStudyStore();
  const { assignments, spaces } = useGrowthHubStore();
  const { xp, streak } = useGamificationStore();
  const { leaderboard, currentUser } = useCommunityStore();
  
  const isDark = environment.isDarkMode;

  const workspaceAssignments = assignments.filter(a => spaces.find(s => s.id === a.spaceId && s.role !== 'advisor'));
  const completedCount = workspaceAssignments.filter(a => a.status === 'completed' || a.status === 'graded').length;
  const totalCount = workspaceAssignments.length;
  const completionRate = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const myRankObj = leaderboard.find(l => l.isMe || l.id === currentUser?.id);
  const classRankStr = myRankObj ? `#${myRankObj.rank}` : 'Top 5%';

  const stats = [
    { label: 'Completion Rate', value: `${completionRate}%`, icon: Target, color: 'text-blue-500', bg: 'bg-blue-500/20' },
    { label: 'Current Streak', value: `${streak} Days`, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-500/20' },
    { label: 'XP Earned', value: xp.toLocaleString(), icon: Trophy, color: 'text-yellow-500', bg: 'bg-yellow-500/20' },
    { label: 'Class Rank', value: classRankStr, icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-500/20' },
  ];

  return (
    <div className={`w-full rounded-2xl border p-6 ${
      isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200 shadow-sm'
    }`}>
      <h2 className="text-lg font-bold mb-6">Progress Overview</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div 
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`p-4 rounded-xl border flex flex-col gap-3 ${
                isDark ? 'bg-black/20 border-white/5' : 'bg-slate-50 border-slate-100'
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.bg} ${stat.color}`}>
                <Icon size={20} />
              </div>
              <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  {stat.label}
                </p>
                <p className="text-2xl font-black mt-1">{stat.value}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
