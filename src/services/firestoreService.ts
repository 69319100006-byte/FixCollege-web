import {
  db,
  auth,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  signInAnonymously,
} from '../lib/firebase';
import {
  Ticket,
  TicketStatus,
  User,
  FirestoreUser,
  FirestoreNotification,
  NotificationItem,
  FirestoreRepairLog,
  FirestoreRating,
  Role,
} from '../types';
import { INITIAL_TICKETS, INITIAL_NOTIFICATIONS, TECHNICIANS_LIST } from '../data/mockData';

// Collection references
const USERS_COLLECTION = 'users';
const TICKETS_COLLECTION = 'tickets';
const NOTIFICATIONS_COLLECTION = 'notifications';
const REPAIR_LOGS_COLLECTION = 'repair_logs';
const RATINGS_COLLECTION = 'ratings';

// Helper for Thai Date
export const formatThaiDateTime = (date = new Date()): string => {
  const thaiMonths = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];
  const day = date.getDate();
  const month = thaiMonths[date.getMonth()];
  const year = date.getFullYear() + 543;
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year} ${hours}:${minutes}`;
};

/**
 * Ensure anonymous auth for Firestore permissions
 */
export async function ensureAuth() {
  try {
    if (!auth.currentUser) {
      await signInAnonymously(auth);
    }
  } catch (err) {
    console.warn('Firebase anonymous auth note:', err);
  }
}

/**
 * 1. USERS COLLECTION
 */
export async function saveUserToFirestore(userData: FirestoreUser): Promise<void> {
  try {
    await ensureAuth();
    const userDocRef = doc(db, USERS_COLLECTION, userData.userId);
    await setDoc(userDocRef, {
      ...userData,
      updatedAt: formatThaiDateTime(),
    }, { merge: true });
  } catch (error) {
    console.error('Error saving user to Firestore:', error);
  }
}

export async function getUserFromFirestore(userId: string): Promise<FirestoreUser | null> {
  try {
    await ensureAuth();
    const userDocRef = doc(db, USERS_COLLECTION, userId);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      return snap.data() as FirestoreUser;
    }
  } catch (error) {
    console.error('Error fetching user from Firestore:', error);
  }
  return null;
}

/**
 * 2. TICKETS COLLECTION (Realtime sync)
 */
export function subscribeToFirestoreTickets(
  onData: (tickets: Ticket[]) => void,
  onError?: (error: Error) => void
): () => void {
  ensureAuth();
  const ticketsRef = collection(db, TICKETS_COLLECTION);
  
  const unsubscribe = onSnapshot(
    ticketsRef,
    (snapshot) => {
      const ticketsList: Ticket[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        ticketsList.push({
          id: docSnap.id,
          ticketId: data.ticketId || docSnap.id,
          studentId: data.studentId || data.reporterId || '',
          category: data.category || 'อื่นๆ',
          title: data.title || '',
          description: data.description || '',
          building: data.building || '',
          floor: data.floor || '',
          room: data.room || '',
          urgency: data.urgency || data.priority || 'ปานกลาง',
          priority: data.priority || data.urgency || 'ปานกลาง',
          imageUrl: data.imageUrl || '',
          status: (data.status as TicketStatus) || 'ส่งเรื่องแล้ว',
          technicianId: data.technicianId || '',
          assignee: data.assignee || '',
          technicianPhone: data.technicianPhone || '',
          reporterId: data.reporterId || data.studentId || '',
          reporterName: data.reporterName || '',
          reporterPhone: data.reporterPhone || '',
          createdAt: data.createdAt || '',
          updatedAt: data.updatedAt || '',
          completedAt: data.completedAt || '',
          history: Array.isArray(data.history) ? data.history : [],
          adminNote: data.adminNote || '',
          inspectionNote: data.inspectionNote || '',
          repairReport: data.repairReport || undefined,
          satisfaction: data.satisfaction || undefined,
        });
      });

      // Sort by creation or update descending
      ticketsList.sort((a, b) => (b.id > a.id ? 1 : -1));

      onData(ticketsList);
    },
    (err) => {
      console.error('Firestore tickets subscription error:', err);
      if (onError) onError(err);
    }
  );

  return unsubscribe;
}

/**
 * Save / Create new Ticket in Firestore
 */
export async function createTicketInFirestore(ticket: Ticket): Promise<void> {
  await ensureAuth();
  const ticketDocRef = doc(db, TICKETS_COLLECTION, ticket.id);
  
  // Explicit schema matching specification
  const firestoreData = {
    ticketId: ticket.id,
    studentId: ticket.studentId || ticket.reporterId,
    title: ticket.title,
    description: ticket.description,
    category: ticket.category,
    building: ticket.building,
    floor: ticket.floor,
    room: ticket.room,
    imageUrl: ticket.imageUrl || '',
    priority: ticket.priority || ticket.urgency,
    urgency: ticket.urgency,
    status: ticket.status,
    technicianId: ticket.technicianId || '',
    assignee: ticket.assignee || '',
    technicianPhone: ticket.technicianPhone || '',
    reporterId: ticket.reporterId,
    reporterName: ticket.reporterName,
    reporterPhone: ticket.reporterPhone || '',
    createdAt: ticket.createdAt,
    updatedAt: ticket.updatedAt || ticket.createdAt,
    completedAt: ticket.completedAt || '',
    history: ticket.history || [],
    adminNote: ticket.adminNote || '',
    inspectionNote: ticket.inspectionNote || '',
    repairReport: ticket.repairReport || null,
    satisfaction: ticket.satisfaction || null,
  };

  await setDoc(ticketDocRef, firestoreData, { merge: true });

  // 1. Initial notification for student
  const studentNotifId = `notif-stu-${ticket.id}-${Date.now()}`;
  await addNotificationToFirestore({
    notificationId: studentNotifId,
    recipientRole: 'student',
    userId: ticket.reporterId,
    ticketId: ticket.id,
    title: `ส่งเรื่องแจ้งซ่อมแล้ว: ${ticket.id}`,
    message: `หัวข้อ "${ticket.title}" ได้รับการบันทึกเข้าระบบเรียบร้อยแล้ว`,
    isRead: false,
    createdAt: ticket.createdAt,
    type: 'status_update',
  });

  // 2. Notification for Staff (Realtime alert for Staff Dashboard)
  const staffNotifId = `notif-staff-${ticket.id}-${Date.now()}`;
  await addNotificationToFirestore({
    notificationId: staffNotifId,
    recipientRole: 'staff',
    ticketId: ticket.id,
    title: 'มีการแจ้งปัญหาใหม่',
    message: 'มี Ticket ใหม่รอรับเรื่อง',
    isRead: false,
    createdAt: ticket.createdAt,
    type: 'new_ticket',
  });
}

/**
 * Update existing Ticket in Firestore
 */
export async function updateTicketInFirestore(ticket: Ticket): Promise<void> {
  await ensureAuth();
  const ticketDocRef = doc(db, TICKETS_COLLECTION, ticket.id);
  
  const updateData: Record<string, any> = {
    ticketId: ticket.id,
    studentId: ticket.studentId || ticket.reporterId,
    title: ticket.title,
    description: ticket.description,
    category: ticket.category,
    building: ticket.building,
    floor: ticket.floor,
    room: ticket.room,
    imageUrl: ticket.imageUrl || '',
    priority: ticket.priority || ticket.urgency,
    urgency: ticket.urgency,
    status: ticket.status,
    technicianId: ticket.technicianId || '',
    assignee: ticket.assignee || '',
    technicianPhone: ticket.technicianPhone || '',
    reporterId: ticket.reporterId,
    reporterName: ticket.reporterName,
    updatedAt: ticket.updatedAt || formatThaiDateTime(),
    history: ticket.history || [],
    adminNote: ticket.adminNote || '',
    inspectionNote: ticket.inspectionNote || '',
  };

  if (ticket.completedAt) {
    updateData.completedAt = ticket.completedAt;
  }
  if (ticket.repairReport) {
    updateData.repairReport = ticket.repairReport;
  }
  if (ticket.satisfaction) {
    updateData.satisfaction = ticket.satisfaction;
  }

  await updateDoc(ticketDocRef, updateData);
}

/**
 * 3. NOTIFICATIONS COLLECTION (Realtime sync)
 */
export function subscribeToFirestoreNotifications(
  onData: (notifications: NotificationItem[]) => void
): () => void {
  ensureAuth();
  const notifsRef = collection(db, NOTIFICATIONS_COLLECTION);

  const unsubscribe = onSnapshot(notifsRef, (snapshot) => {
    const list: NotificationItem[] = [];
    snapshot.forEach((docSnap) => {
      const d = docSnap.data();
      list.push({
        id: docSnap.id,
        ticketId: d.ticketId || '',
        recipientRole: d.recipientRole || (d.userId ? 'student' : 'all'),
        userId: d.userId || '',
        technicianId: d.technicianId || '',
        title: d.title || '',
        message: d.message || '',
        timestamp: d.createdAt || d.timestamp || '',
        read: d.isRead ?? d.read ?? false,
        type: d.type || 'status_update',
      });
    });

    // Sort newer notifications first
    list.sort((a, b) => (b.id > a.id ? 1 : -1));
    onData(list);
  });

  return unsubscribe;
}

export async function addNotificationToFirestore(notif: FirestoreNotification): Promise<void> {
  try {
    await ensureAuth();
    const docRef = doc(db, NOTIFICATIONS_COLLECTION, notif.notificationId);
    await setDoc(docRef, {
      notificationId: notif.notificationId,
      recipientRole: notif.recipientRole || 'student',
      userId: notif.userId || '',
      technicianId: notif.technicianId || '',
      ticketId: notif.ticketId,
      title: notif.title,
      message: notif.message,
      isRead: notif.isRead ?? false,
      createdAt: notif.createdAt,
      type: notif.type || 'status_update',
    }, { merge: true });
  } catch (err) {
    console.error('Error adding notification:', err);
  }
}

export async function markNotificationAsReadInFirestore(notificationId: string): Promise<void> {
  try {
    await ensureAuth();
    const docRef = doc(db, NOTIFICATIONS_COLLECTION, notificationId);
    await updateDoc(docRef, { isRead: true });
  } catch (err) {
    console.error('Error updating notification:', err);
  }
}

export async function markAllNotificationsReadInFirestore(notifications: NotificationItem[]): Promise<void> {
  try {
    await ensureAuth();
    const promises = notifications.map((n) => {
      const docRef = doc(db, NOTIFICATIONS_COLLECTION, n.id);
      return updateDoc(docRef, { isRead: true });
    });
    await Promise.all(promises);
  } catch (err) {
    console.error('Error marking all read:', err);
  }
}

/**
 * 4. REPAIR LOGS COLLECTION
 */
export async function saveRepairLogInFirestore(repairLog: FirestoreRepairLog): Promise<void> {
  await ensureAuth();
  const docRef = doc(db, REPAIR_LOGS_COLLECTION, repairLog.repairLogId);
  await setDoc(docRef, {
    repairLogId: repairLog.repairLogId,
    ticketId: repairLog.ticketId,
    technicianId: repairLog.technicianId,
    detail: repairLog.detail,
    parts: repairLog.parts || [],
    laborCost: repairLog.laborCost || 0,
    otherCost: repairLog.otherCost || 0,
    totalCost: repairLog.totalCost || 0,
    beforeImage: repairLog.beforeImage || '',
    afterImage: repairLog.afterImage || '',
    createdAt: repairLog.createdAt || formatThaiDateTime(),
  });
}

/**
 * 5. RATINGS COLLECTION
 */
export async function saveRatingInFirestore(rating: FirestoreRating): Promise<void> {
  await ensureAuth();
  const docRef = doc(db, RATINGS_COLLECTION, rating.ratingId);
  await setDoc(docRef, {
    ratingId: rating.ratingId,
    ticketId: rating.ticketId,
    studentId: rating.studentId,
    score: rating.score,
    comment: rating.comment || '',
    createdAt: rating.createdAt || formatThaiDateTime(),
  });
}

/**
 * 6. INITIAL SEED DATA INITIALIZER
 * If Firestore database is brand new and empty, populate INITIAL_TICKETS & INITIAL_NOTIFICATIONS
 * so that users immediately have realistic demo records to interact with across all 3 roles.
 */
export async function seedFirestoreIfEmpty(): Promise<void> {
  try {
    await ensureAuth();
    const snap = await getDocs(collection(db, TICKETS_COLLECTION));
    if (snap.empty) {
      console.log('Seeding initial tickets and notifications to Firestore...');
      
      // Seed tickets
      for (const t of INITIAL_TICKETS) {
        await createTicketInFirestore(t);
      }

      // Seed technicians in users collection
      for (const tech of TECHNICIANS_LIST) {
        await saveUserToFirestore({
          userId: tech.username,
          name: tech.name,
          role: 'technician',
          phone: tech.phone,
          faculty: 'ฝ่ายอาคารและซ่อมบำรุง',
          major: tech.specialty,
        });
      }

      // Seed staff
      await saveUserToFirestore({
        userId: 'admin',
        name: 'นายสมชาย มั่นคง',
        role: 'staff',
        phone: '02-123-4567 ต่อ 108',
        faculty: 'ฝ่ายงานอาคารสถานที่และยานพาหนะ',
      });

      // Seed default student
      await saveUserToFirestore({
        userId: '65000001',
        studentId: '65000001',
        name: 'คุณธิดารัตน์ ใยบุญมี',
        role: 'student',
        phone: '089-123-4567',
        faculty: 'วิทยาลัยอาชีวศึกษา',
        major: 'เทคโนโลยีสารสนเทศ',
        year: 'ปี 3',
      });

      // Seed notifications
      for (const n of INITIAL_NOTIFICATIONS) {
        await addNotificationToFirestore({
          notificationId: n.id,
          userId: '65000001',
          ticketId: n.ticketId,
          title: n.title,
          message: n.message,
          isRead: n.read,
          createdAt: n.timestamp,
          type: n.type,
        });
      }
    }
  } catch (e) {
    console.warn('Error checking/seeding Firestore:', e);
  }
}
