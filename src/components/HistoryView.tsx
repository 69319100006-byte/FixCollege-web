import React, { useState } from 'react';
import { Ticket, User, TicketStatus } from '../types';
import { ArrowLeft, Search, Filter, ChevronRight, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';

interface HistoryViewProps {
  currentUser: User;
  tickets: Ticket[];
  onBack: () => void;
  onSelectTicket: (ticketId: string) => void;
  onNavigateToReport: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  currentUser,
  tickets,
  onBack,
  onSelectTicket,
  onNavigateToReport,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter student tickets
  const myTickets = tickets.filter(
    (t) => !currentUser.studentId || t.reporterId === currentUser.studentId || t.reporterId === '65000001'
  );

  const filteredTickets = myTickets.filter((t) => {
    const matchesSearch =
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.room.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.building.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterStatus === 'รอดำเนินการ') {
      return t.status === 'ส่งเรื่องแล้ว' || t.status === 'รับเรื่องแล้ว' || t.status === 'รอตรวจสอบ';
    }
    if (filterStatus === 'กำลังดำเนินการ') {
      return t.status === 'กำลังดำเนินการ';
    }
    if (filterStatus === 'เสร็จสิ้น') {
      return t.status === 'เสร็จสิ้น';
    }
    if (filterStatus === 'ยกเลิก') {
      return t.status === 'ยกเลิก';
    }
    return true;
  });

  const getStatusDot = (status: TicketStatus) => {
    switch (status) {
      case 'ส่งเรื่องแล้ว': return '🟢';
      case 'รับเรื่องแล้ว': return '🔵';
      case 'กำลังดำเนินการ': return '🟠';
      case 'เสร็จสิ้น': return '🟢';
      case 'รอตรวจสอบ': return '⚪';
      case 'ยกเลิก': return '🔴';
      default: return '⚪';
    }
  };

  return (
    <div className="w-full max-w-md mx-auto min-h-screen bg-[#ffffff] text-[#111827] px-6 py-6 pb-28">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-1 -ml-1 text-slate-800 hover:text-black cursor-pointer"
            aria-label="ย้อนกลับ"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            ประวัติการแจ้งซ่อม
          </h1>
        </div>

        <button
          type="button"
          onClick={onNavigateToReport}
          className="text-xs bg-slate-900 hover:bg-black text-white px-3 py-1.5 rounded-full font-medium"
        >
          + แจ้งเรื่องใหม่
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3 text-xs no-scrollbar">
        {['ทั้งหมด', 'รอดำเนินการ', 'กำลังดำเนินการ', 'เสร็จสิ้น', 'ยกเลิก'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilterStatus(tab)}
            className={`px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-colors cursor-pointer ${
              filterStatus === tab
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Search Input */}
      <div className="relative mb-5">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ค้นหา Ticket ID, อาคาร หรือห้อง..."
          className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400"
        />
      </div>

      {/* Ticket List */}
      <div className="space-y-3">
        {filteredTickets.length === 0 ? (
          <div className="text-center py-12 text-slate-400 space-y-2">
            <p className="text-sm">ไม่พบประวัติการแจ้งในหมวดหมู่นี้</p>
            <button
              type="button"
              onClick={onNavigateToReport}
              className="text-xs text-blue-600 hover:underline font-medium"
            >
              คลิกเพื่อแจ้งปัญหาใหม่
            </button>
          </div>
        ) : (
          filteredTickets.map((t) => (
            <div
              key={t.id}
              onClick={() => onSelectTicket(t.id)}
              className="p-4 bg-white border border-slate-200 hover:border-slate-400 rounded-xl transition-all cursor-pointer shadow-xs hover:shadow-sm space-y-1.5 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-slate-900 tracking-wide">
                  {t.id}
                </span>
                <span className="text-xs text-slate-500 font-normal">
                  {t.createdAt}
                </span>
              </div>

              <div className="text-lg font-normal text-slate-800">
                {t.title}
              </div>

              <div className="text-xs text-slate-600">
                {t.building} • {t.floor} {t.room}
              </div>

              {/* Status footer */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
                  <span>{getStatusDot(t.status)}</span>
                  <span>{t.status}</span>
                </div>

                <span className="text-xs text-slate-600 group-hover:text-black font-medium flex items-center gap-0.5">
                  ติดตามสถานะ
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
