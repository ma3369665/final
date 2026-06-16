import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGamificationStore } from '../store/useGamificationStore';
import { useStudyStore } from '../store/useStudyStore';
import useCommunityStore from '../store/useCommunityStore';

// We will import widgets here as we build them
import DashboardHeroCenterpiece from '../components/dashboard/DashboardHeroCenterpiece';
import TodayOverview from '../components/dashboard/TodayOverview';
import QuickStatsGrid from '../components/dashboard/QuickStatsGrid';
import SmartAISummary from '../components/dashboard/SmartAISummary';
import CalendarSnapshot from '../components/dashboard/CalendarSnapshot';
import FocusStatus from '../components/dashboard/FocusStatus';
import GoalsProgress from '../components/dashboard/GoalsProgress';
import RecentActivity from '../components/dashboard/RecentActivity';
import QuickActionsBar from '../components/dashboard/QuickActionsBar';

export default function DashboardPage() {
  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-white p-4 md:p-8 relative overflow-x-hidden custom-scrollbar">
      {/* Background Ambient Glow */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-[1400px] mx-auto w-full relative z-10 flex flex-col gap-6 pb-24">
        
        {/* TOP ROW: Mission Control Centerpiece */}
        <div className="w-full">
          <DashboardHeroCenterpiece />
        </div>

        <div className="w-full h-28">
          <QuickStatsGrid />
        </div>

        {/* MIDDLE ROW: Today Overview, Calendar, AI Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3 flex flex-col gap-6">
            <div className="w-full flex-1 min-h-[280px]">
              <CalendarSnapshot />
            </div>
            <div className="w-full h-[200px]">
              <SmartAISummary />
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="w-full h-full min-h-[500px]">
              <TodayOverview />
            </div>
          </div>
          <div className="lg:col-span-3 flex flex-col gap-6">
            <div className="w-full flex-1 min-h-[500px]">
              <GoalsProgress />
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: Analytics, Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 flex flex-col">
            <div className="w-full h-full min-h-[340px]">
              <FocusStatus />
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-col">
            <div className="w-full h-full min-h-[340px]">
              <RecentActivity />
            </div>
          </div>
        </div>

      </div>

      {/* Floating Quick Actions Bar */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
        <div className="h-16 px-4 bg-slate-900/80 backdrop-blur-2xl border border-white/10 rounded-full flex items-center justify-center shadow-2xl">
          <QuickActionsBar />
        </div>
      </div>
    </div>
  );
}
