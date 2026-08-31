/**
 * FixCollege - ระบบแจ้งซ่อมและติดตามปัญหาภายในวิทยาลัย
 * Connected to Firebase Authentication & Cloud Firestore
 */

import React, { useState, useEffect } from 'react';
import {
  Role,
  Ticket,
  User,
  NotificationItem,
  FirestoreNotification,
  FirestoreRepairLog,
  FirestoreRating,
  FirestoreUser,
} from './types';
import {
  DEFAULT_STUDENT_USER,
  DEFAULT_STAFF_USER,
  DEFAULT_TECH_USER,
  TECHNICIANS_LIST,
  INITIAL_TICKETS,
  INITIAL_NOTIFICATIONS,
  getSavedTickets,
  saveTickets,
  getSavedNotifications,
  saveNotifications,
} from './data/mockData';
import {
  subscribeToFirestoreTickets,
  subscribeToFirestoreNotifications,
  createTicketInFirestore,
  updateTicketInFirestore,
  saveRepairLogInFirestore,
  saveRatingInFirestore,
  saveUserToFirestore,
  addNotificationToFirestore,
  markNotificationAsReadInFirestore,
  markAllNotificationsReadInFirestore,
  seedFirestoreIfEmpty,
  formatThaiDateTime,
} from './services/firestoreService';
import { LoginView } from './components/LoginView';
import { HomeView } from './components/HomeView';
import { ReportView } from './components/ReportView';
import { TrackingView } from './components/TrackingView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { TechnicianView } from './components/TechnicianView';
import { HistoryView } from './components/HistoryView';
import { ProfileView } from './components/ProfileView';
import { BottomNav, TabType } from './components/BottomNav';
import { NotificationModal } from './components/NotificationModal';
import { Shield, GraduationCap, Wrench, Cloud, CheckCircle2 } from 'lucide-react';

export default function App() {
  // Authentication state
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem('fixcollege_user_session_v2');
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    return null; // Starts on LoginView according to Figma workflow
  });

  // Ticket data state (Synced with Firestore in real-time)
  const [tickets, setTickets] = useState<Ticket[]>(() => getSavedTickets());

  // Notification state (Synced with Firestore in real-time)
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    getSavedNotifications()
  );

  // Active view/tab
  const [currentTab, setCurrentTab] = useState<TabType>('home');
  const [activeTrackingTicketId, setActiveTrackingTicketId] = useState<string | null>(null);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState<boolean>(true);

  // 1. Initialize Firestore and real-time listeners
  useEffect(() => {
    // Seed initial collections if database is fresh
    seedFirestoreIfEmpty().catch((err) => {
      console.warn('Initial seed check:', err);
    });

    // Realtime tickets subscription
    const unsubTickets = subscribeToFirestoreTickets(
      (firestoreTickets) => {
        if (firestoreTickets && firestoreTickets.length > 0) {
          setTickets(firestoreTickets);
          saveTickets(firestoreTickets);
        }
        setIsFirebaseConnected(true);
      },
      (err) => {
        console.warn('Firestore tickets sync note (using cached):', err);
      }
    );

    // Realtime notifications subscription
    const unsubNotifs = subscribeToFirestoreNotifications((firestoreNotifs) => {
      if (firestoreNotifs && firestoreNotifs.length > 0) {
        setNotifications(firestoreNotifs);
        saveNotifications(firestoreNotifs);
      }
    });

    return () => {
      unsubTickets();
      unsubNotifs();
    };
  }, []);

  // Sync user session to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('fixcollege_user_session_v2', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('fixcollege_user_session_v2');
    }
  }, [currentUser]);

  // Login handler
  const handleLoginSuccess = async (role: Role, studentIdOrUsername: string, fullName?: string) => {
    let userObj: User;

    if (role === 'staff' || role === 'admin') {
      userObj = {
        ...DEFAULT_STAFF_USER,
        name: fullName || DEFAULT_STAFF_USER.name,
      };
      setCurrentUser(userObj);
      setCurrentTab('admin_dashboard');
    } else if (role === 'technician') {
      const matchedTech = TECHNICIANS_LIST.find(
        (t) => t.username === studentIdOrUsername || t.name.includes(studentIdOrUsername)
      );
      userObj = {
        ...DEFAULT_TECH_USER,
        name: fullName || matchedTech?.name || DEFAULT_TECH_USER.name,
        username: matchedTech?.username || DEFAULT_TECH_USER.username,
        specialty: matchedTech?.specialty || DEFAULT_TECH_USER.specialty,
        phone: matchedTech?.phone || DEFAULT_TECH_USER.phone,
      };
      setCurrentUser(userObj);
      setCurrentTab('technician_dashboard');
    } else {
      userObj = {
        ...DEFAULT_STUDENT_USER,
        name: fullName || 'คุณธิดารัตน์ ใยบุญมี',
        studentId: studentIdOrUsername || '65000001',
      };
      setCurrentUser(userObj);
      setCurrentTab('home');
    }
    setActiveTrackingTicketId(null);

    // Save/Update user in Firestore 'users' collection
    const firestoreUserData: FirestoreUser = {
      userId: userObj.studentId || userObj.username || userObj.id,
      studentId: userObj.studentId || '',
      name: userObj.name,
      phone: userObj.phone || '089-123-4567',
      faculty: userObj.faculty || userObj.department || 'วิทยาลัยอาชีวศึกษา',
      major: userObj.major || userObj.specialty || 'เทคโนโลยีสารสนเทศ',
      year: userObj.year || 'ปี 3',
      role: role,
    };
    saveUserToFirestore(firestoreUserData).catch((e) => console.error('Save user error:', e));
  };

  // Logout handler
  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentTab('home');
    setActiveTrackingTicketId(null);
  };

  // Switch role handler (Instant testing among Student / Staff / Technician)
  const handleSwitchRole = (targetRole: Role) => {
    if (targetRole === 'staff' || targetRole === 'admin') {
      setCurrentUser(DEFAULT_STAFF_USER);
      setCurrentTab('admin_dashboard');
    } else if (targetRole === 'technician') {
      setCurrentUser(DEFAULT_TECH_USER);
      setCurrentTab('technician_dashboard');
    } else {
      setCurrentUser(DEFAULT_STUDENT_USER);
      setCurrentTab('home');
    }
    setActiveTrackingTicketId(null);
  };

  // Submit new ticket (Student)
  const handleNewTicketCreated = async (newTicket: Ticket) => {
    // 1. Optimistic update
    setTickets((prev) => [newTicket, ...prev]);

    // 2. Save directly to Cloud Firestore 'tickets' collection
    try {
      await createTicketInFirestore(newTicket);
    } catch (err) {
      console.error('Error saving ticket to Firestore:', err);
    }

    // 3. Navigate to Tracking View directly
    setActiveTrackingTicketId(newTicket.id);
  };

  // Update existing ticket (Works across Student, Staff, Technician)
  const handleUpdateTicket = async (updated: Ticket) => {
    // Check old state for transition logic
    const old = tickets.find((t) => t.id === updated.id);
    const isStatusChanged = old && old.status !== updated.status;

    // 1. If technician submitted repair work (status 'รอตรวจสอบ' with repairReport)
    if (updated.status === 'รอตรวจสอบ' && updated.repairReport) {
      const logId = `log-${Date.now()}`;
      const repairLog: FirestoreRepairLog = {
        repairLogId: logId,
        ticketId: updated.id,
        technicianId: currentUser?.username || updated.technicianId || 'tech1',
        detail: updated.repairReport.repairDescription,
        parts: updated.repairReport.spareParts || [],
        laborCost: updated.repairReport.laborCost || 0,
        otherCost: updated.repairReport.otherCost || 0,
        totalCost: updated.repairReport.totalCost || 0,
        beforeImage: updated.repairReport.beforePhotoUrl || updated.imageUrl || '',
        afterImage: updated.repairReport.afterPhotoUrl || '',
        createdAt: formatThaiDateTime(),
      };
      saveRepairLogInFirestore(repairLog).catch((e) => console.error('Save repair log error:', e));
    }

    // 2. If student submitted satisfaction rating
    if (updated.satisfaction) {
      const ratingId = `rating-${Date.now()}`;
      const ratingData: FirestoreRating = {
        ratingId: ratingId,
        ticketId: updated.id,
        studentId: updated.reporterId || currentUser?.studentId || '65000001',
        score: updated.satisfaction.score,
        comment: updated.satisfaction.comment || '',
        createdAt: updated.satisfaction.ratedAt || formatThaiDateTime(),
      };
      saveRatingInFirestore(ratingData).catch((e) => console.error('Save rating error:', e));
    }

    // 3. If staff approved as 'เสร็จสิ้น', stamp completedAt
    if (updated.status === 'เสร็จสิ้น' && !updated.completedAt) {
      updated.completedAt = formatThaiDateTime();
    }

    // 4. Update in Cloud Firestore
    try {
      await updateTicketInFirestore(updated);
    } catch (err) {
      console.error('Error updating ticket in Firestore:', err);
    }

    // 5. Update local state
    setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));

    // 6. Push real-time notifications on status transition or technician assignment
    const timeStr = formatThaiDateTime();
    if (isStatusChanged || (updated.assignee && updated.assignee !== old?.assignee)) {
      if (updated.status === 'รับเรื่องแล้ว' || (updated.assignee && updated.assignee !== old?.assignee)) {
        // Notification for technician
        const techNotifItem: FirestoreNotification = {
          notificationId: `notif-tech-${updated.id}-${Date.now()}`,
          recipientRole: 'technician',
          technicianId: updated.technicianId || 'tech1',
          ticketId: updated.id,
          title: 'มีงานใหม่ที่ได้รับมอบหมาย',
          message: `คุณได้รับมอบหมายงานซ่อมใหม่: Ticket #${updated.id} (${updated.title}) ที่ ${updated.building} ห้อง ${updated.room}`,
          isRead: false,
          createdAt: timeStr,
          type: 'assigned',
        };
        addNotificationToFirestore(techNotifItem).catch((e) => console.error('Add tech notif error:', e));

        // Notification for student
        const stuNotifItem: FirestoreNotification = {
          notificationId: `notif-stu-${updated.id}-${Date.now()}`,
          recipientRole: 'student',
          userId: updated.reporterId || '65000001',
          ticketId: updated.id,
          title: `เจ้าหน้าที่รับเรื่องแล้ว: ${updated.id}`,
          message: `เจ้าหน้าที่รับเรื่องแล้ว และมอบหมายช่าง "${updated.assignee || 'ช่างซ่อมบำรุง'}" เข้าดำเนินการ`,
          isRead: false,
          createdAt: timeStr,
          type: 'assigned',
        };
        addNotificationToFirestore(stuNotifItem).catch((e) => console.error('Add stu notif error:', e));
      } else if (updated.status === 'กำลังดำเนินการ') {
        // Notification for student
        const stuNotifItem: FirestoreNotification = {
          notificationId: `notif-stu-${updated.id}-${Date.now()}`,
          recipientRole: 'student',
          userId: updated.reporterId || '65000001',
          ticketId: updated.id,
          title: `ช่างกำลังดำเนินการซ่อม: ${updated.id}`,
          message: `ช่าง "${updated.assignee || 'ช่างซ่อมบำรุง'}" เริ่มดำเนินการซ่อมแซม "${updated.title}" แล้ว`,
          isRead: false,
          createdAt: timeStr,
          type: 'status_update',
        };
        addNotificationToFirestore(stuNotifItem).catch((e) => console.error('Add stu in-progress notif error:', e));
      } else if (updated.status === 'รอตรวจสอบ') {
        // Notification for staff to review technician's work
        const staffReviewNotif: FirestoreNotification = {
          notificationId: `notif-staff-review-${updated.id}-${Date.now()}`,
          recipientRole: 'staff',
          ticketId: updated.id,
          title: 'ช่างส่งงานซ่อมรอตรวจสอบ',
          message: `Ticket #${updated.id} (${updated.title}) ดำเนินการซ่อมเสร็จแล้ว รอเจ้าหน้าที่ตรวจสอบงานและปิด Ticket`,
          isRead: false,
          createdAt: timeStr,
          type: 'review_required',
        };
        addNotificationToFirestore(staffReviewNotif).catch((e) => console.error('Add staff review notif error:', e));

        // Notification for student
        const stuReviewNotif: FirestoreNotification = {
          notificationId: `notif-stu-review-${updated.id}-${Date.now()}`,
          recipientRole: 'student',
          userId: updated.reporterId || '65000001',
          ticketId: updated.id,
          title: `งานซ่อมรอเจ้าหน้าที่ตรวจสอบ: ${updated.id}`,
          message: `ช่างดำเนินการซ่อม "${updated.title}" เสร็จแล้ว อยู่ระหว่างเจ้าหน้าที่ตรวจสอบความเรียบร้อย`,
          isRead: false,
          createdAt: timeStr,
          type: 'status_update',
        };
        addNotificationToFirestore(stuReviewNotif).catch((e) => console.error('Add stu review notif error:', e));
      } else if (updated.status === 'เสร็จสิ้น') {
        // Notification for student
        const stuDoneNotif: FirestoreNotification = {
          notificationId: `notif-stu-done-${updated.id}-${Date.now()}`,
          recipientRole: 'student',
          userId: updated.reporterId || '65000001',
          ticketId: updated.id,
          title: `การซ่อมเสร็จสิ้นสมบูรณ์: ${updated.id}`,
          message: `การซ่อมแซม "${updated.title}" เสร็จสิ้นแล้ว ขอเชิญประเมินความพึงพอใจการบริการ`,
          isRead: false,
          createdAt: timeStr,
          type: 'completed',
        };
        addNotificationToFirestore(stuDoneNotif).catch((e) => console.error('Add stu done notif error:', e));
      } else if (updated.status === 'ยกเลิก') {
        // Notification for staff
        const cancelNotif: FirestoreNotification = {
          notificationId: `notif-staff-cancel-${updated.id}-${Date.now()}`,
          recipientRole: 'staff',
          ticketId: updated.id,
          title: `มีการยกเลิกคำร้อง: ${updated.id}`,
          message: `คำร้องแจ้งซ่อม "${updated.title}" ถูกยกเลิกโดยผู้แจ้ง`,
          isRead: false,
          createdAt: timeStr,
          type: 'status_update',
        };
        addNotificationToFirestore(cancelNotif).catch((e) => console.error('Add cancel notif error:', e));
      }
    }
  };

  // Cancel Ticket (Student)
  const handleCancelTicket = (ticketId: string) => {
    const target = tickets.find((t) => t.id === ticketId);
    if (!target) return;

    const timestamp = formatThaiDateTime();

    const updated: Ticket = {
      ...target,
      status: 'ยกเลิก',
      updatedAt: timestamp,
      history: [
        ...target.history,
        {
          status: 'ยกเลิก',
          timestamp: timestamp,
          note: `นักศึกษา ${currentUser?.name || ''} ขอยกเลิกคำร้องแจ้งซ่อม`,
          updatedBy: currentUser?.name || 'นักศึกษา',
        },
      ],
    };

    handleUpdateTicket(updated);
    setActiveTrackingTicketId(null);
  };

  // Reset demo data in Firestore & local
  const handleResetData = async () => {
    for (const t of INITIAL_TICKETS) {
      await createTicketInFirestore(t);
    }
    setTickets(INITIAL_TICKETS);
    setNotifications(INITIAL_NOTIFICATIONS);
    saveTickets(INITIAL_TICKETS);
    saveNotifications(INITIAL_NOTIFICATIONS);
  };

  const handleMarkAllNotificationsRead = () => {
    markAllNotificationsReadInFirestore(notifications).catch((e) => console.error(e));
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Filter notifications for the current active user
  const currentUserNotifications = notifications.filter((n) => {
    if (!currentUser) return false;
    if (currentUser.role === 'staff' || currentUser.role === 'admin') {
      return n.recipientRole === 'staff' || n.recipientRole === 'all' || !n.recipientRole;
    }
    if (currentUser.role === 'technician') {
      return (
        n.recipientRole === 'technician' ||
        (n.technicianId && (n.technicianId === currentUser.username || n.technicianId === currentUser.id)) ||
        n.recipientRole === 'all'
      );
    }
    // Student
    return (
      n.recipientRole === 'student' ||
      (n.userId && (n.userId === currentUser.studentId || n.userId === currentUser.id)) ||
      n.recipientRole === 'all' ||
      !n.recipientRole
    );
  });

  const handleSelectNotificationTicket = (ticketId: string, notifId?: string) => {
    if (notifId) {
      markNotificationAsReadInFirestore(notifId).catch((e) => console.error(e));
      setNotifications((prev) =>
        prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
      );
    }

    if (!ticketId) return;

    if (currentUser?.role === 'staff' || currentUser?.role === 'admin') {
      setCurrentTab('admin_dashboard');
      setActiveTrackingTicketId(ticketId);
    } else if (currentUser?.role === 'technician') {
      setCurrentTab('technician_dashboard');
      setActiveTrackingTicketId(ticketId);
    } else {
      setActiveTrackingTicketId(ticketId);
    }
  };

  // Determine current active ticket for tracking
  const activeTrackingTicket = activeTrackingTicketId
    ? tickets.find((t) => t.id === activeTrackingTicketId) || null
    : null;

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex flex-col items-center justify-start antialiased text-[#111827]">
      {/* Top Header Bar with Firebase Live Status & 3-Role Switching */}
      <header className="w-full bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between text-xs text-slate-600 sticky top-0 z-30 shadow-2xs">
        <div className="flex items-center gap-2">
          <span className="text-base" role="img" aria-label="wrench">🔧</span>
          <span className="font-bold text-slate-900 tracking-tight text-sm">FixCollege</span>
          <span className="hidden sm:inline text-slate-300">|</span>
          
          {/* Cloud Firestore Status Badge */}
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Firebase Connected</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {currentUser && (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="hidden md:inline font-medium text-slate-800 text-xs">
                {currentUser.role === 'staff' || currentUser.role === 'admin'
                  ? '🛡️ เจ้าหน้าที่: '
                  : currentUser.role === 'technician'
                  ? '🔧 ช่างซ่อม: '
                  : '🎓 นักศึกษา: '}
                {currentUser.name}
              </span>

              {/* 3-Role Switcher Buttons */}
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => handleSwitchRole('student')}
                  className={`px-2 py-1 rounded text-[11px] font-medium transition-all flex items-center gap-1 cursor-pointer ${
                    currentUser.role === 'student'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="สลับเป็นมุมมองนักศึกษา"
                >
                  <GraduationCap className="w-3 h-3 text-blue-600" />
                  <span className="hidden xs:inline">นักศึกษา</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSwitchRole('staff')}
                  className={`px-2 py-1 rounded text-[11px] font-medium transition-all flex items-center gap-1 cursor-pointer ${
                    currentUser.role === 'staff' || currentUser.role === 'admin'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="สลับเป็นมุมมองเจ้าหน้าที่"
                >
                  <Shield className="w-3 h-3 text-amber-600" />
                  <span className="hidden xs:inline">เจ้าหน้าที่</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSwitchRole('technician')}
                  className={`px-2 py-1 rounded text-[11px] font-medium transition-all flex items-center gap-1 cursor-pointer ${
                    currentUser.role === 'technician'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="สลับเป็นมุมมองช่างซ่อม"
                >
                  <Wrench className="w-3 h-3 text-purple-600" />
                  <span className="hidden xs:inline">ช่างซ่อม</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="text-slate-500 hover:text-red-600 text-[11px] underline ml-1 cursor-pointer"
              >
                ออก
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Application Container */}
      <main className="w-full flex-1 flex flex-col items-center justify-start sm:py-4">
        <div className="w-full max-w-md bg-white min-h-[calc(100vh-2rem)] sm:shadow-lg sm:rounded-2xl overflow-hidden relative flex flex-col justify-between border-x sm:border border-slate-200">
          {/* Conditional View Rendering */}
          {!currentUser ? (
            /* Page 1: LOGIN (01_Login.png) */
            <LoginView onLoginSuccess={handleLoginSuccess} />
          ) : activeTrackingTicket ? (
            /* Page 4: TRACKING / รายละเอียดการแจ้ง & ประเมิน (04_Tracking.png) */
            <TrackingView
              ticket={activeTrackingTicket}
              currentUser={currentUser}
              onBack={() => setActiveTrackingTicketId(null)}
              onViewHistory={() => {
                setActiveTrackingTicketId(null);
                setCurrentTab('history');
              }}
              onCancelTicket={handleCancelTicket}
              onUpdateTicket={handleUpdateTicket}
            />
          ) : currentUser.role === 'staff' || currentUser.role === 'admin' ? (
            /* Page 5: ADMIN DASHBOARD & REPORTS (05_Admin.png) */
            currentTab === 'profile' ? (
              <ProfileView
                currentUser={currentUser}
                onSwitchRole={handleSwitchRole}
                onLogout={handleLogout}
                onResetData={handleResetData}
              />
            ) : (
              <AdminDashboardView
                currentUser={currentUser}
                tickets={tickets}
                notifications={currentUserNotifications}
                onOpenNotifications={() => setIsNotificationModalOpen(true)}
                onUpdateTicket={handleUpdateTicket}
                onOpenTicketTracking={(id) => setActiveTrackingTicketId(id)}
                onLogout={handleLogout}
              />
            )
          ) : currentUser.role === 'technician' ? (
            /* Technician Views */
            currentTab === 'profile' ? (
              <ProfileView
                currentUser={currentUser}
                onSwitchRole={handleSwitchRole}
                onLogout={handleLogout}
                onResetData={handleResetData}
              />
            ) : (
              <TechnicianView
                currentUser={currentUser}
                tickets={tickets}
                notifications={currentUserNotifications}
                onOpenNotifications={() => setIsNotificationModalOpen(true)}
                onUpdateTicket={handleUpdateTicket}
                onLogout={handleLogout}
              />
            )
          ) : (
            /* Student Views */
            <>
              {currentTab === 'home' && (
                /* Page 2: HOME (02_Home.png) */
                <HomeView
                  currentUser={currentUser}
                  tickets={tickets}
                  notifications={currentUserNotifications}
                  onNavigateToReport={() => setCurrentTab('report')}
                  onNavigateToHistory={() => setCurrentTab('history')}
                  onNavigateToTracking={(id) => setActiveTrackingTicketId(id)}
                  onOpenNotifications={() => setIsNotificationModalOpen(true)}
                />
              )}

              {currentTab === 'report' && (
                /* Page 3: แจ้งปัญหา (03_Report.png) */
                <ReportView
                  currentUser={currentUser}
                  existingTickets={tickets}
                  onBack={() => setCurrentTab('home')}
                  onSubmitSuccess={handleNewTicketCreated}
                />
              )}

              {currentTab === 'history' && (
                /* History View (Student's Tickets) */
                <HistoryView
                  currentUser={currentUser}
                  tickets={tickets}
                  onBack={() => setCurrentTab('home')}
                  onSelectTicket={(id) => setActiveTrackingTicketId(id)}
                  onNavigateToReport={() => setCurrentTab('report')}
                />
              )}

              {currentTab === 'profile' && (
                /* Profile View */
                <ProfileView
                  currentUser={currentUser}
                  onSwitchRole={handleSwitchRole}
                  onLogout={handleLogout}
                  onResetData={handleResetData}
                />
              )}
            </>
          )}

          {/* Persistent Bottom Navigation Menu */}
          {currentUser && !activeTrackingTicket && (
            <BottomNav
              currentTab={currentTab}
              onTabChange={(tab) => {
                setCurrentTab(tab);
                setActiveTrackingTicketId(null);
              }}
              userRole={currentUser.role}
              unreadCount={currentUserNotifications.filter((n) => !n.read).length}
            />
          )}

          {/* Notification Modal */}
          {isNotificationModalOpen && (
            <NotificationModal
              notifications={currentUserNotifications}
              onClose={() => setIsNotificationModalOpen(false)}
              onSelectTicket={handleSelectNotificationTicket}
              onMarkAllRead={handleMarkAllNotificationsRead}
            />
          )}
        </div>
      </main>
    </div>
  );
}
