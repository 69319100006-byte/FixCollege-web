import React, { useState } from 'react';
import { ProblemCategory, UrgencyLevel, Ticket, User } from '../types';
import { CATEGORIES, BUILDINGS, FLOORS } from '../data/mockData';
import { ArrowLeft, Camera, X, Check, Image as ImageIcon, UploadCloud } from 'lucide-react';

interface ReportViewProps {
  currentUser: User;
  onBack: () => void;
  onSubmitSuccess: (newTicket: Ticket) => void;
  existingTickets: Ticket[];
}

export const ReportView: React.FC<ReportViewProps> = ({
  currentUser,
  onBack,
  onSubmitSuccess,
  existingTickets,
}) => {
  const [category, setCategory] = useState<ProblemCategory | ''>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [building, setBuilding] = useState('');
  const [floor, setFloor] = useState('');
  const [room, setRoom] = useState('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('ปานกลาง');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imagePreviewName, setImagePreviewName] = useState<string>('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Suggested preset photos for easy testing
  const SAMPLE_PHOTOS = [
    { label: 'แอร์มีปัญหา', url: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80' },
    { label: 'หลอดไฟเสีย', url: 'https://images.unsplash.com/photo-1550985616-10810253b84d?auto=format&fit=crop&w=600&q=80' },
    { label: 'ก๊อกน้ำรั่ว', url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80' },
    { label: 'เก้าอี้ชำรุด', url: 'https://images.unsplash.com/photo-1580481077197-9844f24c30c3?auto=format&fit=crop&w=600&q=80' },
    { label: 'สายแลนหลุด', url: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80' },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          setImageUrl(uploadEvent.target.result as string);
          setImagePreviewName(file.name);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCategorySelect = (selectedCat: ProblemCategory) => {
    setCategory(selectedCat);
    // Suggest quick title if empty
    if (!title) {
      if (selectedCat === 'เครื่องปรับอากาศ') setTitle('แอร์ไม่เย็น / เสียงดัง');
      else if (selectedCat === 'ไฟฟ้า') setTitle('ไฟกระพริบ / หลอดไฟเสีย');
      else if (selectedCat === 'ประปา') setTitle('ก๊อกน้ำรั่ว / ท่อน้ำตัน');
      else if (selectedCat === 'คอมพิวเตอร์') setTitle('คอมพิวเตอร์เปิดไม่ติด');
      else if (selectedCat === 'อินเทอร์เน็ต') setTitle('Wi-Fi สัญญาณอ่อน / เชื่อมต่อไม่ได้');
      else if (selectedCat === 'โต๊ะ/เก้าอี้') setTitle('โต๊ะเก้าอี้ชำรุด');
      else if (selectedCat === 'ห้องน้ำ') setTitle('ชักโครกกดไม่ลง / ประตูล็อคไม่ได้');
    }
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!category) newErrors.category = 'กรุณาเลือกประเภทปัญหา';
    if (!title.trim()) newErrors.title = 'กรุณากรอกหัวข้อปัญหา';
    if (!description.trim()) newErrors.description = 'กรุณากรอกรายละเอียดปัญหา';
    if (!building) newErrors.building = 'กรุณาเลือกอาคาร';
    if (!floor) newErrors.floor = 'กรุณาเลือกชั้น';
    if (!room.trim()) newErrors.room = 'กรุณากรอกห้องหรือจุดที่พบปัญหา';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    // Generate new FC-ID
    const nextNum = existingTickets.length + 1;
    const formattedId = `FC-${String(nextNum).padStart(3, '0')}`;

    const now = new Date();
    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    const timestamp = `${now.getDate()} ${thaiMonths[now.getMonth()]} ${now.getFullYear() + 543} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newTicket: Ticket = {
      id: formattedId,
      ticketId: formattedId,
      studentId: currentUser.studentId || currentUser.id || '65000001',
      category: category as ProblemCategory,
      title: title.trim(),
      description: description.trim(),
      building: building.split(' ')[0] + ' ' + (building.split(' ')[1] || ''),
      floor: floor,
      room: room.trim(),
      urgency: urgency,
      priority: urgency,
      status: 'ส่งเรื่องแล้ว',
      technicianId: '',
      assignee: 'รอมอบหมายช่าง',
      reporterId: currentUser.studentId || currentUser.id || '65000001',
      reporterName: currentUser.name || 'นักศึกษา',
      createdAt: timestamp,
      updatedAt: timestamp,
      completedAt: '',
      imageUrl: imageUrl || undefined,
      history: [
        {
          status: 'ส่งเรื่องแล้ว',
          timestamp: timestamp,
          note: 'นักศึกษาส่งคำร้องแจ้งซ่อมผ่าน FixCollege',
        },
      ],
    };

    setTimeout(() => {
      setIsSubmitting(false);
      setShowSuccessToast(true);
      setTimeout(() => {
        onSubmitSuccess(newTicket);
      }, 700);
    }, 400);
  };

  return (
    <div className="w-full max-w-md mx-auto min-h-screen bg-[#ffffff] text-[#111827] px-6 py-6 pb-28">
      {/* Header with Back Button (03_Report.png) */}
      <div className="flex items-center gap-3 mb-6">
        <button
          type="button"
          id="report-back-button"
          onClick={onBack}
          className="p-1 -ml-1 text-slate-800 hover:text-black cursor-pointer"
          aria-label="ย้อนกลับ"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          แจ้งปัญหา
        </h1>
      </div>

      {showSuccessToast && (
        <div className="mb-4 bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-3 animate-fade-in">
          <Check className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <p className="font-semibold text-sm">ส่งเรื่องสำเร็จ!</p>
            <p className="text-xs">กำลังนำคุณไปยังหน้าติดตามสถานะ...</p>
          </div>
        </div>
      )}

      {/* Form (Matching Figma 03_Report.png) */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. ประเภทปัญหา */}
        <div className="space-y-1.5">
          <label className="block text-center text-lg font-medium text-slate-800">
            ประเภทปัญหา
          </label>
          <div className="relative">
            <div className="flex items-center justify-center">
              <span className="text-xl font-light text-slate-700 select-none mr-1">[</span>
              <select
                id="report-category-select"
                value={category}
                onChange={(e) => handleCategorySelect(e.target.value as ProblemCategory)}
                className="w-full py-1 text-center text-lg text-slate-900 bg-transparent border-b border-slate-700 focus:outline-none cursor-pointer appearance-none"
              >
                <option value="">เลือกประเภท ▼</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <span className="text-xl font-light text-slate-700 select-none ml-1">]</span>
            </div>
            {errors.category && (
              <p className="text-center text-xs text-red-500 mt-1">{errors.category}</p>
            )}
          </div>
        </div>

        {/* 2. หัวข้อปัญหา */}
        <div className="space-y-1.5">
          <label className="block text-center text-lg font-medium text-slate-800">
            หัวข้อปัญหา
          </label>
          <div className="flex items-center">
            <span className="text-xl font-light text-slate-700 select-none mr-1.5">[</span>
            <input
              type="text"
              id="report-title-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น แอร์ไม่เย็น, หลอดไฟเสีย"
              className="w-full py-1 text-center text-base text-slate-900 border-b border-slate-700 bg-transparent focus:outline-none focus:border-black"
            />
            <span className="text-xl font-light text-slate-700 select-none ml-1.5">]</span>
          </div>
          {errors.title && (
            <p className="text-center text-xs text-red-500 mt-1">{errors.title}</p>
          )}
        </div>

        {/* 3. รายละเอียด */}
        <div className="space-y-1.5">
          <label className="block text-center text-lg font-medium text-slate-800">
            รายละเอียด
          </label>
          <div className="flex items-center">
            <span className="text-xl font-light text-slate-700 select-none mr-1.5">[</span>
            <textarea
              id="report-description-input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ระบุอาการหรือรายละเอียดเพิ่มเติม"
              className="w-full py-1 text-center text-base text-slate-900 border-b border-slate-700 bg-transparent focus:outline-none focus:border-black resize-none"
            />
            <span className="text-xl font-light text-slate-700 select-none ml-1.5">]</span>
          </div>
          {errors.description && (
            <p className="text-center text-xs text-red-500 mt-1">{errors.description}</p>
          )}
        </div>

        {/* 4. อาคาร */}
        <div className="space-y-1.5">
          <label className="block text-center text-lg font-medium text-slate-800">
            อาคาร
          </label>
          <div className="flex items-center justify-center">
            <span className="text-xl font-light text-slate-700 select-none mr-1">[</span>
            <select
              id="report-building-select"
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              className="w-full py-1 text-center text-base text-slate-900 bg-transparent border-b border-slate-700 focus:outline-none cursor-pointer appearance-none"
            >
              <option value="">เลือกอาคาร ▼</option>
              {BUILDINGS.map((bldg) => (
                <option key={bldg} value={bldg}>
                  {bldg}
                </option>
              ))}
            </select>
            <span className="text-xl font-light text-slate-700 select-none ml-1">]</span>
          </div>
          {errors.building && (
            <p className="text-center text-xs text-red-500 mt-1">{errors.building}</p>
          )}
        </div>

        {/* 5. ชั้น */}
        <div className="space-y-1.5">
          <label className="block text-center text-lg font-medium text-slate-800">
            ชั้น
          </label>
          <div className="flex items-center justify-center">
            <span className="text-xl font-light text-slate-700 select-none mr-1">[</span>
            <select
              id="report-floor-select"
              value={floor}
              onChange={(e) => setFloor(e.target.value)}
              className="w-full py-1 text-center text-base text-slate-900 bg-transparent border-b border-slate-700 focus:outline-none cursor-pointer appearance-none"
            >
              <option value="">เลือกชั้น ▼</option>
              {FLOORS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
            <span className="text-xl font-light text-slate-700 select-none ml-1">]</span>
          </div>
          {errors.floor && (
            <p className="text-center text-xs text-red-500 mt-1">{errors.floor}</p>
          )}
        </div>

        {/* 6. ห้อง */}
        <div className="space-y-1.5">
          <label className="block text-center text-lg font-medium text-slate-800">
            ห้อง
          </label>
          <div className="flex items-center">
            <span className="text-xl font-light text-slate-700 select-none mr-1.5">[</span>
            <input
              type="text"
              id="report-room-input"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="เช่น ห้อง 201, ห้องน้ำชาย"
              className="w-full py-1 text-center text-base text-slate-900 border-b border-slate-700 bg-transparent focus:outline-none focus:border-black"
            />
            <span className="text-xl font-light text-slate-700 select-none ml-1.5">]</span>
          </div>
          {errors.room && (
            <p className="text-center text-xs text-red-500 mt-1">{errors.room}</p>
          )}
        </div>

        {/* 7. แนบรูปภาพ [ 📷 แนบรูปภาพ ] */}
        <div className="space-y-2 text-center pt-2">
          <input
            type="file"
            id="image-file-input"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
          <label
            htmlFor="image-file-input"
            className="inline-flex items-center gap-2 text-lg font-medium text-slate-900 hover:text-black py-1 px-4 cursor-pointer active:scale-95 transition-transform"
          >
            <span>[ 📷 แนบรูปภาพ ]</span>
          </label>

          {/* Show image preview or fast sample selector */}
          {imageUrl ? (
            <div className="relative inline-block mt-2 border border-slate-300 rounded-xl overflow-hidden shadow-xs">
              <img
                src={imageUrl}
                alt="รูปภาพปัญหา"
                className="w-48 h-32 object-cover"
                referrerPolicy="no-referrer"
              />
              <button
                type="button"
                onClick={() => {
                  setImageUrl('');
                  setImagePreviewName('');
                }}
                className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1 hover:bg-black transition-colors"
                title="ลบรูปภาพ"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="pt-1">
              <span className="text-xs text-slate-500 block mb-1.5">หรือเลือกรูปตัวอย่างด่วน:</span>
              <div className="flex flex-wrap justify-center gap-1.5">
                {SAMPLE_PHOTOS.slice(0, 3).map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setImageUrl(item.url);
                      setImagePreviewName(item.label);
                    }}
                    className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
                  >
                    + {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 8. ความเร่งด่วน (Radio buttons: ต่ำ / ปานกลาง / สูง) */}
        <div className="space-y-2 pt-2">
          <label className="block text-left text-lg font-medium text-slate-800">
            ความเร่งด่วน
          </label>
          <div className="space-y-2 pl-2">
            {(['ต่ำ', 'ปานกลาง', 'สูง'] as UrgencyLevel[]).map((lvl) => (
              <label
                key={lvl}
                className="flex items-center gap-3 cursor-pointer text-base font-normal text-slate-800 hover:text-black"
              >
                <input
                  type="radio"
                  name="urgency"
                  value={lvl}
                  checked={urgency === lvl}
                  onChange={() => setUrgency(lvl)}
                  className="w-4 h-4 text-slate-900 border-slate-400 focus:ring-black"
                />
                <span className="flex items-center gap-2">
                  <span>{lvl}</span>
                  {lvl === 'สูง' && <span className="text-xs text-red-500 font-medium">(เร่งด่วนมาก / มีผลกระทบต่อการเรียนการสอน)</span>}
                  {lvl === 'ปานกลาง' && <span className="text-xs text-amber-600 font-normal">(ปกติ)</span>}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* 9. [ ส่งเรื่อง ] Button */}
        <div className="pt-6 text-center">
          <button
            type="submit"
            id="report-submit-button"
            disabled={isSubmitting}
            className="text-2xl font-medium text-slate-900 hover:text-black active:scale-95 transition-transform cursor-pointer py-2 px-6 disabled:opacity-50"
          >
            {isSubmitting ? '[ กำลังส่งข้อมูล... ]' : '[ ส่งเรื่อง ]'}
          </button>
        </div>
      </form>
    </div>
  );
};
