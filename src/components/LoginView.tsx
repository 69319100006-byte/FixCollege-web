import React, { useState } from 'react';
import { Role } from '../types';
import { TECHNICIANS_LIST } from '../data/mockData';
import { Wrench, Shield, GraduationCap, ArrowLeft, ArrowRight } from 'lucide-react';

interface LoginViewProps {
  onLoginSuccess: (userRole: Role, studentIdOrUsername: string, fullName?: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [activeRoleMode, setActiveRoleMode] = useState<Role>('student');
  const [reporterName, setReporterName] = useState('');
  const [studentIdOrUsername, setStudentIdOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (activeRoleMode === 'student') {
      if (!reporterName.trim()) {
        setError('กรุณากรอกชื่อผู้แจ้ง (ชื่อ-นามสกุล)');
        return;
      }
      if (!studentIdOrUsername.trim()) {
        setError('กรุณากรอกรหัสนักศึกษา');
        return;
      }
      if (!password.trim()) {
        setError('กรุณากรอกรหัสผ่าน');
        return;
      }

      // Success login as student
      onLoginSuccess('student', studentIdOrUsername.trim(), reporterName.trim());
    } else if (activeRoleMode === 'staff' || activeRoleMode === 'admin') {
      if (!studentIdOrUsername.trim()) {
        setError('กรุณากรอกชื่อผู้ใช้เจ้าหน้าที่');
        return;
      }
      if (!password.trim()) {
        setError('กรุณากรอกรหัสผ่าน');
        return;
      }

      if ((studentIdOrUsername.trim() === 'admin' && password === 'admin123') || password === '123456') {
        onLoginSuccess('staff', 'admin', reporterName.trim() || 'นายสมชาย มั่นคง');
      } else {
        setError('รหัสผ่านหรือชื่อผู้ใช้เจ้าหน้าที่ไม่ถูกต้อง (ทดลองใช้: admin / admin123)');
      }
    } else if (activeRoleMode === 'technician') {
      if (!studentIdOrUsername.trim()) {
        setError('กรุณากรอกชื่อผู้ใช้ช่างซ่อม');
        return;
      }
      if (!password.trim()) {
        setError('กรุณากรอกรหัสผ่าน');
        return;
      }

      const matchTech = TECHNICIANS_LIST.find(
        (t) => t.username === studentIdOrUsername.trim() || t.name.includes(studentIdOrUsername.trim())
      );
      if (matchTech || studentIdOrUsername.trim().startsWith('tech') || password === '123456' || password === 'tech123') {
        onLoginSuccess('technician', studentIdOrUsername.trim() || 'tech1', matchTech?.name || reporterName.trim() || 'นายสมชาย ใจดี');
      } else {
        setError('ชื่อผู้ใช้หรือรหัสผ่านช่างซ่อมไม่ถูกต้อง (ทดลองใช้: tech1 / tech123)');
      }
    }
  };

  const handleQuickFill = (role: Role, name: string, user: string, pass: string) => {
    setActiveRoleMode(role);
    setReporterName(name);
    setStudentIdOrUsername(user);
    setPassword(pass);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#ffffff] flex flex-col justify-center items-center px-6 py-10 select-none text-[#111827]">
      <div className="w-full max-w-sm flex flex-col items-center">
        {/* Header Section (Matching 01_Login.png) */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-3xl" role="img" aria-label="wrench">🔧</span>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              FixCollege
            </h1>
          </div>
          <p className="text-base font-normal text-slate-700 leading-relaxed text-center max-w-[260px]">
            ระบบแจ้งซ่อมและติดตามปัญหา<br />ภายในวิทยาลัย
          </p>
        </div>

        {/* If in Staff or Technician mode, show mode indicator with back button */}
        {activeRoleMode !== 'student' && (
          <div className="w-full mb-6 flex items-center justify-between bg-slate-100 p-2 rounded-xl text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800">
              {activeRoleMode === 'staff' ? (
                <>
                  <Shield className="w-4 h-4 text-amber-600" />
                  <span>เข้าสู่ระบบเจ้าหน้าที่ (Staff / Admin)</span>
                </>
              ) : (
                <>
                  <Wrench className="w-4 h-4 text-blue-600" />
                  <span>เข้าสู่ระบบช่างซ่อม (Technician)</span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveRoleMode('student');
                setError('');
              }}
              className="text-blue-600 hover:text-blue-800 font-medium underline cursor-pointer"
            >
              หน้าแรกนักศึกษา
            </button>
          </div>
        )}

        {/* Main Form Section (Exact 01_Login.png Design) */}
        <form onSubmit={handleSubmit} className="w-full space-y-6">
          {activeRoleMode === 'student' ? (
            <>
              {/* Field 1: ชื่อผู้แจ้ง */}
              <div className="space-y-2">
                <label className="block text-center text-lg font-medium text-slate-800">
                  ชื่อผู้แจ้ง
                </label>
                <div className="relative flex items-center">
                  <span className="text-2xl font-light text-slate-700 select-none mr-1.5">[</span>
                  <input
                    type="text"
                    id="login-name-input"
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder="กรุณากรอกชื่อ-นามสกุล"
                    className="w-full py-1.5 text-center text-base text-slate-900 border-b border-slate-700 bg-transparent focus:outline-none focus:border-black tracking-wide placeholder:text-slate-400 placeholder:text-sm"
                  />
                  <span className="text-2xl font-light text-slate-700 select-none ml-1.5">]</span>
                </div>
              </div>

              {/* Field 2: รหัสนักศึกษา */}
              <div className="space-y-2">
                <label className="block text-center text-lg font-medium text-slate-800">
                  รหัสนักศึกษา
                </label>
                <div className="relative flex items-center">
                  <span className="text-2xl font-light text-slate-700 select-none mr-1.5">[</span>
                  <input
                    type="text"
                    id="login-studentid-input"
                    value={studentIdOrUsername}
                    onChange={(e) => setStudentIdOrUsername(e.target.value)}
                    placeholder="กรุณากรอกรหัสนักศึกษา"
                    className="w-full py-1.5 text-center text-base text-slate-900 border-b border-slate-700 bg-transparent focus:outline-none focus:border-black tracking-wide placeholder:text-slate-400 placeholder:text-sm"
                  />
                  <span className="text-2xl font-light text-slate-700 select-none ml-1.5">]</span>
                </div>
              </div>

              {/* Field 3: รหัสผ่าน */}
              <div className="space-y-2">
                <label className="block text-center text-lg font-medium text-slate-800">
                  รหัสผ่าน
                </label>
                <div className="relative flex items-center">
                  <span className="text-2xl font-light text-slate-700 select-none mr-1.5">[</span>
                  <input
                    type="password"
                    id="login-password-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="กรุณากรอกรหัสผ่าน"
                    className="w-full py-1.5 text-center text-base text-slate-900 border-b border-slate-700 bg-transparent focus:outline-none focus:border-black tracking-wide placeholder:text-slate-400 placeholder:text-sm"
                  />
                  <span className="text-2xl font-light text-slate-700 select-none ml-1.5">]</span>
                </div>
              </div>
            </>
          ) : (
            /* Staff / Technician Form */
            <>
              <div className="space-y-2">
                <label className="block text-center text-lg font-medium text-slate-800">
                  {activeRoleMode === 'technician' ? 'ชื่อผู้ใช้ช่างซ่อม' : 'ชื่อผู้ใช้เจ้าหน้าที่'}
                </label>
                <div className="relative flex items-center">
                  <span className="text-2xl font-light text-slate-700 select-none mr-1.5">[</span>
                  <input
                    type="text"
                    id="login-staff-username-input"
                    value={studentIdOrUsername}
                    onChange={(e) => setStudentIdOrUsername(e.target.value)}
                    placeholder={activeRoleMode === 'technician' ? 'tech1' : 'admin'}
                    className="w-full py-1.5 text-center text-base text-slate-900 border-b border-slate-700 bg-transparent focus:outline-none focus:border-black tracking-wide"
                  />
                  <span className="text-2xl font-light text-slate-700 select-none ml-1.5">]</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-center text-lg font-medium text-slate-800">
                  รหัสผ่าน
                </label>
                <div className="relative flex items-center">
                  <span className="text-2xl font-light text-slate-700 select-none mr-1.5">[</span>
                  <input
                    type="password"
                    id="login-staff-password-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full py-1.5 text-center text-base text-slate-900 border-b border-slate-700 bg-transparent focus:outline-none focus:border-black tracking-wide"
                  />
                  <span className="text-2xl font-light text-slate-700 select-none ml-1.5">]</span>
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="text-center text-xs font-medium text-red-600 bg-red-50 py-2 px-3 rounded-lg border border-red-200 animate-shake">
              {error}
            </div>
          )}

          {/* Submit Button [ เข้าสู่ระบบ ] */}
          <div className="pt-2 text-center">
            <button
              type="submit"
              id="login-submit-button"
              className="inline-block text-xl font-medium text-slate-900 hover:text-black active:scale-95 transition-transform cursor-pointer py-1.5 px-6 rounded-lg hover:bg-slate-50"
            >
              [ เข้าสู่ระบบ ]
            </button>
          </div>
        </form>

        {/* Bottom Link: เข้าสู่ระบบเจ้าหน้าที่ (Matching 01_Login.png) */}
        <div className="mt-8 text-center space-y-2">
          {activeRoleMode === 'student' ? (
            <div className="flex flex-col items-center gap-1.5">
              <button
                type="button"
                id="login-switch-to-staff"
                onClick={() => {
                  setActiveRoleMode('staff');
                  setStudentIdOrUsername('admin');
                  setPassword('admin123');
                  setError('');
                }}
                className="text-lg font-normal text-slate-900 hover:underline cursor-pointer transition-colors"
              >
                เข้าสู่ระบบเจ้าหน้าที่
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveRoleMode('technician');
                  setStudentIdOrUsername('tech1');
                  setPassword('tech123');
                  setError('');
                }}
                className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                (หรือ เข้าสู่ระบบสำหรับช่างซ่อม)
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setActiveRoleMode('student');
                setError('');
              }}
              className="text-sm font-normal text-slate-700 hover:underline cursor-pointer"
            >
              ← กลับสู่หน้าเข้าสู่ระบบนักศึกษา
            </button>
          )}
        </div>

        {/* Quick Demo Assist Shortcuts for effortless evaluation */}
        <div className="mt-8 pt-4 border-t border-dashed border-slate-300 w-full text-center space-y-2">
          <p className="text-[11px] text-slate-500 font-medium">⚡ ปุ่มทดลองเข้าสู่ระบบด่วน (1-Click Demo):</p>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickFill('student', 'คุณธิดารัตน์ ใยบุญมี', '65000001', '123456')}
              className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 transition-colors flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                <span className="font-semibold">นักศึกษา</span> (คุณธิดารัตน์ ใยบุญมี)
              </span>
              <span className="text-[11px] text-slate-400">65000001</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickFill('staff', 'นายสมชาย มั่นคง', 'admin', 'admin123')}
              className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 transition-colors flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-amber-600" />
                <span className="font-semibold">เจ้าหน้าที่</span> (นายสมชาย มั่นคง)
              </span>
              <span className="text-[11px] text-slate-400">admin</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickFill('technician', 'นายสมชาย ใจดี', 'tech1', 'tech123')}
              className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 transition-colors flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-purple-600" />
                <span className="font-semibold">ช่างซ่อม</span> (นายสมชาย ใจดี)
              </span>
              <span className="text-[11px] text-slate-400">tech1</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
