import React, { useState } from 'react';
import { Ticket, TicketStatus, User, SatisfactionRating } from '../types';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  User as UserIcon,
  Phone,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle,
  X,
  Star,
  Check,
  Wrench,
  ThumbsUp,
  Image as ImageIcon
} from 'lucide-react';

interface TrackingViewProps {
  ticket: Ticket;
  currentUser: User;
  onBack: () => void;
  onViewHistory: () => void;
  onCancelTicket?: (ticketId: string) => void;
  onUpdateTicket?: (updatedTicket: Ticket) => void;
}

export const TrackingView: React.FC<TrackingViewProps> = ({
  ticket,
  currentUser,
  onBack,
  onViewHistory,
  onCancelTicket,
  onUpdateTicket,
}) => {
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState(ticket.title);
  const [editDescription, setEditDescription] = useState(ticket.description);
  const [editRoom, setEditRoom] = useState(ticket.room);

  // Satisfaction evaluation form state
  const [starRating, setStarRating] = useState<number>(ticket.satisfaction?.score || 5);
  const [selectedTags, setSelectedTags] = useState<string[]>(ticket.satisfaction?.tags || ['ซ่อมเรียบร้อย', 'ช่างมาตรงเวลา']);
  const [ratingComment, setRatingComment] = useState<string>(ticket.satisfaction?.comment || '');
  const [isRatingSaved, setIsRatingSaved] = useState(!!ticket.satisfaction);
  const [ratingToast, setRatingToast] = useState(false);

  const SATISFACTION_TAG_OPTIONS = [
    'ช่างมาตรงเวลา',
    'ซ่อมเรียบร้อย',
    'พูดจาสุภาพ',
    'แก้ปัญหาตรงจุด',
    'รวดเร็วทันใจ',
    'ให้คำแนะนำดี',
  ];

  const handleToggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSaveSatisfaction = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    const timestamp = `${now.getDate()} ${thaiMonths[now.getMonth()]} ${now.getFullYear() + 543} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const ratingObj: SatisfactionRating = {
      score: starRating,
      tags: selectedTags,
      comment: ratingComment.trim(),
      ratedAt: timestamp,
      ratedBy: currentUser.name,
    };

    const updated: Ticket = {
      ...ticket,
      satisfaction: ratingObj,
      updatedAt: timestamp,
      history: [
        ...ticket.history,
        {
          status: ticket.status,
          timestamp: timestamp,
          note: `นักศึกษา ${currentUser.name} ประเมินความพึงพอใจ (${starRating} ดาว)`,
          updatedBy: currentUser.name,
        },
      ],
    };

    if (onUpdateTicket) {
      onUpdateTicket(updated);
    }
    setIsRatingSaved(true);
    setRatingToast(true);
    setTimeout(() => setRatingToast(false), 3000);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim() || !editDescription.trim()) return;

    const now = new Date();
    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    const timestamp = `${now.getDate()} ${thaiMonths[now.getMonth()]} ${now.getFullYear() + 543} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const updated: Ticket = {
      ...ticket,
      title: editTitle.trim(),
      description: editDescription.trim(),
      room: editRoom.trim(),
      updatedAt: timestamp,
      history: [
        ...ticket.history,
        {
          status: ticket.status,
          timestamp: timestamp,
          note: 'นักศึกษาแก้ไขรายละเอียดข้อมูลแจ้งซ่อม',
          updatedBy: currentUser.name,
        },
      ],
    };

    if (onUpdateTicket) {
      onUpdateTicket(updated);
    }
    setShowEditModal(false);
  };

  // Helper to determine active/completed state of vertical timeline steps
  const getStepStatus = (stepIndex: number): 'current' | 'completed' | 'upcoming' => {
    const statusWeight: { [key in TicketStatus]: number } = {
      'ส่งเรื่องแล้ว': 1,
      'รับเรื่องแล้ว': 2,
      'กำลังดำเนินการ': 3,
      'รอตรวจสอบ': 3.5,
      'เสร็จสิ้น': 4,
      'ยกเลิก': 0,
    };

    const currentWeight = statusWeight[ticket.status] || 0;

    if (currentWeight === 0) return 'upcoming'; // Cancelled
    if (currentWeight > stepIndex) return 'completed';
    if (Math.floor(currentWeight) === stepIndex || (stepIndex === 3 && currentWeight === 3.5)) return 'current';
    return 'upcoming';
  };

  const isStudent = currentUser.role === 'student';
  const canModify = isStudent && (ticket.status === 'ส่งเรื่องแล้ว');

  return (
    <div className="w-full max-w-md mx-auto min-h-screen bg-[#ffffff] text-[#111827] px-6 py-6 pb-28">
      {/* Header (04_Tracking.png) */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            id="tracking-back-button"
            onClick={onBack}
            className="p-1 -ml-1 text-slate-800 hover:text-black cursor-pointer"
            aria-label="ย้อนกลับ"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            ติดตามสถานะ
          </h1>
        </div>

        {/* [ ดูประวัติการแจ้งซ่อม ] Button */}
        <button
          type="button"
          id="tracking-history-link-button"
          onClick={onViewHistory}
          className="text-sm font-medium text-slate-800 hover:text-black py-1 cursor-pointer transition-colors"
        >
          [ ดูประวัติการแจ้งซ่อม ]
        </button>
      </div>

      {ratingToast && (
        <div className="mb-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs px-3 py-2 rounded-xl flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>บันทึกการประเมินความพึงพอใจสำเร็จ ขอบคุณสำหรับข้อเสนอแนะ!</span>
        </div>
      )}

      {/* Ticket Details Summary Card */}
      <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200 mb-6 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-slate-900 tracking-wide">
              {ticket.id}
            </span>
            <span className="text-xs bg-slate-200 text-slate-800 px-2 py-0.5 rounded font-medium">
              {ticket.category}
            </span>
          </div>

          <span
            className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
              ticket.urgency === 'สูง'
                ? 'bg-red-100 text-red-800'
                : ticket.urgency === 'ปานกลาง'
                ? 'bg-amber-100 text-amber-800'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            เร่งด่วน: {ticket.urgency}
          </span>
        </div>

        <div className="text-lg font-bold text-slate-900">
          {ticket.title}
        </div>

        <p className="text-xs text-slate-600 leading-relaxed bg-white p-2.5 rounded-xl border border-slate-200">
          {ticket.description}
        </p>

        <div className="text-xs text-slate-600 space-y-1 pt-1">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{ticket.building} {ticket.floor} {ticket.room}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>แจ้งเมื่อ: {ticket.createdAt}</span>
          </div>
          {ticket.assignee && (
            <div className="flex items-center gap-1.5 font-medium text-slate-800">
              <UserIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>ผู้รับผิดชอบ: {ticket.assignee} {ticket.technicianPhone ? `(${ticket.technicianPhone})` : ''}</span>
            </div>
          )}
        </div>

        {ticket.imageUrl && (
          <div className="pt-2">
            <span className="text-[11px] text-slate-500 block mb-1">รูปถ่ายปัญหา:</span>
            <img
              src={ticket.imageUrl}
              alt="รูปปัญหา"
              className="w-full h-36 object-cover rounded-xl border border-slate-300 shadow-2xs"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        {/* Student Edit / Cancel Action Buttons if 'ส่งเรื่องแล้ว' */}
        {canModify && (
          <div className="pt-2 border-t border-slate-200/80 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowEditModal(true)}
              className="text-xs text-slate-700 hover:text-black font-medium py-1 px-2.5 rounded-lg border border-slate-300 hover:bg-slate-100 flex items-center gap-1"
            >
              <Edit2 className="w-3 h-3" />
              แก้ไข
            </button>
            <button
              type="button"
              onClick={() => setShowCancelModal(true)}
              className="text-xs text-red-600 hover:text-red-800 font-medium py-1 px-2.5 rounded-lg border border-red-200 hover:bg-red-50 flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              ยกเลิกคำร้อง
            </button>
          </div>
        )}
      </div>

      {/* Vertical Status Timeline (Exact 04_Tracking.png Layout with Downward Arrows) */}
      <div className="space-y-3 py-2">
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          ขั้นตอนการดำเนินงาน
        </h2>

        {/* Step 1: ส่งเรื่องแล้ว */}
        <div className="flex flex-col items-center">
          <div
            className={`w-full py-3 px-4 rounded-xl border text-center text-lg font-medium transition-all ${
              getStepStatus(1) === 'current'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : getStepStatus(1) === 'completed'
                ? 'bg-slate-100 text-slate-800 border-slate-300 line-through text-slate-500'
                : 'bg-white text-slate-400 border-slate-200'
            }`}
          >
            {getStepStatus(1) === 'completed' ? '✓ 1. ส่งเรื่องแล้ว' : '1. ส่งเรื่องแล้ว'}
          </div>
          <div className="py-2 text-2xl font-bold text-slate-800 select-none">
            ↓
          </div>
        </div>

        {/* Step 2: รับเรื่องแล้ว */}
        <div className="flex flex-col items-center">
          <div
            className={`w-full py-3 px-4 rounded-xl border text-center text-lg font-medium transition-all ${
              getStepStatus(2) === 'current'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : getStepStatus(2) === 'completed'
                ? 'bg-slate-100 text-slate-800 border-slate-300'
                : 'bg-white text-slate-400 border-slate-200'
            }`}
          >
            {getStepStatus(2) === 'completed' ? '✓ 2. รับเรื่องแล้ว' : '2. รับเรื่องแล้ว'}
          </div>
          <div className="py-2 text-2xl font-bold text-slate-800 select-none">
            ↓
          </div>
        </div>

        {/* Step 3: กำลังดำเนินการ */}
        <div className="flex flex-col items-center">
          <div
            className={`w-full py-3 px-4 rounded-xl border text-center text-lg font-medium transition-all ${
              getStepStatus(3) === 'current'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : getStepStatus(3) === 'completed'
                ? 'bg-slate-100 text-slate-800 border-slate-300'
                : 'bg-white text-slate-400 border-slate-200'
            }`}
          >
            {ticket.status === 'รอตรวจสอบ'
              ? '3. กำลังดำเนินการ (ช่างส่งงาน รอตรวจ)'
              : getStepStatus(3) === 'completed'
              ? '✓ 3. กำลังดำเนินการ'
              : '3. กำลังดำเนินการ'}
          </div>
          <div className="py-2 text-2xl font-bold text-slate-800 select-none">
            ↓
          </div>
        </div>

        {/* Step 4: เสร็จสิ้น */}
        <div className="flex flex-col items-center">
          <div
            className={`w-full py-3 px-4 rounded-xl border text-center text-lg font-medium transition-all ${
              getStepStatus(4) === 'current' || ticket.status === 'เสร็จสิ้น'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white text-slate-400 border-slate-200'
            }`}
          >
            {ticket.status === 'เสร็จสิ้น' ? '✓ 4. เสร็จสิ้น' : '4. เสร็จสิ้น'}
          </div>
        </div>
      </div>

      {/* Repair Report Summary Section (If Technician Submitted Work) */}
      {ticket.repairReport && (
        <div className="mt-6 bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 text-xs">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
            <Wrench className="w-4 h-4 text-blue-600" />
            รายงานการซ่อมจากช่าง ({ticket.repairReport.technicianName})
          </h3>

          <p className="text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">
            {ticket.repairReport.repairDescription}
          </p>

          {ticket.repairReport.spareParts && ticket.repairReport.spareParts.length > 0 && (
            <div className="space-y-1">
              <span className="text-slate-500 font-medium">รายการอะไหล่ที่ใช้:</span>
              {ticket.repairReport.spareParts.map((p) => (
                <div key={p.id} className="flex justify-between bg-white px-2 py-1 rounded border border-slate-200">
                  <span>{p.name} x{p.quantity}</span>
                  <span className="font-semibold">{(p.quantity * p.unitPrice).toLocaleString()} บาท</span>
                </div>
              ))}
            </div>
          )}

          {ticket.repairReport.afterPhotoUrl && (
            <div className="pt-1">
              <span className="text-slate-500 font-medium block mb-1">รูปถ่ายหลังซ่อมเสร็จ:</span>
              <img
                src={ticket.repairReport.afterPhotoUrl}
                alt="หลังซ่อม"
                className="w-full h-32 object-cover rounded-xl border border-slate-300"
                referrerPolicy="no-referrer"
              />
            </div>
          )}
        </div>
      )}

      {/* Student Satisfaction Rating Section (ประเมินความพึงพอใจ) */}
      {ticket.status === 'เสร็จสิ้น' && (
        <div className="mt-6 bg-amber-50/60 border border-amber-300 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <ThumbsUp className="w-4 h-4 text-amber-600" />
              ประเมินความพึงพอใจการให้บริการ
            </h3>
            {isRatingSaved && (
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-medium">
                ประเมินแล้ว
              </span>
            )}
          </div>

          <form onSubmit={handleSaveSatisfaction} className="space-y-3">
            {/* Star selector */}
            <div className="flex items-center justify-center gap-2 py-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setStarRating(star)}
                  className="p-1 cursor-pointer transition-transform hover:scale-110 active:scale-95"
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= starRating
                        ? 'text-amber-500 fill-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>

            <p className="text-center text-xs font-semibold text-amber-900">
              {starRating === 5 ? '⭐⭐⭐⭐⭐ ดีเยี่ยมมาก' :
               starRating === 4 ? '⭐⭐⭐⭐ ดีมาก' :
               starRating === 3 ? '⭐⭐⭐ ปานกลาง' :
               starRating === 2 ? '⭐⭐ ควรปรับปรุง' : '⭐ ไม่พอใจ'}
            </p>

            {/* Satisfaction Tags */}
            <div className="space-y-1">
              <span className="text-xs text-slate-600 block">จุดเด่นที่ประทับใจ:</span>
              <div className="flex flex-wrap gap-1.5">
                {SATISFACTION_TAG_OPTIONS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleTag(tag)}
                    className={`text-xs px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                      selectedTags.includes(tag)
                        ? 'bg-amber-500 text-white border-amber-500 font-medium'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {selectedTags.includes(tag) ? '✓ ' : '+ '} {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Comment Textarea */}
            <div>
              <textarea
                rows={2}
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                placeholder="ข้อเสนอแนะเพิ่มเติมสำหรับทีมงานช่าง..."
                className="w-full p-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-amber-500 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 px-4 bg-slate-900 hover:bg-black text-white text-xs font-medium rounded-xl shadow-xs cursor-pointer transition-all"
            >
              {isRatingSaved ? '[ อัปเดตการประเมิน ]' : '[ ส่งการประเมินความพึงพอใจ ]'}
            </button>
          </form>
        </div>
      )}

      {/* Modal: Edit Ticket */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-slate-900 text-base">แก้ไขข้อมูลแจ้งซ่อม</h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-medium mb-1">หัวข้อปัญหา:</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">รายละเอียด:</label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">ห้อง / บริเวณ:</label>
                <input
                  type="text"
                  value={editRoom}
                  onChange={(e) => setEditRoom(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-slate-900 hover:bg-black text-white font-medium rounded-xl"
                >
                  บันทึก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Confirm Cancel */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 border border-slate-200 space-y-4 text-center">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
            <h3 className="font-bold text-slate-900 text-base">ต้องการยกเลิกคำร้องนี้หรือไม่?</h3>
            <p className="text-xs text-slate-500">
              เมื่อยกเลิกแล้ว คำร้องนี้จะถูกเปลี่ยนสถานะเป็น "ยกเลิก"
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="flex-1 py-2 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
              >
                ไม่ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onCancelTicket) onCancelTicket(ticket.id);
                  setShowCancelModal(false);
                }}
                className="flex-1 py-2 text-xs bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl"
              >
                ยืนยันยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
