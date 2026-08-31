export type Role = 'student' | 'staff' | 'technician' | 'admin';

export type TicketStatus = 
  | 'ส่งเรื่องแล้ว'
  | 'รับเรื่องแล้ว'
  | 'กำลังดำเนินการ'
  | 'รอตรวจสอบ'
  | 'เสร็จสิ้น'
  | 'ยกเลิก';

export type UrgencyLevel = 'ต่ำ' | 'ปานกลาง' | 'สูง';

export type ProblemCategory = 
  | 'ไฟฟ้า'
  | 'ประปา'
  | 'เครื่องปรับอากาศ'
  | 'คอมพิวเตอร์'
  | 'โต๊ะ/เก้าอี้'
  | 'อาคารสถานที่'
  | 'ห้องน้ำ'
  | 'อินเทอร์เน็ต'
  | 'อื่นๆ';

export interface StatusHistoryItem {
  status: TicketStatus;
  timestamp: string;
  note?: string;
  updatedBy?: string;
}

export interface SparePartItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total?: number;
}

export interface RepairReport {
  technicianName: string;
  technicianPhone?: string;
  repairDescription: string;
  spareParts: SparePartItem[];
  totalCost: number;
  laborCost?: number;
  otherCost?: number;
  beforePhotoUrl?: string;
  afterPhotoUrl?: string;
  submittedAt?: string;
}

export interface SatisfactionRating {
  score: number; // 1 to 5
  tags?: string[];
  comment?: string;
  ratedAt: string;
  ratedBy: string;
}

// Firestore Collection: users
export interface FirestoreUser {
  userId: string;
  studentId?: string;
  name: string;
  email?: string;
  phone?: string;
  faculty?: string;
  major?: string;
  year?: string;
  role: Role;
  createdAt?: string;
}

// Firestore Collection: tickets
export interface Ticket {
  id: string; // doc ID or ticketId
  ticketId?: string;
  studentId?: string;
  category: ProblemCategory;
  title: string;
  description: string;
  building: string;
  floor: string;
  room: string;
  urgency: UrgencyLevel;
  priority?: string; // mapping to urgency
  imageUrl?: string;
  status: TicketStatus;
  technicianId?: string;
  assignee?: string;
  technicianPhone?: string;
  reporterId: string;
  reporterName: string;
  reporterPhone?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  history: StatusHistoryItem[];
  adminNote?: string;
  inspectionNote?: string;
  repairReport?: RepairReport;
  satisfaction?: SatisfactionRating;
}

// Firestore Collection: notifications
export interface FirestoreNotification {
  notificationId: string;
  recipientRole?: 'staff' | 'technician' | 'student' | 'all';
  userId?: string;
  technicianId?: string;
  ticketId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  type?: 'status_update' | 'assigned' | 'completed' | 'alert' | 'review_required' | 'rated' | 'new_ticket';
}

export interface NotificationItem {
  id: string;
  ticketId: string;
  recipientRole?: 'staff' | 'technician' | 'student' | 'all';
  userId?: string;
  technicianId?: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'status_update' | 'assigned' | 'completed' | 'alert' | 'review_required' | 'rated' | 'new_ticket';
}

// Firestore Collection: repair_logs
export interface FirestoreRepairLog {
  repairLogId: string;
  ticketId: string;
  technicianId: string;
  detail: string;
  parts: SparePartItem[];
  laborCost: number;
  otherCost: number;
  totalCost: number;
  beforeImage?: string;
  afterImage?: string;
  createdAt: string;
}

// Firestore Collection: ratings
export interface FirestoreRating {
  ratingId: string;
  ticketId: string;
  studentId: string;
  score: number;
  comment?: string;
  createdAt: string;
}

export interface User {
  id: string;
  role: Role;
  name: string;
  studentId?: string;
  username?: string;
  department?: string;
  faculty?: string;
  major?: string;
  year?: string;
  email?: string;
  specialty?: string;
  phone?: string;
  avatar?: string;
}


