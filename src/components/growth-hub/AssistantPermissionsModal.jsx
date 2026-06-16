import React from 'react';
import { motion } from 'framer-motion';
import { X, Shield, Check, Settings2, Users, FileText, Calendar, MessageSquare } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';

export default function AssistantPermissionsModal({ assistant, space, onClose }) {
  const { environment } = useStudyStore();
  const { updateMemberPermissions } = useGrowthHubStore();
  const isDark = environment.isDarkMode;

  if (!assistant || !assistant.permissions) return null;

  const handleToggle = (key) => {
    updateMemberPermissions(assistant.id, { [key]: !assistant.permissions[key] });
  };

  const permissionsList = [
    { key: 'canGrade', label: 'Grade Assignments', desc: 'Allow this assistant to review submissions and award XP.', icon: Check },
    { key: 'canManageMembers', label: 'Manage Members', desc: 'Allow this assistant to add or remove students.', icon: Users },
    { key: 'canManageResources', label: 'Manage Resources', desc: 'Allow this assistant to upload or delete shared files.', icon: FileText },
    { key: 'canManageCalendar', label: 'Manage Calendar', desc: 'Allow this assistant to add or remove upcoming events.', icon: Calendar },
    { key: 'canAnnounce', label: 'Post Announcements', desc: 'Allow this assistant to broadcast messages to the space.', icon: MessageSquare }
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className={`w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl border ${
          isDark ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className={`p-6 border-b flex items-start justify-between relative ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
          <div className="flex gap-4 items-center">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 ${isDark ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 'bg-blue-50 text-blue-600 border-blue-200'}`}>
              <Shield size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Manage Permissions</h2>
              <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Configure access for <span className="font-bold text-blue-500">{assistant.name}</span>
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-black/10 hover:bg-black/20 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Settings2 size={16} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
            <h3 className="font-bold text-sm uppercase tracking-wider opacity-70">Access Control</h3>
          </div>
          
          <div className={`rounded-xl border overflow-hidden ${isDark ? 'bg-black/20 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
            {permissionsList.map((perm, index) => {
              const isEnabled = assistant.permissions[perm.key];
              const Icon = perm.icon;
              return (
                <div key={perm.key} className={`p-4 flex items-center justify-between ${index !== permissionsList.length - 1 ? 'border-b ' + (isDark ? 'border-white/5' : 'border-slate-200') : ''}`}>
                  <div className="flex gap-3 items-center">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isDark ? 'bg-white/5' : 'bg-white shadow-sm'}`}>
                      <Icon size={16} className={isEnabled ? 'text-blue-500' : 'opacity-50'} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{perm.label}</h4>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{perm.desc}</p>
                    </div>
                  </div>
                  
                  {/* Toggle Switch */}
                  <button 
                    onClick={() => handleToggle(perm.key)}
                    className={`w-12 h-6 rounded-full transition-colors relative shadow-inner ${
                      isEnabled 
                        ? 'bg-blue-500' 
                        : (isDark ? 'bg-slate-700' : 'bg-slate-300')
                    }`}
                  >
                    <motion.div 
                      className="absolute top-1 w-4 h-4 rounded-full bg-white shadow"
                      animate={{ left: isEnabled ? '26px' : '4px' }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
