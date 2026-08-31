import React, { useState } from 'react';
import { User, Role } from '../types';
import {
  User as UserIcon,
  Shield,
  GraduationCap,
  Wrench,
  Building2,
  Phone,
  LogOut,
  RefreshCw,
  Check,
  Info
} from 'lucide-react';

interface ProfileViewProps {
  currentUser: User;
  onSwitchRole: (targetRole: Role) => void;
  onLogout: () => void;
  onResetData: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  onSwitchRole,
  onLogout,
  onResetData,
}) => {
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleReset = () => {
    if (window.confirm('คุณต้องการรีเซ็ตข้อมูลตัวอย่างกลับเป็นค่าเริ่มต้นหรือไม่?')) {
      onResetData();
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 2500);
    }
  };

  const getRoleBadge = (role: Role) => {
    switch (role) {
      case 'technician':
        return { label: 'ช่างซ่อมบำรุง', icon: '🔧', color: 'bg-blue-100 text-blue-800' };
      case 'staff':
      case 'admin':
        return { label: 'เจ้าหน้าที่อาคารสถานที่', icon: '👮', color: 'bg-amber-100 text-amber-900' };
      default:
        return { label: 'นักศึกษา', icon: '👨‍🎓', color: 'bg-slate-100 text-slate-800' };
    }
  };

  const badge = getRoleBadge(currentUser.role);

  return (
    <div className="w-full max-w-md mx-auto min-h-screen bg-[#ffffff] text-[#111827] px-6 py-6 pb-28">
      <h1 className="text-2xl font-bold text-slate-900 mb-6 tracking-tight">
        โปรไฟล์ผู้ใช้งาน
      </h1>

      {resetSuccess && (
        <div className="mb-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs px-3 py-2 rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>รีเซ็ตข้อมูลตัวอย่างกลับเป็นค่าเริ่มต้นเรียบร้อยแล้ว</span>
        </div>
      )}

      {/* User Card */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 mb-6 space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-full bg-slate-200 flex items-center justify-center text-2xl font-semibold border border-slate-300">
            {badge.icon}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">{currentUser.name}</h2>
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium inline-block mt-0.5 ${badge.color}`}>
              {badge.label}
            </span>
            {currentUser.studentId && (
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                รหัสนักศึกษา: {currentUser.studentId}
              </p>
            )}
            {currentUser.specialty && (
              <p className="text-xs text-slate-600 font-medium mt-0.5">
                ความเชี่ยวชาญ: {currentUser.specialty}
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-slate-200 pt-3 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">สังกัด / แผนก:</span>
            <span className="text-slate-800 font-medium text-right max-w-[220px]">
              {currentUser.department || 'วิทยาลัยอาชีวศึกษา'}
            </span>
          </div>
          {currentUser.phone && (
            <div className="flex justify-between">
              <span className="text-slate-500">เบอร์ติดต่อ:</span>
              <span className="text-slate-800 font-medium">{currentUser.phone}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-500">สถานะระบบ:</span>
            <span className="text-emerald-700 font-medium flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              พร้อมใช้งาน (Online)
            </span>
          </div>
        </div>
      </div>

      {/* Quick 3-Way Role Switcher for Seamless Evaluation */}
      <div className="space-y-3 mb-6">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          สลับมุมมองเพื่อทดสอบระบบ (3-Role Switcher)
        </h3>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => onSwitchRole('student')}
            className={`p-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
              currentUser.role === 'student'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <GraduationCap className="w-5 h-5" />
            <span>นักศึกษา</span>
          </button>

          <button
            type="button"
            onClick={() => onSwitchRole('staff')}
            className={`p-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
              currentUser.role === 'staff' || currentUser.role === 'admin'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Shield className="w-5 h-5" />
            <span>เจ้าหน้าที่</span>
          </button>

          <button
            type="button"
            onClick={() => onSwitchRole('technician')}
            className={`p-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
              currentUser.role === 'technician'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Wrench className="w-5 h-5" />
            <span>ช่างซ่อม</span>
          </button>
        </div>
      </div>

      {/* College Info */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 space-y-2.5 text-xs text-slate-700">
        <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
          <Building2 className="w-4 h-4 text-slate-700" />
          งานอาคารสถานที่และซ่อมบำรุง
        </h3>
        <p className="text-slate-600 leading-relaxed">
          เวลาทำการ: วันจันทร์ - ศุกร์ เวลา 08:30 - 16:30 น.<br />
          ฝ่ายซ่อมบำรุงระบบ ไฟฟ้า ประปา แอร์ และโสตทัศนูปกรณ์
        </p>
        <div className="pt-1 flex items-center gap-2 text-slate-900 font-medium">
          <Phone className="w-3.5 h-3.5 text-slate-500" />
          <span>สายด่วนแจ้งเหตุ: 02-123-4567 ต่อ 108</span>
        </div>
      </div>

      {/* Danger Zone / Reset */}
      <div className="space-y-2.5 pt-2">
        <button
          type="button"
          onClick={handleReset}
          className="w-full py-2.5 px-4 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          รีเซ็ตข้อมูลตัวอย่างทั้งหมด (Reset Demo Data)
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="w-full py-2.5 px-4 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          ออกจากระบบ (Logout)
        </button>
      </div>
    </div>
  );
};
