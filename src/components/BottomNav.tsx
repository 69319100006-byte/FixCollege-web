import React from 'react';
import { Home, Wrench, History, User, Shield, CheckCircle } from 'lucide-react';
import { Role } from '../types';

export type TabType = 'home' | 'report' | 'history' | 'profile' | 'admin_dashboard' | 'technician_dashboard';

interface BottomNavProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
  userRole: Role;
  unreadCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onTabChange,
  userRole,
  unreadCount = 0,
}) => {
  if (userRole === 'admin' || userRole === 'staff') {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-sm">
        <div className="max-w-md mx-auto flex items-center justify-around py-2 px-4 text-xs">
          <button
            type="button"
            onClick={() => onTabChange('admin_dashboard')}
            className={`flex flex-col items-center gap-1 transition-colors py-1 px-4 rounded-xl cursor-pointer ${
              currentTab === 'admin_dashboard'
                ? 'text-slate-950 font-bold scale-105'
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
          >
            <Shield className="w-5 h-5 text-amber-600" />
            <span>แดชบอร์ดเจ้าหน้าที่</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('profile')}
            className={`flex flex-col items-center gap-1 transition-colors py-1 px-4 rounded-xl cursor-pointer ${
              currentTab === 'profile'
                ? 'text-slate-950 font-bold scale-105'
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
          >
            <User className="w-5 h-5 text-slate-700" />
            <span>โปรไฟล์ / สลับโหมด</span>
          </button>
        </div>
      </div>
    );
  }

  if (userRole === 'technician') {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-sm">
        <div className="max-w-md mx-auto flex items-center justify-around py-2 px-4 text-xs">
          <button
            type="button"
            onClick={() => onTabChange('technician_dashboard')}
            className={`flex flex-col items-center gap-1 transition-colors py-1 px-4 rounded-xl cursor-pointer ${
              currentTab === 'technician_dashboard'
                ? 'text-slate-950 font-bold scale-105'
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
          >
            <Wrench className="w-5 h-5 text-blue-600" />
            <span>งานที่ได้รับมอบหมาย</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('profile')}
            className={`flex flex-col items-center gap-1 transition-colors py-1 px-4 rounded-xl cursor-pointer ${
              currentTab === 'profile'
                ? 'text-slate-950 font-bold scale-105'
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
          >
            <User className="w-5 h-5 text-slate-700" />
            <span>โปรไฟล์ / สลับโหมด</span>
          </button>
        </div>
      </div>
    );
  }

  // Student Navigation (Default)
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-sm">
      <div className="max-w-md mx-auto flex items-center justify-around py-2 px-2 text-xs">
        {/* 1. หน้าหลัก */}
        <button
          type="button"
          id="nav-home"
          onClick={() => onTabChange('home')}
          className={`flex flex-col items-center gap-1 transition-all py-1 px-3 rounded-xl cursor-pointer ${
            currentTab === 'home'
              ? 'text-slate-950 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-900 font-normal'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>หน้าหลัก</span>
        </button>

        {/* 2. แจ้งปัญหา */}
        <button
          type="button"
          id="nav-report"
          onClick={() => onTabChange('report')}
          className={`flex flex-col items-center gap-1 transition-all py-1 px-3 rounded-xl cursor-pointer ${
            currentTab === 'report'
              ? 'text-slate-950 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-900 font-normal'
          }`}
        >
          <Wrench className="w-5 h-5" />
          <span>แจ้งปัญหา</span>
        </button>

        {/* 3. ประวัติ */}
        <button
          type="button"
          id="nav-history"
          onClick={() => onTabChange('history')}
          className={`flex flex-col items-center gap-1 transition-all py-1 px-3 rounded-xl cursor-pointer ${
            currentTab === 'history'
              ? 'text-slate-950 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-900 font-normal'
          }`}
        >
          <History className="w-5 h-5" />
          <span>ประวัติ</span>
        </button>

        {/* 4. โปรไฟล์ */}
        <button
          type="button"
          id="nav-profile"
          onClick={() => onTabChange('profile')}
          className={`flex flex-col items-center gap-1 transition-all py-1 px-3 rounded-xl cursor-pointer ${
            currentTab === 'profile'
              ? 'text-slate-950 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-900 font-normal'
          }`}
        >
          <User className="w-5 h-5" />
          <span>โปรไฟล์</span>
        </button>
      </div>
    </div>
  );
};
