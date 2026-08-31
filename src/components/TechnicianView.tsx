import React, { useState } from 'react';
import { Ticket, TicketStatus, User, SparePartItem, RepairReport, NotificationItem } from '../types';
import {
  Wrench,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  ChevronRight,
  Phone,
  Camera,
  Plus,
  Trash2,
  Send,
  Building2,
  MapPin,
  Check,
  ArrowLeft,
  User as UserIcon,
  Bell
} from 'lucide-react';

interface TechnicianViewProps {
  currentUser: User;
  tickets: Ticket[];
  notifications?: NotificationItem[];
  onOpenNotifications?: () => void;
  onUpdateTicket: (updated: Ticket) => void;
  onLogout: () => void;
}

export const TechnicianView: React.FC<TechnicianViewProps> = ({
  currentUser,
  tickets,
  notifications = [],
  onOpenNotifications,
  onUpdateTicket,
  onLogout,
}) => {
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [actionToast, setActionToast] = useState<string>('');

  // Unread notifications for this technician
  const techNotifs = notifications.filter(
    (n) =>
      n.recipientRole === 'technician' ||
      (n.technicianId && (n.technicianId === currentUser.username || n.technicianId === currentUser.id)) ||
      n.recipientRole === 'all'
  );
  const unreadTechNotifs = techNotifs.filter((n) => !n.read);

  // Work Execution / Repair Form State
  const [repairDescription, setRepairDescription] = useState('');
  const [spareParts, setSpareParts] = useState<SparePartItem[]>([]);
  const [newPartName, setNewPartName] = useState('');
  const [newPartQty, setNewPartQty] = useState(1);
  const [newPartPrice, setNewPartPrice] = useState(0);
  const [beforePhotoUrl, setBeforePhotoUrl] = useState('');
  const [afterPhotoUrl, setAfterPhotoUrl] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  // Suggested photos for rapid testing
  const SAMPLE_BEFORE_PHOTOS = [
    { label: 'แอร์มีคราบฝุ่น/ตัน', url: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80' },
    { label: 'หลอดไฟขาด/สายหลุด', url: 'https://images.unsplash.com/photo-1550985616-10810253b84d?auto=format&fit=crop&w=600&q=80' },
    { label: 'ท่อน้ำรั่วซึม', url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80' },
    { label: 'เก้าอี้ขาหัก', url: 'https://images.unsplash.com/photo-1580481077197-9844f24c30c3?auto=format&fit=crop&w=600&q=80' },
  ];

  const SAMPLE_AFTER_PHOTOS = [
    { label: 'แอร์ล้างสะอาด/เย็นปกติ', url: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80' },
    { label: 'เปลี่ยนหลอด LED สว่างแล้ว', url: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=600&q=80' },
    { label: 'เชื่อมขาและยึดน็อตแน่น', url: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=600&q=80' },
    { label: 'ประกอบเสร็จเรียบร้อย', url: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=600&q=80' },
  ];

  // Filter ONLY tickets assigned to this technician (technicianId or assignee match)
  const myAssignedTickets = tickets.filter((t) => {
    // 1. Direct technicianId match (username, id, or stored technicianId)
    const matchesTechId =
      Boolean(t.technicianId) &&
      (t.technicianId === currentUser.username ||
        t.technicianId === currentUser.id ||
        (currentUser.username && t.technicianId?.toLowerCase() === currentUser.username.toLowerCase()) ||
        (currentUser.id && t.technicianId?.toLowerCase() === currentUser.id.toLowerCase()));

    // 2. Assignee name match
    const matchesAssigneeName =
      Boolean(t.assignee) &&
      (t.assignee === currentUser.name ||
        t.assignee?.includes(currentUser.name) ||
        currentUser.name?.includes(t.assignee || '') ||
        (currentUser.username && t.assignee?.includes(currentUser.username)));

    // 3. Fallback for unassigned specific category if requested
    const matchesSpecialty =
      t.technicianId === currentUser.username ||
      (t.assignee === 'รอมอบหมายช่าง' &&
        t.category === 'เครื่องปรับอากาศ' &&
        currentUser.specialty?.includes('ปรับอากาศ'));

    return Boolean(matchesTechId || matchesAssigneeName || matchesSpecialty);
  });

  // Statistics for Technician
  const totalAssigned = myAssignedTickets.length;
  const newAssignedCount = myAssignedTickets.filter(
    (t) => t.status === 'ส่งเรื่องแล้ว' || t.status === 'รับเรื่องแล้ว'
  ).length;
  const inProgressCount = myAssignedTickets.filter((t) => t.status === 'กำลังดำเนินการ').length;
  const pendingReviewCount = myAssignedTickets.filter((t) => t.status === 'รอตรวจสอบ').length;
  const completedCount = myAssignedTickets.filter((t) => t.status === 'เสร็จสิ้น').length;

  const handleOpenTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    if (ticket.repairReport) {
      setRepairDescription(ticket.repairReport.repairDescription || '');
      setSpareParts(ticket.repairReport.spareParts || []);
      setBeforePhotoUrl(ticket.repairReport.beforePhotoUrl || ticket.imageUrl || '');
      setAfterPhotoUrl(ticket.repairReport.afterPhotoUrl || '');
    } else {
      setRepairDescription(ticket.adminNote || '');
      setSpareParts([]);
      setBeforePhotoUrl(ticket.imageUrl || '');
      setAfterPhotoUrl('');
    }
  };

  const handleAcceptJob = (ticket: Ticket) => {
    const now = new Date();
    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    const timestamp = `${now.getDate()} ${thaiMonths[now.getMonth()]} ${now.getFullYear() + 543} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const updated: Ticket = {
      ...ticket,
      status: 'กำลังดำเนินการ',
      assignee: currentUser.name,
      technicianId: currentUser.username || currentUser.id || 'tech1',
      technicianPhone: currentUser.phone || '081-234-5678',
      updatedAt: timestamp,
      history: [
        ...ticket.history,
        {
          status: 'กำลังดำเนินการ',
          timestamp,
          note: `ช่าง ${currentUser.name} กดรับงาน และกำลังเดินทางเข้าซ่อมแซม`,
          updatedBy: currentUser.name,
        },
      ],
    };

    onUpdateTicket(updated);
    setSelectedTicket(updated);
    setActionToast(`รับงาน ${ticket.id} เรียบร้อยแล้ว (สถานะ: กำลังดำเนินการ)`);
    setTimeout(() => setActionToast(''), 3000);
  };

  const handleAddSparePart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartName.trim()) return;

    const newPart: SparePartItem = {
      id: `part-${Date.now()}`,
      name: newPartName.trim(),
      quantity: Number(newPartQty) || 1,
      unitPrice: Number(newPartPrice) || 0,
    };

    setSpareParts([...spareParts, newPart]);
    setNewPartName('');
    setNewPartQty(1);
    setNewPartPrice(0);
  };

  const handleRemoveSparePart = (id: string) => {
    setSpareParts(spareParts.filter((p) => p.id !== id));
  };

  const calculateTotalCost = () => {
    return spareParts.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
  };

  const handleSubmitWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    if (!repairDescription.trim()) {
      alert('กรุณากรอกบันทึกรายละเอียดการซ่อมก่อนส่งงาน');
      return;
    }

    setIsSubmittingReport(true);

    const now = new Date();
    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    const timestamp = `${now.getDate()} ${thaiMonths[now.getMonth()]} ${now.getFullYear() + 543} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const totalCost = calculateTotalCost();

    const repairReport: RepairReport = {
      technicianName: currentUser.name,
      technicianPhone: currentUser.phone || '081-234-5678',
      repairDescription: repairDescription.trim(),
      spareParts: spareParts,
      totalCost: totalCost,
      beforePhotoUrl: beforePhotoUrl || selectedTicket.imageUrl,
      afterPhotoUrl: afterPhotoUrl || 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80',
      submittedAt: timestamp,
    };

    const updated: Ticket = {
      ...selectedTicket,
      status: 'รอตรวจสอบ',
      technicianId: currentUser.username || currentUser.id || selectedTicket.technicianId || 'tech1',
      repairReport: repairReport,
      adminNote: `ช่าง ${currentUser.name} บันทึก: ${repairDescription.trim()}`,
      updatedAt: timestamp,
      history: [
        ...selectedTicket.history,
        {
          status: 'รอตรวจสอบ',
          timestamp,
          note: `ช่าง ${currentUser.name} ส่งงานซ่อมพร้อมรายการอะไหล่ (รวม ${totalCost.toLocaleString()} บาท) รอเจ้าหน้าที่ตรวจสอบ`,
          updatedBy: currentUser.name,
        },
      ],
    };

    setTimeout(() => {
      onUpdateTicket(updated);
      setSelectedTicket(null);
      setIsSubmittingReport(false);
      setActionToast(`ส่งงาน ${selectedTicket.id} สำเร็จ! สถานะเปลี่ยนเป็น "รอตรวจสอบ"`);
      setTimeout(() => setActionToast(''), 4000);
    }, 400);
  };

  // Filtered tickets
  const filteredTickets = myAssignedTickets.filter((t) => {
    const matchesSearch =
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.room.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.building.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterStatus === 'งานใหม่') {
      return t.status === 'ส่งเรื่องแล้ว' || t.status === 'รับเรื่องแล้ว';
    }
    if (filterStatus === 'กำลังซ่อม') {
      return t.status === 'กำลังดำเนินการ';
    }
    if (filterStatus === 'รอตรวจ') {
      return t.status === 'รอตรวจสอบ';
    }
    if (filterStatus === 'เสร็จสิ้น') {
      return t.status === 'เสร็จสิ้น';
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

  return (
    <div className="w-full max-w-md mx-auto min-h-screen bg-[#ffffff] text-[#111827] px-6 py-6 pb-28">
      {/* Header for Technician */}
      <div className="relative mb-6 pt-2">
        {/* Real-time Notification Bell Button */}
        {onOpenNotifications && (
          <button
            type="button"
            onClick={onOpenNotifications}
            className="absolute top-1 right-0 p-2 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
            title="การแจ้งเตือนสำหรับช่าง"
          >
            <span className="text-2xl">🔔</span>
            {unreadTechNotifs.length > 0 && (
              <span className="absolute top-0 right-0 min-w-[20px] h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center px-1 shadow-xs animate-bounce">
                {unreadTechNotifs.length}
              </span>
            )}
          </button>
        )}

        <div className="text-center space-y-1 pr-6 pl-6">
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="text-2xl">🔧</span>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              ระบบช่างซ่อมบำรุง
            </h1>
          </div>
          <p className="text-sm font-medium text-slate-700">
            FixCollege Technician Portal
          </p>

          <div className="pt-2 flex items-center justify-center gap-2">
            <span className="text-xs bg-blue-50 text-blue-900 border border-blue-200 px-3 py-1 rounded-full font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
              {currentUser.name} ({currentUser.specialty || 'ช่างซ่อมบำรุง'})
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="text-xs text-slate-500 hover:text-black underline cursor-pointer ml-1"
            >
              ออก
            </button>
          </div>
        </div>
      </div>

      {/* Real-time Alert Banner for Newly Assigned Jobs */}
      {unreadTechNotifs.length > 0 && (
        <div
          onClick={onOpenNotifications}
          className="mb-4 bg-blue-50 border border-blue-300 hover:bg-blue-100/90 transition-all p-3 rounded-2xl cursor-pointer flex items-center justify-between shadow-2xs group"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-2xl animate-pulse">🔔</span>
            <div>
              <div className="font-bold text-xs text-blue-950 flex items-center gap-1.5">
                <span>มีงานใหม่ที่ได้รับมอบหมาย</span>
                <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {unreadTechNotifs.length} รายการ
                </span>
              </div>
              <p className="text-[11px] text-blue-800 font-medium line-clamp-1">
                {unreadTechNotifs[0].message || 'คุณได้รับมอบหมายงานซ่อมใหม่'}
              </p>
            </div>
          </div>
          <div className="flex items-center text-blue-700 text-xs font-semibold gap-0.5 group-hover:translate-x-0.5 transition-transform">
            <span>เปิดดู</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      )}

      {actionToast && (
        <div className="mb-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs px-3 py-2 rounded-xl flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionToast}</span>
        </div>
      )}

      {/* Technician Dashboard Statistics */}
      <div className="bg-slate-50/90 rounded-2xl p-4 border border-slate-200 mb-6 space-y-3">
        <div className="flex items-center justify-between text-base">
          <span className="font-semibold text-slate-900">งานที่ได้รับมอบหมายทั้งหมด</span>
          <span className="font-bold text-lg text-slate-900 bg-white px-2.5 py-0.5 rounded-lg border border-slate-200">
            {totalAssigned}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-200/70 text-center">
          <div className="bg-white p-2 rounded-xl border border-slate-200">
            <p className="text-[11px] text-slate-500">งานใหม่</p>
            <p className="text-base font-bold text-blue-600">{newAssignedCount}</p>
          </div>
          <div className="bg-white p-2 rounded-xl border border-slate-200">
            <p className="text-[11px] text-slate-500">กำลังซ่อม</p>
            <p className="text-base font-bold text-amber-600">{inProgressCount}</p>
          </div>
          <div className="bg-white p-2 rounded-xl border border-slate-200">
            <p className="text-[11px] text-slate-500">รอตรวจ</p>
            <p className="text-base font-bold text-purple-600">{pendingReviewCount}</p>
          </div>
          <div className="bg-white p-2 rounded-xl border border-slate-200">
            <p className="text-[11px] text-slate-500">เสร็จแล้ว</p>
            <p className="text-base font-bold text-emerald-600">{completedCount}</p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="space-y-3 mb-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            รายการงานซ่อม
          </h2>
          <span className="text-xs text-slate-500">
            ({filteredTickets.length} รายการ)
          </span>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {['ทั้งหมด', 'งานใหม่', 'กำลังซ่อม', 'รอตรวจ', 'เสร็จสิ้น'].map((tab) => (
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

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหา Ticket ID, อาคาร หรือห้อง..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400"
          />
        </div>
      </div>

      {/* Ticket List */}
      <div className="space-y-3.5">
        {filteredTickets.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-200 text-slate-400 space-y-2">
            <Wrench className="w-9 h-9 mx-auto text-slate-300 stroke-[1.5]" />
            <p className="text-sm font-medium text-slate-600">ไม่มีรายการงานซ่อมในหมวดนี้</p>
            <p className="text-xs text-slate-400">เมื่อมีงานที่มอบหมายให้ช่าง รายการจะปรากฏขึ้นที่นี่โดยอัตโนมัติ</p>
          </div>
        ) : (
          filteredTickets.map((t) => (
            <div
              key={t.id}
              onClick={() => handleOpenTicket(t)}
              className="p-4 bg-white border border-slate-200 hover:border-slate-400 rounded-2xl transition-all cursor-pointer shadow-xs hover:shadow-md space-y-3"
            >
              {/* Header Row: Ticket ID + Category + Priority/Urgency badge */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-extrabold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200">
                    {t.ticketId || t.id}
                  </span>
                  <span className="text-xs bg-blue-50 text-blue-800 border border-blue-200 px-2.5 py-0.5 rounded-lg font-semibold">
                    {t.category}
                  </span>
                </div>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                    (t.urgency === 'สูง' || t.priority === 'สูง')
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : (t.urgency === 'ปานกลาง' || t.priority === 'ปานกลาง')
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  ความเร่งด่วน: {t.priority || t.urgency || 'ปานกลาง'}
                </span>
              </div>

              {/* Problem Title & Description */}
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 leading-snug">
                  {t.title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed bg-slate-50/80 p-2.5 rounded-xl border border-slate-100">
                  <span className="font-semibold text-slate-700">รายละเอียดปัญหา: </span>
                  {t.description || '-'}
                </p>
              </div>

              {/* Attached Problem Image Thumbnail (If available) */}
              {t.imageUrl && (
                <div className="flex items-center gap-2.5 p-2 bg-slate-50 rounded-xl border border-slate-200">
                  <img
                    src={t.imageUrl}
                    alt={`รูปปัญหา ${t.id}`}
                    className="w-16 h-16 object-cover rounded-lg border border-slate-300 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="text-xs text-slate-600 flex-1">
                    <span className="font-semibold text-slate-800 flex items-center gap-1">
                      <Camera className="w-3.5 h-3.5 text-blue-600" />
                      รูปภาพปัญหาแนบ
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      แตะที่การ์ดเพื่อเปิดดูภาพขนาดเต็มและบันทึกงาน
                    </span>
                  </div>
                </div>
              )}

              {/* Location & Reporter Details Grid */}
              <div className="grid grid-cols-1 gap-1.5 text-xs text-slate-700 bg-slate-50/60 p-2.5 rounded-xl border border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    อาคาร / ชั้น / ห้อง:
                  </span>
                  <span className="font-semibold text-slate-900 text-right">
                    {t.building} {t.floor} {t.room}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1">
                    <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                    ผู้แจ้ง:
                  </span>
                  <span className="font-medium text-slate-900">
                    {t.reporterName || 'นักศึกษา'} <span className="text-slate-500 font-mono text-[11px]">({t.studentId || t.reporterId || '-'})</span>
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    วันที่แจ้ง:
                  </span>
                  <span className="text-slate-600 font-mono text-[11px]">
                    {t.createdAt}
                  </span>
                </div>
              </div>

              {/* Status and Action footer */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                  <span>{getStatusDot(t.status)}</span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100">
                    {t.status}
                  </span>
                </div>

                <div className="text-xs text-blue-600 font-bold flex items-center gap-1 hover:text-blue-800">
                  <span>ดูรายละเอียด & บันทึกงาน</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Technician Job Management / Repair Sheet Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-md border border-slate-200 shadow-2xl max-h-[92vh] overflow-y-auto flex flex-col">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200 flex items-start justify-between bg-slate-50 sticky top-0 z-10">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-extrabold font-mono text-slate-900">{selectedTicket.ticketId || selectedTicket.id}</span>
                  <span className="text-xs bg-blue-100 text-blue-900 px-2 py-0.5 rounded font-semibold">
                    {selectedTicket.category}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      selectedTicket.status === 'เสร็จสิ้น'
                        ? 'bg-emerald-100 text-emerald-800'
                        : selectedTicket.status === 'กำลังดำเนินการ'
                        ? 'bg-amber-100 text-amber-800'
                        : selectedTicket.status === 'รอตรวจสอบ'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {selectedTicket.status}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-1">{selectedTicket.title}</h3>
                <p className="text-xs text-slate-600">
                  📍 {selectedTicket.building} {selectedTicket.floor} {selectedTicket.room}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="text-slate-400 hover:text-slate-800 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 space-y-5 flex-1">
              {/* Complete Ticket Details Card */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2.5">
                <div className="flex justify-between items-center border-b border-slate-200/80 pb-2">
                  <span className="text-slate-500">Ticket ID:</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{selectedTicket.ticketId || selectedTicket.id}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">ประเภทปัญหา:</span>
                  <span className="font-semibold text-slate-900">{selectedTicket.category}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">ความเร่งด่วน:</span>
                  <span className={`font-bold px-2 py-0.5 rounded ${
                    (selectedTicket.urgency === 'สูง' || selectedTicket.priority === 'สูง')
                      ? 'bg-red-100 text-red-800'
                      : (selectedTicket.urgency === 'ปานกลาง' || selectedTicket.priority === 'ปานกลาง')
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-200 text-slate-800'
                  }`}>
                    {selectedTicket.priority || selectedTicket.urgency || 'ปานกลาง'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">สถานที่:</span>
                  <span className="font-semibold text-slate-900">{selectedTicket.building} {selectedTicket.floor} {selectedTicket.room}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">ผู้แจ้ง:</span>
                  <span className="font-semibold text-slate-900">{selectedTicket.reporterName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">รหัสนักศึกษา:</span>
                  <span className="font-mono font-bold text-slate-900">{selectedTicket.studentId || selectedTicket.reporterId || '-'}</span>
                </div>
                {selectedTicket.reporterPhone && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">เบอร์โทรผู้แจ้ง:</span>
                    <a
                      href={`tel:${selectedTicket.reporterPhone}`}
                      className="text-blue-600 hover:underline font-medium flex items-center gap-1"
                    >
                      <Phone className="w-3 h-3" />
                      {selectedTicket.reporterPhone}
                    </a>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">วันที่แจ้ง:</span>
                  <span className="font-mono text-slate-700">{selectedTicket.createdAt}</span>
                </div>
                {selectedTicket.technicianId && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">ช่างผู้รับผิดชอบ:</span>
                    <span className="font-medium text-blue-900">{selectedTicket.assignee || selectedTicket.technicianId}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200">
                  <span className="text-slate-500 block mb-1 font-semibold">รายละเอียดปัญหา:</span>
                  <p className="text-slate-800 bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed text-xs">
                    {selectedTicket.description || 'ไม่มีรายละเอียดเพิ่มเติม'}
                  </p>
                </div>

                {selectedTicket.imageUrl && (
                  <div className="pt-2">
                    <span className="text-slate-500 block mb-1.5 font-semibold">รูปถ่ายปัญหาจากผู้แจ้ง:</span>
                    <div className="rounded-xl overflow-hidden border border-slate-300 bg-black/5">
                      <img
                        src={selectedTicket.imageUrl}
                        alt="รูปปัญหา"
                        className="w-full max-h-56 object-contain rounded-lg"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* If already submitted / reviewed, show repair report summary */}
              {(selectedTicket.status === 'รอตรวจสอบ' || selectedTicket.status === 'เสร็จสิ้น') && selectedTicket.repairReport && (
                <div className="bg-emerald-50/80 border border-emerald-300 p-4 rounded-xl space-y-2.5 text-xs">
                  <div className="flex items-center justify-between font-bold text-emerald-950">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      รายงานผลการซ่อมแซมที่ส่งแล้ว
                    </span>
                    <span className="text-emerald-700 font-mono">
                      {selectedTicket.repairReport.submittedAt}
                    </span>
                  </div>

                  <p className="text-emerald-900 bg-white/90 p-2.5 rounded-lg border border-emerald-200 leading-relaxed">
                    <span className="font-semibold text-slate-800">รายละเอียดที่บันทึก: </span>
                    {selectedTicket.repairReport.repairDescription}
                  </p>

                  {selectedTicket.repairReport.spareParts && selectedTicket.repairReport.spareParts.length > 0 && (
                    <div className="space-y-1 pt-1">
                      <span className="font-semibold text-emerald-950 block">รายการอะไหล่ที่ใช้:</span>
                      {selectedTicket.repairReport.spareParts.map((p, idx) => (
                        <div key={idx} className="flex justify-between text-[11px] bg-white/80 px-2 py-1 rounded border border-emerald-100">
                          <span>{p.name} x{p.quantity}</span>
                          <span className="font-mono font-medium">{(p.quantity * p.unitPrice).toLocaleString()} ฿</span>
                        </div>
                      ))}
                      <div className="flex justify-between text-xs font-bold text-emerald-950 pt-1">
                        <span>ยอดรวมค่าใช้จ่ายทั้งหมด:</span>
                        <span>{selectedTicket.repairReport.totalCost.toLocaleString()} บาท</span>
                      </div>
                    </div>
                  )}

                  {/* After photo preview if exists */}
                  {selectedTicket.repairReport.afterPhotoUrl && (
                    <div className="pt-1.5">
                      <span className="font-semibold text-emerald-950 block mb-1">รูปถ่ายหลังซ่อมเสร็จ:</span>
                      <img
                        src={selectedTicket.repairReport.afterPhotoUrl}
                        alt="รูปหลังซ่อม"
                        className="w-full max-h-48 object-cover rounded-lg border border-emerald-200"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Step 1: Action - รับงาน if status is not 'กำลังดำเนินการ' or later */}
              {(selectedTicket.status === 'ส่งเรื่องแล้ว' || selectedTicket.status === 'รับเรื่องแล้ว') && (
                <div className="bg-amber-50 border border-amber-300 p-4 rounded-xl text-center space-y-2.5">
                  <p className="text-xs font-semibold text-amber-900">
                    ขั้นตอนที่ 1: กดรับงานเพื่อเปลี่ยนสถานะเป็น "กำลังดำเนินการ"
                  </p>
                  <button
                    type="button"
                    onClick={() => handleAcceptJob(selectedTicket)}
                    className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Wrench className="w-4 h-4" />
                    <span>[ กดรับงานซ่อม (เริ่มงาน) ]</span>
                  </button>
                </div>
              )}

              {/* Step 2: Repair Logging Form (Technician Workflow) */}
              {(selectedTicket.status === 'กำลังดำเนินการ' || selectedTicket.status === 'ส่งเรื่องแล้ว' || selectedTicket.status === 'รับเรื่องแล้ว') && (
              <form onSubmit={handleSubmitWork} className="space-y-4">
                <div className="border-t border-slate-200 pt-3">
                  <h4 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                    <Wrench className="w-4 h-4 text-slate-700" />
                    <span>บันทึกรายละเอียดการซ่อม</span>
                  </h4>
                  <p className="text-xs text-slate-500 mb-2">
                    ระบุสิ่งที่ได้ตรวจเช็ค วิธีแก้ไข และผลการทดสอบ
                  </p>
                  <textarea
                    rows={3}
                    value={repairDescription}
                    onChange={(e) => setRepairDescription(e.target.value)}
                    placeholder="เช่น ตรวจเช็คน้ำยาแอร์ ล้างฟิลเตอร์ เปลี่ยนคาปาซิเตอร์ ทดสอบความเย็น 24 องศา ปกติ"
                    className="w-full p-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-black resize-none"
                    required
                  />
                </div>

                {/* Spare Parts Logging (บันทึกอะไหล่และค่าใช้จ่าย) */}
                <div className="border-t border-slate-200 pt-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900">
                      รายการอะไหล่และอุปกรณ์ที่ใช้
                    </h4>
                    <span className="text-xs text-emerald-700 font-semibold">
                      รวม: {calculateTotalCost().toLocaleString()} บาท
                    </span>
                  </div>

                  {/* Add Part Sub-form */}
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-2">
                    <div className="text-xs font-medium text-slate-700">เพิ่มอะไหล่ / ค่าแรง / อุปกรณ์:</div>
                    <div className="grid grid-cols-12 gap-1.5">
                      <input
                        type="text"
                        placeholder="ชื่ออะไหล่ / อุปกรณ์"
                        value={newPartName}
                        onChange={(e) => setNewPartName(e.target.value)}
                        className="col-span-6 px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                      />
                      <input
                        type="number"
                        min="1"
                        placeholder="จน."
                        value={newPartQty}
                        onChange={(e) => setNewPartQty(Math.max(1, parseInt(e.target.value) || 1))}
                        className="col-span-2 px-1.5 py-1 text-xs text-center border border-slate-300 rounded-lg bg-white"
                      />
                      <input
                        type="number"
                        min="0"
                        placeholder="ราคา/หน่วย"
                        value={newPartPrice || ''}
                        onChange={(e) => setNewPartPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="col-span-3 px-1.5 py-1 text-xs text-right border border-slate-300 rounded-lg bg-white"
                      />
                      <button
                        type="button"
                        onClick={handleAddSparePart}
                        className="col-span-1 bg-slate-900 hover:bg-black text-white rounded-lg flex items-center justify-center"
                        title="เพิ่ม"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Spare Parts List */}
                  {spareParts.length > 0 ? (
                    <div className="space-y-1.5">
                      {spareParts.map((part) => (
                        <div
                          key={part.id}
                          className="flex items-center justify-between text-xs bg-white p-2 rounded-lg border border-slate-200"
                        >
                          <div className="flex-1">
                            <span className="font-medium text-slate-900">{part.name}</span>
                            <span className="text-slate-500 ml-2">
                              x{part.quantity} (@{part.unitPrice} บ.)
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900">
                              {(part.quantity * part.unitPrice).toLocaleString()} ฿
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveSparePart(part.id)}
                              className="text-red-500 hover:text-red-700 p-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 text-center py-1">
                      (ไม่มีการใช้อะไหล่ หรือยังไม่ได้เพิ่มรายการ)
                    </p>
                  )}
                </div>

                {/* Photos Before & After (แนบรูปก่อนซ่อมและหลังซ่อม) */}
                <div className="border-t border-slate-200 pt-3 space-y-3">
                  <h4 className="text-sm font-bold text-slate-900">
                    รูปภาพก่อนซ่อม และ หลังซ่อม
                  </h4>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {/* Before Photo */}
                    <div className="space-y-1">
                      <span className="text-slate-700 font-medium block">📷 รูปก่อนซ่อม:</span>
                      {beforePhotoUrl ? (
                        <div className="relative border border-slate-300 rounded-lg overflow-hidden h-24">
                          <img
                            src={beforePhotoUrl}
                            alt="ก่อนซ่อม"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <button
                            type="button"
                            onClick={() => setBeforePhotoUrl('')}
                            className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="border border-dashed border-slate-300 rounded-lg p-2 text-center h-24 flex flex-col items-center justify-center">
                          <span className="text-[10px] text-slate-500 mb-1">เลือกภาพก่อนซ่อม</span>
                          <button
                            type="button"
                            onClick={() => setBeforePhotoUrl(SAMPLE_BEFORE_PHOTOS[0].url)}
                            className="text-[10px] bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded text-slate-700"
                          >
                            + ใช้รูปตัวอย่าง
                          </button>
                        </div>
                      )}
                    </div>

                    {/* After Photo */}
                    <div className="space-y-1">
                      <span className="text-slate-700 font-medium block">📷 รูปหลังซ่อมเสร็จ:</span>
                      {afterPhotoUrl ? (
                        <div className="relative border border-slate-300 rounded-lg overflow-hidden h-24">
                          <img
                            src={afterPhotoUrl}
                            alt="หลังซ่อม"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <button
                            type="button"
                            onClick={() => setAfterPhotoUrl('')}
                            className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="border border-dashed border-slate-300 rounded-lg p-2 text-center h-24 flex flex-col items-center justify-center">
                          <span className="text-[10px] text-slate-500 mb-1">เลือกภาพหลังซ่อม</span>
                          <button
                            type="button"
                            onClick={() => setAfterPhotoUrl(SAMPLE_AFTER_PHOTOS[0].url)}
                            className="text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded"
                          >
                            + ใช้รูปตัวอย่าง
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Submit Job Button [ ส่งงาน ] */}
                <div className="border-t border-slate-200 pt-4 space-y-2">
                  <button
                    type="submit"
                    disabled={isSubmittingReport}
                    className="w-full py-3 px-4 bg-slate-900 hover:bg-black text-white font-medium text-sm rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmittingReport ? 'กำลังส่งงาน...' : '[ ส่งงาน (เปลี่ยนเป็น "รอตรวจสอบ") ]'}</span>
                  </button>

                  <p className="text-[11px] text-slate-500 text-center">
                    * เมื่อกดส่งงาน สถานะจะเปลี่ยนเป็น "รอตรวจสอบ" เพื่อให้เจ้าหน้าที่อาคารสถานที่ตรวจรับงานและปิดงาน
                  </p>
                </div>
              </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
