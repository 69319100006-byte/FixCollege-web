import React from 'react';
import { Ticket, User, NotificationItem } from '../types';
import { Wrench, Bell, ChevronRight, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

interface HomeViewProps {
  currentUser: User;
  tickets: Ticket[];
  notifications: NotificationItem[];
  onNavigateToReport: () => void;
  onNavigateToHistory: () => void;
  onNavigateToTracking: (ticketId: string) => void;
  onOpenNotifications: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  currentUser,
  tickets,
  notifications,
  onNavigateToReport,
  onNavigateToHistory,
  onNavigateToTracking,
  onOpenNotifications,
}) => {
  // Count tickets for this student (or all if testing)
  const studentTickets = tickets.filter(
    (t) => !currentUser.studentId || t.reporterId === currentUser.studentId || t.reporterId === '65000001'
  );

  const pendingCount = studentTickets.filter(
    (t) => t.status === 'ส่งเรื่องแล้ว' || t.status === 'รับเรื่องแล้ว' || t.status === 'รอตรวจสอบ'
  ).length;

  const inProgressCount = studentTickets.filter(
    (t) => t.status === 'กำลังดำเนินการ'
  ).length;

  const completedCount = studentTickets.filter(
    (t) => t.status === 'เสร็จสิ้น'
  ).length;

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  // Recent 2 tickets
  const recentTickets = studentTickets.slice(0, 2);

  return (
    <div className="w-full max-w-md mx-auto min-h-screen bg-[#ffffff] flex flex-col justify-between p-6 pb-24 text-[#111827]">
      <div className="space-y-8">
        {/* Top Greeting (02_Home.png) */}
        <div className="pt-4 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-medium text-slate-900 flex items-center gap-2">
              สวัสดี <span role="img" aria-label="wave">👋</span>
            </h1>
            <p className="text-2xl font-normal text-slate-800 mt-0.5">
              {currentUser.name || 'นักศึกษา'}
            </p>
            {currentUser.studentId && (
              <p className="text-xs text-slate-600 mt-1">
                รหัสนักศึกษา: {currentUser.studentId}
              </p>
            )}
          </div>

          <button
            type="button"
            id="home-bell-button"
            onClick={onOpenNotifications}
            className="relative p-2.5 rounded-full hover:bg-slate-100 transition-colors"
            title="การแจ้งเตือน"
          >
            <span className="text-2xl" role="img" aria-label="bell">🔔</span>
            {unreadNotifsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                {unreadNotifsCount}
              </span>
            )}
          </button>
        </div>

        {/* Section: แจ้งปัญหาของคุณ */}
        <div className="pt-2 text-center space-y-4">
          <h2 className="text-2xl font-normal text-slate-900">
            แจ้งปัญหาของคุณ
          </h2>

          <div>
            <button
              type="button"
              id="home-report-problem-button"
              onClick={onNavigateToReport}
              className="inline-flex items-center gap-2 text-2xl font-medium text-slate-900 hover:text-black active:scale-95 transition-all py-2 px-6 cursor-pointer bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 shadow-xs"
            >
              <span>[ 🔧 แจ้งปัญหา ]</span>
            </button>
          </div>
        </div>

        {/* Section: สถานะการแจ้ง */}
        <div className="pt-4 space-y-3">
          <h2 className="text-center text-2xl font-normal text-slate-900 mb-4">
            สถานะการแจ้ง
          </h2>

          <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-200/80 space-y-3.5 text-lg">
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-800 font-normal">รอดำเนินการ</span>
              <span className="font-semibold text-slate-900 text-xl">{pendingCount}</span>
            </div>

            <div className="flex items-center justify-between py-1 border-t border-slate-200/60 pt-2.5">
              <span className="text-slate-800 font-normal">กำลังดำเนินการ</span>
              <span className="font-semibold text-amber-600 text-xl">{inProgressCount}</span>
            </div>

            <div className="flex items-center justify-between py-1 border-t border-slate-200/60 pt-2.5">
              <span className="text-slate-800 font-normal">เสร็จสิ้น</span>
              <span className="font-semibold text-emerald-600 text-xl">{completedCount}</span>
            </div>
          </div>

          {/* Button: [ ดูประวัติ ] */}
          <div className="pt-4 text-center">
            <button
              type="button"
              id="home-view-history-button"
              onClick={onNavigateToHistory}
              className="text-xl font-medium text-slate-900 hover:text-black active:scale-95 transition-transform cursor-pointer py-1.5 px-4"
            >
              [ ดูประวัติ ]
            </button>
          </div>
        </div>

        {/* Recent Active Ticket preview if any */}
        {recentTickets.length > 0 && (
          <div className="pt-2 space-y-2.5">
            <div className="flex items-center justify-between text-sm text-slate-600 px-1">
              <span>รายการแจ้งล่าสุดของคุณ</span>
              <button
                type="button"
                onClick={onNavigateToHistory}
                className="text-slate-800 font-medium hover:underline text-xs"
              >
                ดูทั้งหมด ({studentTickets.length})
              </button>
            </div>

            <div className="space-y-2">
              {recentTickets.map((t) => (
                <div
                  key={t.id}
                  onClick={() => onNavigateToTracking(t.id)}
                  className="p-3.5 bg-white border border-slate-200 rounded-xl hover:border-slate-400 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                        {t.id}
                      </span>
                      <span className="font-medium text-slate-900 text-sm">{t.title}</span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {t.building} • {t.floor} {t.room}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        t.status === 'เสร็จสิ้น'
                          ? 'bg-emerald-100 text-emerald-800'
                          : t.status === 'กำลังดำเนินการ'
                          ? 'bg-amber-100 text-amber-800'
                          : t.status === 'ยกเลิก'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {t.status}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-700 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section: 🔔 การแจ้งเตือน footer row */}
        <div className="pt-3 text-center">
          <button
            type="button"
            id="home-notifications-link-button"
            onClick={onOpenNotifications}
            className="inline-flex items-center gap-2 text-xl font-medium text-slate-800 hover:text-black py-2 px-3 transition-colors cursor-pointer"
          >
            <span role="img" aria-label="bell">🔔</span>
            <span>การแจ้งเตือน</span>
            {unreadNotifsCount > 0 && (
              <span className="text-xs bg-red-500 text-white font-bold px-2 py-0.5 rounded-full">
                {unreadNotifsCount} ใหม่
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
