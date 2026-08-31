import React from 'react';
import { NotificationItem } from '../types';
import { Bell, X, CheckCheck, Clock, ArrowRight } from 'lucide-react';

interface NotificationModalProps {
  notifications: NotificationItem[];
  onClose: () => void;
  onSelectTicket: (ticketId: string, notificationId?: string) => void;
  onMarkAllRead: () => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  notifications,
  onClose,
  onSelectTicket,
  onMarkAllRead,
}) => {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="bg-white rounded-2xl w-full max-w-sm border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <span className="text-xl" role="img" aria-label="bell">🔔</span>
            <h2 className="text-lg font-bold text-slate-900">การแจ้งเตือน</h2>
            {notifications.some((n) => !n.read) && (
              <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {notifications.filter((n) => !n.read).length} ใหม่
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action bar */}
        {notifications.length > 0 && (
          <div className="px-4 py-2 bg-slate-50/50 border-b border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              ทำเครื่องหมายว่าอ่านแล้วทั้งหมด
            </button>
          </div>
        )}

        {/* Notification List */}
        <div className="p-4 overflow-y-auto space-y-2.5 divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              ไม่มีการแจ้งเตือนในขณะนี้
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelectTicket(item.ticketId, item.id);
                  onClose();
                }}
                className={`pt-2.5 first:pt-0 cursor-pointer rounded-xl transition-colors p-2.5 border ${
                  item.read
                    ? 'bg-slate-50/40 border-slate-100 hover:bg-slate-100/70'
                    : 'bg-blue-50/70 border-blue-200 hover:bg-blue-100/70 shadow-2xs'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className={`text-xs ${item.read ? 'font-medium text-slate-800' : 'font-bold text-blue-950 flex items-center gap-1.5'}`}>
                    {!item.read && <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0"></span>}
                    {item.title}
                  </span>
                  <span className="text-[10px] text-slate-500 whitespace-nowrap">
                    {item.timestamp}
                  </span>
                </div>
                <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
                  {item.message}
                </p>
                {item.ticketId && (
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 text-[10px] font-mono">
                      #{item.ticketId}
                    </span>
                    <span className="text-blue-600 font-semibold flex items-center gap-1">
                      <span>เปิดดู Ticket</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 text-center">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
