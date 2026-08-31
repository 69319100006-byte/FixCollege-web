import React, { useState } from 'react';
import { Ticket, TicketStatus, User, ProblemCategory, NotificationItem } from '../types';
import { CATEGORIES, TECHNICIANS_LIST } from '../data/mockData';
import {
  Shield,
  Search,
  Filter,
  Wrench,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  ChevronRight,
  UserCheck,
  Phone,
  Check,
  BarChart3,
  ListFilter,
  Building,
  DollarSign,
  Star,
  FileText,
  AlertTriangle,
  RotateCcw,
  Bell
} from 'lucide-react';

interface AdminDashboardViewProps {
  currentUser: User;
  tickets: Ticket[];
  notifications?: NotificationItem[];
  onOpenNotifications?: () => void;
  onUpdateTicket: (updated: Ticket) => void;
  onOpenTicketTracking: (ticketId: string) => void;
  onLogout: () => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  currentUser,
  tickets,
  notifications = [],
  onOpenNotifications,
  onUpdateTicket,
  onOpenTicketTracking,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<'tickets' | 'reports'>('tickets');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ทั้งหมด');
  const [filterCategory, setFilterCategory] = useState<string>('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionSuccessMessage, setActionSuccessMessage] = useState('');

  // Unread notifications for staff
  const staffNotifs = notifications.filter(
    (n) => n.recipientRole === 'staff' || n.recipientRole === 'all' || !n.recipientRole
  );
  const unreadStaffNotifs = staffNotifs.filter((n) => !n.read);

  // Modal editing states
  const [newStatus, setNewStatus] = useState<TicketStatus>('ส่งเรื่องแล้ว');
  const [newAssignee, setNewAssignee] = useState<string>('');
  const [adminNote, setAdminNote] = useState<string>('');
  const [inspectionNote, setInspectionNote] = useState<string>('');

  // 7 Requested Statistics (หลังบ้าน ADMIN / STAFF)
  const totalCount = tickets.length;
  const pendingCount = tickets.filter((t) => t.status === 'ส่งเรื่องแล้ว').length;
  const acceptedCount = tickets.filter((t) => t.status === 'รับเรื่องแล้ว').length;
  const inProgressCount = tickets.filter((t) => t.status === 'กำลังดำเนินการ').length;
  const reviewCount = tickets.filter((t) => t.status === 'รอตรวจสอบ').length;
  const completedCount = tickets.filter((t) => t.status === 'เสร็จสิ้น').length;
  const cancelledCount = tickets.filter((t) => t.status === 'ยกเลิก').length;

  const handleOpenTicketModal = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setNewStatus(ticket.status);
    setNewAssignee(ticket.assignee || '');
    setAdminNote(ticket.adminNote || '');
    setInspectionNote(ticket.inspectionNote || '');
  };

  const handleQuickStatusChange = (
    ticket: Ticket,
    targetStatus: TicketStatus,
    defaultAssignee?: string,
    customNote?: string
  ) => {
    const now = new Date();
    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    const timestamp = `${now.getDate()} ${thaiMonths[now.getMonth()]} ${now.getFullYear() + 543} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const assignedName = defaultAssignee || ticket.assignee || 'นายสมชาย ใจดี';
    const techObj = TECHNICIANS_LIST.find((t) => t.name === assignedName);

    const updated: Ticket = {
      ...ticket,
      status: targetStatus,
      assignee: assignedName,
      technicianId: techObj?.username || ticket.technicianId || 'tech1',
      adminNote: customNote || ticket.adminNote,
      updatedAt: timestamp,
      history: [
        ...ticket.history,
        {
          status: targetStatus,
          timestamp,
          note: customNote || `เจ้าหน้าที่ ${currentUser.name} เปลี่ยนสถานะเป็น "${targetStatus}"`,
          updatedBy: currentUser.name,
        },
      ],
    };

    onUpdateTicket(updated);
    if (selectedTicket?.id === ticket.id) {
      setSelectedTicket(updated);
    }
    setActionSuccessMessage(`อัปเดต ${ticket.id} เป็น "${targetStatus}" เรียบร้อยแล้ว`);
    setTimeout(() => setActionSuccessMessage(''), 3000);
  };

  // Inspect & Approve work submitted by technician
  const handleApproveInspection = (ticket: Ticket) => {
    const now = new Date();
    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    const timestamp = `${now.getDate()} ${thaiMonths[now.getMonth()]} ${now.getFullYear() + 543} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const note = inspectionNote.trim() || 'เจ้าหน้าที่ตรวจสอบงานเรียบร้อย อนุมัติปิดงาน';

    const updated: Ticket = {
      ...ticket,
      status: 'เสร็จสิ้น',
      inspectionNote: note,
      updatedAt: timestamp,
      history: [
        ...ticket.history,
        {
          status: 'เสร็จสิ้น',
          timestamp,
          note: `เจ้าหน้าที่ ${currentUser.name} ตรวจสอบงานแล้ว: ${note}`,
          updatedBy: currentUser.name,
        },
      ],
    };

    onUpdateTicket(updated);
    setSelectedTicket(null);
    setActionSuccessMessage(`ตรวจรับและปิดงาน ${ticket.id} สำเร็จ! สถานะเปลี่ยนเป็น "เสร็จสิ้น"`);
    setTimeout(() => setActionSuccessMessage(''), 3000);
  };

  // Reject / Send back to technician for rework
  const handleRejectInspection = (ticket: Ticket) => {
    const now = new Date();
    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    const timestamp = `${now.getDate()} ${thaiMonths[now.getMonth()]} ${now.getFullYear() + 543} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const note = inspectionNote.trim() || 'ส่งกลับให้ช่างแก้ไขเพิ่มเติม';

    const updated: Ticket = {
      ...ticket,
      status: 'กำลังดำเนินการ',
      inspectionNote: `[ส่งกลับแก้ไข]: ${note}`,
      updatedAt: timestamp,
      history: [
        ...ticket.history,
        {
          status: 'กำลังดำเนินการ',
          timestamp,
          note: `เจ้าหน้าที่ ${currentUser.name} ส่งกลับให้ช่างแก้ไข: ${note}`,
          updatedBy: currentUser.name,
        },
      ],
    };

    onUpdateTicket(updated);
    setSelectedTicket(null);
    setActionSuccessMessage(`ส่งกลับให้ช่างแก้ไขงาน ${ticket.id} เรียบร้อย`);
    setTimeout(() => setActionSuccessMessage(''), 3000);
  };

  const handleSaveModalUpdates = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    const now = new Date();
    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    const timestamp = `${now.getDate()} ${thaiMonths[now.getMonth()]} ${now.getFullYear() + 543} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const techObj = TECHNICIANS_LIST.find((t) => t.name === newAssignee);
    const isStatusChanged = selectedTicket.status !== newStatus;

    const updated: Ticket = {
      ...selectedTicket,
      status: newStatus,
      assignee: newAssignee || selectedTicket.assignee,
      technicianId: techObj?.username || selectedTicket.technicianId || (newAssignee ? 'tech1' : ''),
      technicianPhone: techObj?.phone || selectedTicket.technicianPhone,
      adminNote: adminNote.trim() || selectedTicket.adminNote,
      inspectionNote: inspectionNote.trim() || selectedTicket.inspectionNote,
      updatedAt: timestamp,
      history: isStatusChanged
        ? [
            ...selectedTicket.history,
            {
              status: newStatus,
              timestamp,
              note: adminNote.trim() || `อัปเดตสถานะเป็น ${newStatus} โดยเจ้าหน้าที่ ${currentUser.name}`,
              updatedBy: currentUser.name,
            },
          ]
        : selectedTicket.history,
    };

    onUpdateTicket(updated);
    setSelectedTicket(null);
    setActionSuccessMessage(`บันทึกข้อมูล ${selectedTicket.id} สำเร็จ`);
    setTimeout(() => setActionSuccessMessage(''), 3000);
  };

  // Filter and search
  const filteredTickets = tickets.filter((t) => {
    const matchesSearch =
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.room.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.building.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.reporterName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.assignee && t.assignee.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterStatus !== 'ทั้งหมด' && t.status !== filterStatus) {
      return false;
    }

    if (filterCategory !== 'ทั้งหมด' && t.category !== filterCategory) {
      return false;
    }

    return true;
  });

  const getStatusDot = (status: TicketStatus) => {
    switch (status) {
      case 'ส่งเรื่องแล้ว': return '🟢';
      case 'รับเรื่องแล้ว': return '🔵';
      case 'กำลังดำเนินการ': return '🟠';
      case 'รอตรวจสอบ': return '⚪';
      case 'เสร็จสิ้น': return '🟢';
      case 'ยกเลิก': return '🔴';
      default: return '⚪';
    }
  };

  // Reports & Analytics Calculation
  const totalCostAll = tickets.reduce((sum, t) => sum + (t.repairReport?.totalCost || 0), 0);
  const ratedTickets = tickets.filter((t) => t.satisfaction);
  const avgRating = ratedTickets.length
    ? (ratedTickets.reduce((sum, t) => sum + (t.satisfaction?.score || 0), 0) / ratedTickets.length).toFixed(1)
    : '5.0';

  const categoryStats = CATEGORIES.map((cat) => {
    const count = tickets.filter((t) => t.category === cat).length;
    const percentage = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
    return { category: cat, count, percentage };
  }).filter((item) => item.count > 0);

  return (
    <div className="w-full max-w-md mx-auto min-h-screen bg-[#ffffff] text-[#111827] px-6 py-6 pb-28">
      {/* Top Header (05_Admin.png) */}
      <div className="relative mb-6 pt-2">
        {/* Real-time Notification Bell Button */}
        {onOpenNotifications && (
          <button
            type="button"
            onClick={onOpenNotifications}
            className="absolute top-1 right-0 p-2 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
            title="การแจ้งเตือนสำหรับเจ้าหน้าที่"
          >
            <span className="text-2xl">🔔</span>
            {unreadStaffNotifs.length > 0 && (
              <span className="absolute top-0 right-0 min-w-[20px] h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center px-1 shadow-xs animate-bounce">
                {unreadStaffNotifs.length}
              </span>
            )}
          </button>
        )}

        <div className="text-center space-y-1 pr-6 pl-6">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            FixCollege Admin
          </h1>
          <h2 className="text-2xl font-normal text-slate-800">
            ระบบบริหารจัดการหลังบ้าน
          </h2>
          <div className="pt-1 flex items-center justify-center gap-2">
            <span className="text-xs bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1">
              <Shield className="w-3 h-3 text-amber-700" />
              {currentUser.name} (เจ้าหน้าที่)
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="text-xs text-slate-500 hover:text-black underline cursor-pointer"
            >
              ออกจากระบบ
            </button>
          </div>
        </div>
      </div>

      {/* Realtime Alert Banner for New Student Tickets */}
      {unreadStaffNotifs.length > 0 && (
        <div
          onClick={onOpenNotifications}
          className="mb-4 bg-amber-50 border border-amber-300 hover:bg-amber-100/90 transition-all p-3 rounded-2xl cursor-pointer flex items-center justify-between shadow-2xs group"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-2xl animate-pulse">🔔</span>
            <div>
              <div className="font-bold text-xs text-amber-950 flex items-center gap-1.5">
                <span>มีการแจ้งปัญหาใหม่</span>
                <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {unreadStaffNotifs.length} รายการ
                </span>
              </div>
              <p className="text-[11px] text-amber-800 font-medium line-clamp-1">
                {unreadStaffNotifs[0].message || 'มี Ticket ใหม่รอรับเรื่องและมอบหมายช่าง'}
              </p>
            </div>
          </div>
          <div className="flex items-center text-amber-700 text-xs font-semibold gap-0.5 group-hover:translate-x-0.5 transition-transform">
            <span>ดู</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      )}

      {actionSuccessMessage && (
        <div className="mb-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs px-3 py-2 rounded-xl flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccessMessage}</span>
        </div>
      )}

      {/* Main View Toggle: [ รายการแจ้งซ่อม ] vs [ รายงานและสถิติ ] */}
      <div className="grid grid-cols-2 gap-2 mb-6 p-1 bg-slate-100 rounded-xl">
        <button
          type="button"
          onClick={() => setActiveTab('tickets')}
          className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'tickets'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ListFilter className="w-3.5 h-3.5" />
          <span>รายการ Ticket ทั้งหมด</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('reports')}
          className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'reports'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>รายงานและสถิติ</span>
        </button>
      </div>

      {activeTab === 'tickets' ? (
        <>
          {/* 7 Statistics Dashboard Summary */}
          <div className="space-y-3 mb-6">
            <div className="bg-slate-50/90 rounded-2xl p-4 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="font-bold text-slate-900 text-base">จำนวน Ticket ทั้งหมด</span>
                <span className="font-bold text-lg text-slate-900 bg-white px-3 py-0.5 rounded-lg border border-slate-200">
                  {totalCount}
                </span>
              </div>

              {/* 6 Status Counters */}
              <div className="grid grid-cols-3 gap-2 pt-1 text-xs text-center">
                <div
                  onClick={() => setFilterStatus('ส่งเรื่องแล้ว')}
                  className={`p-2 rounded-xl border cursor-pointer transition-all ${
                    filterStatus === 'ส่งเรื่องแล้ว' ? 'bg-emerald-50 border-emerald-400 font-bold' : 'bg-white border-slate-200'
                  }`}
                >
                  <p className="text-slate-500 text-[10px]">รอดำเนินการ</p>
                  <p className="text-sm font-bold text-slate-800">{pendingCount}</p>
                </div>
                <div
                  onClick={() => setFilterStatus('รับเรื่องแล้ว')}
                  className={`p-2 rounded-xl border cursor-pointer transition-all ${
                    filterStatus === 'รับเรื่องแล้ว' ? 'bg-blue-50 border-blue-400 font-bold' : 'bg-white border-slate-200'
                  }`}
                >
                  <p className="text-slate-500 text-[10px]">รับเรื่องแล้ว</p>
                  <p className="text-sm font-bold text-blue-700">{acceptedCount}</p>
                </div>
                <div
                  onClick={() => setFilterStatus('กำลังดำเนินการ')}
                  className={`p-2 rounded-xl border cursor-pointer transition-all ${
                    filterStatus === 'กำลังดำเนินการ' ? 'bg-amber-50 border-amber-400 font-bold' : 'bg-white border-slate-200'
                  }`}
                >
                  <p className="text-slate-500 text-[10px]">กำลังดำเนินการ</p>
                  <p className="text-sm font-bold text-amber-600">{inProgressCount}</p>
                </div>
                <div
                  onClick={() => setFilterStatus('รอตรวจสอบ')}
                  className={`p-2 rounded-xl border cursor-pointer transition-all ${
                    filterStatus === 'รอตรวจสอบ' ? 'bg-purple-50 border-purple-400 font-bold' : 'bg-white border-slate-200'
                  }`}
                >
                  <p className="text-slate-500 text-[10px]">รอตรวจสอบ</p>
                  <p className="text-sm font-bold text-purple-700">{reviewCount}</p>
                </div>
                <div
                  onClick={() => setFilterStatus('เสร็จสิ้น')}
                  className={`p-2 rounded-xl border cursor-pointer transition-all ${
                    filterStatus === 'เสร็จสิ้น' ? 'bg-emerald-50 border-emerald-400 font-bold' : 'bg-white border-slate-200'
                  }`}
                >
                  <p className="text-slate-500 text-[10px]">เสร็จสิ้น</p>
                  <p className="text-sm font-bold text-emerald-600">{completedCount}</p>
                </div>
                <div
                  onClick={() => setFilterStatus('ยกเลิก')}
                  className={`p-2 rounded-xl border cursor-pointer transition-all ${
                    filterStatus === 'ยกเลิก' ? 'bg-red-50 border-red-400 font-bold' : 'bg-white border-slate-200'
                  }`}
                >
                  <p className="text-slate-500 text-[10px]">ยกเลิก</p>
                  <p className="text-sm font-bold text-red-600">{cancelledCount}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Section: รายการแจ้งล่าสุด */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">
                รายการแจ้งซ่อม
              </h3>
              <span className="text-xs text-slate-500 font-medium">
                ({filteredTickets.length} รายการ)
              </span>
            </div>

            {/* Filter Status Pills */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
                {['ทั้งหมด', 'ส่งเรื่องแล้ว', 'รับเรื่องแล้ว', 'กำลังดำเนินการ', 'รอตรวจสอบ', 'เสร็จสิ้น', 'ยกเลิก'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilterStatus(tab)}
                    className={`px-3 py-1.5 rounded-full font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      filterStatus === tab
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Category Filter Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 whitespace-nowrap">หมวดหมู่:</span>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full text-xs py-1.5 px-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                >
                  <option value="ทั้งหมด">ทั้งหมดทุกหมวดหมู่</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหา Ticket ID, ชื่อปัญหา, ห้อง, ผู้แจ้ง หรือช่าง..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400"
              />
            </div>

            {/* Ticket List (Matching 05_Admin.png) */}
            <div className="space-y-3 pt-1">
              {filteredTickets.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                  ไม่พบรายการแจ้งในเงื่อนไขนี้
                </div>
              ) : (
                filteredTickets.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => handleOpenTicketModal(t)}
                    className="p-4 bg-white border border-slate-200 hover:border-slate-400 rounded-xl transition-all cursor-pointer shadow-xs hover:shadow-sm space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-bold text-slate-900 tracking-wide">
                          {t.id}
                        </span>
                        <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                          {t.category}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 font-normal">
                        {t.building} {t.room}
                      </span>
                    </div>

                    <div className="text-base font-semibold text-slate-800">
                      {t.title}
                    </div>

                    <div className="text-xs text-slate-600 flex justify-between">
                      <span>ผู้รับผิดชอบ: <strong>{t.assignee || 'ยังไม่ระบุ'}</strong></span>
                      <span>ผู้แจ้ง: {t.reporterName}</span>
                    </div>

                    {/* Status line with colored dot (05_Admin.png) */}
                    <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                        <span className="text-base">{getStatusDot(t.status)}</span>
                        <span>{t.status}</span>
                      </div>

                      <span className="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-0.5">
                        {t.status === 'รอตรวจสอบ' ? '🔍 ตรวจสอบงาน' : 'จัดการ / มอบหมาย >'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      ) : (
        /* Reports and Analytics View (รายงานและสถิติ) */
        <div className="space-y-6">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              สรุปภาพรวมประสิทธิภาพงานซ่อม
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-white p-3 rounded-xl border border-slate-200">
                <span className="text-slate-500 block mb-0.5">อัตราการปิดงานสำเร็จ</span>
                <span className="text-xl font-bold text-emerald-600">
                  {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%
                </span>
                <p className="text-[10px] text-slate-400 mt-0.5">{completedCount} จาก {totalCount} งาน</p>
              </div>

              <div className="bg-white p-3 rounded-xl border border-slate-200">
                <span className="text-slate-500 block mb-0.5">ความพึงพอใจเฉลี่ย</span>
                <span className="text-xl font-bold text-amber-500 flex items-center gap-1">
                  ⭐ {avgRating} <span className="text-xs text-slate-400 font-normal">/ 5.0</span>
                </span>
                <p className="text-[10px] text-slate-400 mt-0.5">จาก {ratedTickets.length} การประเมิน</p>
              </div>

              <div className="bg-white p-3 rounded-xl border border-slate-200 col-span-2">
                <span className="text-slate-500 block mb-0.5">ค่าใช้จ่ายอะไหล่รวม</span>
                <span className="text-xl font-bold text-slate-900">
                  ฿ {totalCostAll.toLocaleString()} บาท
                </span>
                <p className="text-[10px] text-slate-400 mt-0.5">บันทึกผ่านรายงานการซ่อมของช่าง</p>
              </div>
            </div>
          </div>

          {/* Breakdown by Category */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm">
              สถิติแยกตามประเภทปัญหา (Problem Categories)
            </h4>
            <div className="space-y-2 text-xs">
              {categoryStats.map((item) => (
                <div key={item.category} className="space-y-1">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-800">{item.category}</span>
                    <span className="text-slate-600">{item.count} รายการ ({item.percentage}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-900 rounded-full"
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Student Satisfaction Feedback Log */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm flex items-center justify-between">
              <span>ความคิดเห็นและคะแนนประเมินล่าสุด</span>
              <span className="text-xs font-normal text-slate-500">({ratedTickets.length} รายการ)</span>
            </h4>

            {ratedTickets.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">ยังไม่มีการประเมินจากนักศึกษา</p>
            ) : (
              <div className="space-y-2.5">
                {ratedTickets.map((t) => (
                  <div key={t.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-900">{t.id}: {t.title}</span>
                      <span className="text-amber-500 font-bold">
                        {'★'.repeat(t.satisfaction?.score || 5)}
                      </span>
                    </div>
                    {t.satisfaction?.tags && t.satisfaction.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {t.satisfaction.tags.map((tag, idx) => (
                          <span key={idx} className="bg-white text-slate-700 px-1.5 py-0.5 rounded text-[10px] border border-slate-200">
                            ✓ {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    {t.satisfaction?.comment && (
                      <p className="text-slate-700 italic pt-0.5">"{t.satisfaction.comment}"</p>
                    )}
                    <p className="text-[10px] text-slate-400 text-right">
                      โดย {t.satisfaction?.ratedBy} • {t.satisfaction?.ratedAt}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Admin Ticket Action / Management Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-md border border-slate-200 shadow-2xl max-h-[92vh] overflow-y-auto flex flex-col">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200 flex items-start justify-between bg-slate-50 sticky top-0 z-10">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-slate-900">{selectedTicket.id}</span>
                  <span className="text-xs bg-slate-200 text-slate-800 px-2 py-0.5 rounded font-medium">
                    {selectedTicket.category}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                      selectedTicket.status === 'เสร็จสิ้น'
                        ? 'bg-emerald-100 text-emerald-800'
                        : selectedTicket.status === 'รอตรวจสอบ'
                        ? 'bg-purple-100 text-purple-800'
                        : selectedTicket.status === 'กำลังดำเนินการ'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {selectedTicket.status}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-1">{selectedTicket.title}</h3>
                <p className="text-xs text-slate-600">
                  สถานที่: {selectedTicket.building} {selectedTicket.floor} {selectedTicket.room}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="text-slate-400 hover:text-slate-800 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 flex-1">
              {/* Problem Details */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">ผู้แจ้ง:</span>
                  <span className="font-semibold text-slate-900">{selectedTicket.reporterName} (รหัส: {selectedTicket.reporterId})</span>
                </div>
                {selectedTicket.reporterPhone && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">เบอร์โทรผู้แจ้ง:</span>
                    <span className="font-medium text-blue-600">{selectedTicket.reporterPhone}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">วันที่แจ้ง:</span>
                  <span className="font-medium text-slate-800">{selectedTicket.createdAt}</span>
                </div>
                <div className="pt-1">
                  <span className="text-slate-500 block mb-0.5">รายละเอียด:</span>
                  <p className="text-slate-800 bg-white p-2 rounded border border-slate-200">{selectedTicket.description}</p>
                </div>

                {selectedTicket.imageUrl && (
                  <div className="pt-1">
                    <span className="text-slate-500 block mb-1">รูปถ่ายหน้างาน:</span>
                    <img
                      src={selectedTicket.imageUrl}
                      alt="รูปภาพปัญหา"
                      className="w-full h-32 object-cover rounded-lg border border-slate-300"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
              </div>

              {/* Special Section: ตรวจสอบงานซ่อม (When status is 'รอตรวจสอบ' or has repair report) */}
              {selectedTicket.repairReport && (
                <div className="bg-purple-50/70 border border-purple-200 p-3.5 rounded-xl space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-purple-950 flex items-center gap-1.5">
                      <Wrench className="w-4 h-4 text-purple-700" />
                      รายงานผลการซ่อมจากช่าง ({selectedTicket.repairReport.technicianName})
                    </span>
                    <span className="text-[11px] text-purple-700 font-semibold">
                      ค่าใช้จ่าย: {selectedTicket.repairReport.totalCost.toLocaleString()} ฿
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-600 block mb-0.5 font-medium">รายละเอียดการซ่อม:</span>
                    <p className="bg-white p-2 rounded border border-purple-200 text-slate-800">
                      {selectedTicket.repairReport.repairDescription}
                    </p>
                  </div>

                  {/* Spare parts list */}
                  {selectedTicket.repairReport.spareParts && selectedTicket.repairReport.spareParts.length > 0 && (
                    <div>
                      <span className="text-slate-600 block mb-1 font-medium">รายการอะไหล่ที่ใช้:</span>
                      <div className="space-y-1">
                        {selectedTicket.repairReport.spareParts.map((p) => (
                          <div key={p.id} className="flex justify-between bg-white px-2 py-1 rounded border border-purple-100 text-[11px]">
                            <span>• {p.name} (x{p.quantity})</span>
                            <span className="font-medium">{(p.quantity * p.unitPrice).toLocaleString()} บาท</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Before / After Photos */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <span className="text-[10px] text-slate-500 block mb-0.5">รูปก่อนซ่อม:</span>
                      <img
                        src={selectedTicket.repairReport.beforePhotoUrl || selectedTicket.imageUrl}
                        alt="ก่อนซ่อม"
                        className="w-full h-20 object-cover rounded border border-slate-200"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block mb-0.5">รูปหลังซ่อม:</span>
                      <img
                        src={selectedTicket.repairReport.afterPhotoUrl}
                        alt="หลังซ่อม"
                        className="w-full h-20 object-cover rounded border border-slate-200"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>

                  {/* Inspection Decision Buttons (When status is 'รอตรวจสอบ') */}
                  {selectedTicket.status === 'รอตรวจสอบ' && (
                    <div className="pt-2 border-t border-purple-200 space-y-2">
                      <label className="block font-semibold text-purple-950">
                        บันทึกผลการตรวจสอบของเจ้าหน้าที่:
                      </label>
                      <input
                        type="text"
                        value={inspectionNote}
                        onChange={(e) => setInspectionNote(e.target.value)}
                        placeholder="เช่น ตรวจสอบหน้างานแล้ว ใช้งานได้สมบูรณ์เรียบร้อย"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-purple-300 rounded-lg focus:outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleRejectInspection(selectedTicket)}
                          className="py-2 px-3 bg-white hover:bg-red-50 text-red-700 border border-red-300 rounded-xl font-medium flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          ส่งกลับให้ช่างแก้ไข
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApproveInspection(selectedTicket)}
                          className="py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          อนุมัติ & ปิดงาน (เสร็จสิ้น)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Fast Workflow Action Buttons */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-800">
                  ⚡ ทางลัดการดำเนินงาน (Quick Workflow Actions):
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleQuickStatusChange(selectedTicket, 'รับเรื่องแล้ว', 'นายสมชาย ใจดี')}
                    className="py-2 px-3 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-xl font-medium flex items-center justify-center gap-1.5"
                  >
                    <span>🔵</span> 1. รับเรื่อง
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickStatusChange(selectedTicket, 'กำลังดำเนินการ', selectedTicket.assignee || 'นายสมชาย ใจดี')}
                    className="py-2 px-3 bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 rounded-xl font-medium flex items-center justify-center gap-1.5"
                  >
                    <span>🟠</span> 2. กำลังซ่อม
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickStatusChange(selectedTicket, 'รอตรวจสอบ', selectedTicket.assignee)}
                    className="py-2 px-3 bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 rounded-xl font-medium flex items-center justify-center gap-1.5"
                  >
                    <span>⚪</span> 3. รอตรวจสอบ
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickStatusChange(selectedTicket, 'เสร็จสิ้น', selectedTicket.assignee)}
                    className="py-2 px-3 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-xl font-medium flex items-center justify-center gap-1.5"
                  >
                    <span>🟢</span> 4. เสร็จสิ้น
                  </button>
                </div>
              </div>

              {/* Detailed Update Form */}
              <form onSubmit={handleSaveModalUpdates} className="space-y-3 border-t border-slate-200 pt-3">
                {/* Change Status */}
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    เปลี่ยนสถานะ (Status)
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as TicketStatus)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-black bg-white"
                  >
                    <option value="ส่งเรื่องแล้ว">🟢 ส่งเรื่องแล้ว</option>
                    <option value="รับเรื่องแล้ว">🔵 รับเรื่องแล้ว</option>
                    <option value="กำลังดำเนินการ">🟠 กำลังดำเนินการ</option>
                    <option value="รอตรวจสอบ">⚪ รอตรวจสอบ</option>
                    <option value="เสร็จสิ้น">🟢 เสร็จสิ้น</option>
                    <option value="ยกเลิก">🔴 ยกเลิก</option>
                  </select>
                </div>

                {/* Assign Technician */}
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    มอบหมายช่างผู้รับผิดชอบ (Assign Technician)
                  </label>
                  <select
                    value={newAssignee}
                    onChange={(e) => setNewAssignee(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-black bg-white"
                  >
                    <option value="">-- เลือกช่างผู้รับผิดชอบ --</option>
                    {TECHNICIANS_LIST.map((tech) => (
                      <option key={tech.name} value={tech.name}>
                        {tech.name} ({tech.specialty})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Officer Note */}
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    บันทึกจากเจ้าหน้าที่ (Admin Note)
                  </label>
                  <textarea
                    rows={2}
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    placeholder="เช่น กำลังเบิกอะไหล่, ซ่อมเปลี่ยนหลอดไฟเรียบร้อยแล้ว"
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-black resize-none"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTicket(null)}
                    className="flex-1 py-2 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
                  >
                    ปิด
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 text-xs text-white bg-slate-900 hover:bg-black rounded-xl font-medium"
                  >
                    บันทึกการเปลี่ยนแปลง
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
