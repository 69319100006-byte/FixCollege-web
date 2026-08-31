import { Ticket, User, NotificationItem, ProblemCategory } from '../types';

export const CATEGORIES: ProblemCategory[] = [
  'ไฟฟ้า',
  'ประปา',
  'เครื่องปรับอากาศ',
  'คอมพิวเตอร์',
  'โต๊ะ/เก้าอี้',
  'อาคารสถานที่',
  'ห้องน้ำ',
  'อินเทอร์เน็ต',
  'อื่นๆ',
];

export const BUILDINGS = [
  'อาคาร A (อำนวยการและวิชาการ)',
  'อาคาร B (ปฏิบัติการช่างอุตสาหกรรม)',
  'อาคาร C (บริหารธุรกิจและการท่องเที่ยว)',
  'อาคาร 50 ปี เฉลิมพระเกียรติ',
  'โรงฝึกงานและซ่อมบำรุง',
  'อาคารวิทยบริการและหอสมุด',
  'โรงอาหารและกิจกรรมนักศึกษา',
];

export const FLOORS = [
  'ชั้น 1',
  'ชั้น 2',
  'ชั้น 3',
  'ชั้น 4',
  'ชั้น 5',
];

export const TECHNICIANS_LIST = [
  { username: 'tech1', name: 'นายสมชาย ใจดี', specialty: 'ช่างเครื่องปรับอากาศ', phone: '081-234-5678' },
  { username: 'tech2', name: 'นายวิชัย สว่างศรี', specialty: 'ช่างไฟฟ้ากำลัง', phone: '082-345-6789' },
  { username: 'tech3', name: 'นายนพดล ช่างน้ำ', specialty: 'ช่างประปาและสุขาภิบาล', phone: '083-456-7890' },
  { username: 'tech4', name: 'นายธีระ เน็ตเวิร์ก', specialty: 'เจ้าหน้าที่ไอที/เครือข่าย', phone: '084-567-8901' },
  { username: 'tech5', name: 'นายเกรียงไกร ก่อสร้าง', specialty: 'ช่างอาคารสถานที่และครุภัณฑ์', phone: '085-678-9012' },
];

export const TECHNICIANS = TECHNICIANS_LIST;

export const DEFAULT_STUDENT_USER: User = {
  id: 'user-student-1',
  role: 'student',
  name: 'นายกิตติศักดิ์ แก้วมณี',
  studentId: '65000001',
  department: 'แผนกวิชาเทคโนโลยีสารสนเทศ ชั้นปีที่ 2',
  phone: '089-111-2233',
};

export const DEFAULT_STAFF_USER: User = {
  id: 'user-staff-1',
  role: 'staff',
  name: 'นายสมชาย มั่นคง',
  username: 'admin',
  department: 'หัวหน้างานอาคารสถานที่และยานพาหนะ',
  phone: '02-123-4567 ต่อ 108',
};

export const DEFAULT_ADMIN_USER = DEFAULT_STAFF_USER;

export const DEFAULT_TECH_USER: User = {
  id: 'user-tech-1',
  role: 'technician',
  name: 'นายสมชาย ใจดี',
  username: 'tech1',
  specialty: 'ช่างเครื่องปรับอากาศ',
  department: 'หน่วยงานซ่อมบำรุงและปรับอากาศ',
  phone: '081-234-5678',
};

export const INITIAL_TICKETS: Ticket[] = [
  {
    id: 'FC-001',
    category: 'เครื่องปรับอากาศ',
    title: 'แอร์ไม่เย็น',
    description: 'แอร์ห้อง 201 มีแต่ลมร้อนออก คอมเพรสเซอร์ทำงานเสียงดังมาก ไม่สามารถเรียนได้',
    building: 'อาคาร A',
    floor: 'ชั้น 2',
    room: 'ห้อง 201',
    urgency: 'ปานกลาง',
    status: 'กำลังดำเนินการ',
    assignee: 'นายสมชาย ใจดี',
    technicianPhone: '081-234-5678',
    reporterId: '65000001',
    reporterName: 'นายกิตติศักดิ์ แก้วมณี',
    reporterPhone: '089-111-2233',
    createdAt: '28 ส.ค. 2567 09:30',
    updatedAt: '28 ส.ค. 2567 11:00',
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80',
    adminNote: 'กำลังตรวจสอบน้ำยาแอร์และมอเตอร์พัดลม คาดว่าจะเสร็จภายในวันนี้',
    history: [
      { status: 'ส่งเรื่องแล้ว', timestamp: '28 ส.ค. 2567 09:30', note: 'นักศึกษาส่งคำร้องแจ้งซ่อม' },
      { status: 'รับเรื่องแล้ว', timestamp: '28 ส.ค. 2567 10:15', note: 'เจ้าหน้าที่รับเรื่องและมอบหมายช่างสมชาย ใจดี' },
      { status: 'กำลังดำเนินการ', timestamp: '28 ส.ค. 2567 11:00', note: 'ช่างสมชาย ใจดี รับงานและเข้าตรวจเช็คหน้างาน' },
    ],
  },
  {
    id: 'FC-002',
    category: 'ไฟฟ้า',
    title: 'ไฟห้องเรียนเสีย',
    description: 'หลอดไฟ LED ด้านหน้าห้องเรียนกระพริบและดับไป 2 ดวง ทำให้มองกระดานไม่ชัด',
    building: 'อาคาร B',
    floor: 'ชั้น 3',
    room: 'ห้อง 302',
    urgency: 'สูง',
    status: 'รับเรื่องแล้ว',
    assignee: 'นายวิชัย สว่างศรี',
    technicianPhone: '082-345-6789',
    reporterId: '65000001',
    reporterName: 'นายกิตติศักดิ์ แก้วมณี',
    reporterPhone: '089-111-2233',
    createdAt: '29 ส.ค. 2567 11:15',
    updatedAt: '29 ส.ค. 2567 13:20',
    imageUrl: 'https://images.unsplash.com/photo-1550985616-10810253b84d?auto=format&fit=crop&w=600&q=80',
    adminNote: 'เจ้าหน้าที่รับเรื่องแล้ว มอบหมายช่างวิชัยเข้าตรวจสอบ',
    history: [
      { status: 'ส่งเรื่องแล้ว', timestamp: '29 ส.ค. 2567 11:15', note: 'ส่งเรื่องผ่านระบบ FixCollege' },
      { status: 'รับเรื่องแล้ว', timestamp: '29 ส.ค. 2567 13:20', note: 'เจ้าหน้าที่รับเรื่องและมอบหมายงาน' },
    ],
  },
  {
    id: 'FC-003',
    category: 'ประปา',
    title: 'ก๊อกน้ำรั่ว',
    description: 'ก๊อกอ่างล้างมือรั่วซึมตลอดเวลา มีน้ำเจิ่งนองบริเวณพื้นห้องน้ำ',
    building: 'อาคาร C',
    floor: 'ชั้น 1',
    room: 'ห้องน้ำ',
    urgency: 'ต่ำ',
    status: 'เสร็จสิ้น',
    assignee: 'นายนพดล ช่างน้ำ',
    technicianPhone: '083-456-7890',
    reporterId: '65000001',
    reporterName: 'นายกิตติศักดิ์ แก้วมณี',
    reporterPhone: '089-111-2233',
    createdAt: '27 ส.ค. 2567 14:00',
    updatedAt: '27 ส.ค. 2567 16:45',
    imageUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
    adminNote: 'เปลี่ยนวาล์วและเทปพันเกลียวก๊อกน้ำใหม่ ใช้งานได้ตามปกติ',
    inspectionNote: 'เจ้าหน้าที่ตรวจสอบหน้างานแล้ว น้ำไม่รั่วซึม สะอาดเรียบร้อย',
    repairReport: {
      technicianName: 'นายนพดล ช่างน้ำ',
      technicianPhone: '083-456-7890',
      repairDescription: 'เปลี่ยนวาล์วเซรามิคและเทปพันเกลียวก๊อกน้ำอ่างล้างมือ ทดสอบเปิดปิดน้ำ 5 รอบ แรงดันปกติ',
      spareParts: [
        { id: 'p1', name: 'วาล์วเซรามิคก๊อกน้ำ 1/2 นิ้ว', quantity: 1, unitPrice: 150 },
        { id: 'p2', name: 'เทปพันเกลียวท่อน้ำ', quantity: 1, unitPrice: 25 },
      ],
      totalCost: 175,
      beforePhotoUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
      afterPhotoUrl: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80',
      submittedAt: '27 ส.ค. 2567 16:15',
    },
    satisfaction: {
      score: 5,
      tags: ['ช่างมาไว', 'ซ่อมเรียบร้อย', 'พูดจาสุภาพ'],
      comment: 'ช่างมาซ่อมเร็วมากครับ ตอนนี้น้ำไม่หยดแล้ว ขอบคุณครับ',
      ratedAt: '27 ส.ค. 2567 17:00',
      ratedBy: 'นายกิตติศักดิ์ แก้วมณี',
    },
    history: [
      { status: 'ส่งเรื่องแล้ว', timestamp: '27 ส.ค. 2567 14:00', note: 'แจ้งปัญหาผ่านระบบ' },
      { status: 'รับเรื่องแล้ว', timestamp: '27 ส.ค. 2567 14:30', note: 'เจ้าหน้าที่รับเรื่องและมอบหมายช่างนพดล' },
      { status: 'กำลังดำเนินการ', timestamp: '27 ส.ค. 2567 15:10', note: 'ช่างนพดลรับงานและเริ่มซ่อมแซม' },
      { status: 'รอตรวจสอบ', timestamp: '27 ส.ค. 2567 16:15', note: 'ช่างนพดลส่งงานและรายงานการซ่อม' },
      { status: 'เสร็จสิ้น', timestamp: '27 ส.ค. 2567 16:45', note: 'เจ้าหน้าที่ตรวจสอบงานและอนุมัติปิดงาน' },
    ],
  },
  {
    id: 'FC-004',
    category: 'อินเทอร์เน็ต',
    title: 'สายแลน/อินเทอร์เน็ตใช้งานไม่ได้',
    description: 'พอร์ตแลนโต๊ะอาจารย์ไม่มีสัญญาณ Wi-Fi หลุดบ่อยมาก',
    building: 'อาคาร A',
    floor: 'ชั้น 4',
    room: 'ห้อง 405',
    urgency: 'สูง',
    status: 'ส่งเรื่องแล้ว',
    assignee: 'ยังไม่ได้มอบหมาย',
    reporterId: '65000001',
    reporterName: 'นายกิตติศักดิ์ แก้วมณี',
    reporterPhone: '089-111-2233',
    createdAt: '30 ส.ค. 2567 08:45',
    updatedAt: '30 ส.ค. 2567 08:45',
    imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80',
    history: [
      { status: 'ส่งเรื่องแล้ว', timestamp: '30 ส.ค. 2567 08:45', note: 'สร้างรายการแจ้งปัญหาใหม่' },
    ],
  },
  {
    id: 'FC-005',
    category: 'โต๊ะ/เก้าอี้',
    title: 'เก้าอี้เลคเชอร์หัก 3 ตัว',
    description: 'ขาเก้าอี้หลุดและแผ่นรองเขียนโยก เกรงว่าจะเกิดอันตรายกับนักศึกษา',
    building: 'อาคาร B',
    floor: 'ชั้น 1',
    room: 'ห้อง 104',
    urgency: 'ต่ำ',
    status: 'รอตรวจสอบ',
    assignee: 'นายสมชาย ใจดี',
    technicianPhone: '081-234-5678',
    reporterId: '65000002',
    reporterName: 'นางสาวสุดารัตน์ คำดี',
    reporterPhone: '088-999-8877',
    createdAt: '26 ส.ค. 2567 16:20',
    updatedAt: '27 ส.ค. 2567 11:30',
    imageUrl: 'https://images.unsplash.com/photo-1580481077197-9844f24c30c3?auto=format&fit=crop&w=600&q=80',
    adminNote: 'ช่างสมชายส่งรายงานซ่อมแล้ว รอเจ้าหน้าที่ตรวจสอบปิดงาน',
    repairReport: {
      technicianName: 'นายสมชาย ใจดี',
      technicianPhone: '081-234-5678',
      repairDescription: 'ทำการเชื่อมเหล็กดามขาเก้าอี้ ขันน็อตยึดแผ่นเลคเชอร์ใหม่ทั้ง 3 ตัว แข็งแรงปลอดภัยพร้อมใช้งาน',
      spareParts: [
        { id: 'p1', name: 'น็อตยึดเก้าอี้ M6x30', quantity: 12, unitPrice: 5 },
        { id: 'p2', name: 'ลวดเชื่อมเหล็กกล้า', quantity: 1, unitPrice: 80 },
      ],
      totalCost: 140,
      beforePhotoUrl: 'https://images.unsplash.com/photo-1580481077197-9844f24c30c3?auto=format&fit=crop&w=600&q=80',
      afterPhotoUrl: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=600&q=80',
      submittedAt: '27 ส.ค. 2567 11:30',
    },
    history: [
      { status: 'ส่งเรื่องแล้ว', timestamp: '26 ส.ค. 2567 16:20', note: 'ส่งเรื่องแจ้งซ่อม' },
      { status: 'รับเรื่องแล้ว', timestamp: '26 ส.ค. 2567 17:00', note: 'เจ้าหน้าที่รับเรื่องและมอบหมายช่างสมชาย' },
      { status: 'กำลังดำเนินการ', timestamp: '27 ส.ค. 2567 08:30', note: 'ช่างสมชายรับงานและขนย้ายมาซ่อมแซม' },
      { status: 'รอตรวจสอบ', timestamp: '27 ส.ค. 2567 11:30', note: 'ช่างสมชายส่งงานพร้อมรูปถ่ายหลังซ่อม' },
    ],
  },
  {
    id: 'FC-006',
    category: 'คอมพิวเตอร์',
    title: 'เครื่องคอมพิวเตอร์เปิดไม่ติด',
    description: 'เครื่อง PC เครื่องที่ 12 ห้องปฏิบัติการคอมพิวเตอร์ 1 พัดลมไม่หมุน',
    building: 'อาคาร A',
    floor: 'ชั้น 3',
    room: 'ห้อง 301',
    urgency: 'ปานกลาง',
    status: 'เสร็จสิ้น',
    assignee: 'นายธีระ เน็ตเวิร์ก',
    technicianPhone: '084-567-8901',
    reporterId: '65000003',
    reporterName: 'นายวรวิทย์ ทองดี',
    reporterPhone: '086-555-4433',
    createdAt: '25 ส.ค. 2567 10:00',
    updatedAt: '25 ส.ค. 2567 14:30',
    imageUrl: 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&w=600&q=80',
    repairReport: {
      technicianName: 'นายธีระ เน็ตเวิร์ก',
      technicianPhone: '084-567-8901',
      repairDescription: 'เปลี่ยน Power Supply 550W ตัวใหม่ และทำความสะอาดฝุ่นภายในเคส ทดสอบรัน Windows 11 ได้ปกติ',
      spareParts: [
        { id: 'p1', name: 'Power Supply 550W 80+ Bronze', quantity: 1, unitPrice: 1250 },
      ],
      totalCost: 1250,
      beforePhotoUrl: 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&w=600&q=80',
      afterPhotoUrl: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=600&q=80',
      submittedAt: '25 ส.ค. 2567 13:50',
    },
    satisfaction: {
      score: 5,
      tags: ['ซ่อมเรียบร้อย', 'คุณภาพดีเยี่ยม', 'ช่างเชี่ยวชาญ'],
      comment: 'เปิดติดใช้งานได้เร็วเหมือนเดิมแล้วครับ',
      ratedAt: '25 ส.ค. 2567 15:00',
      ratedBy: 'นายวรวิทย์ ทองดี',
    },
    history: [
      { status: 'ส่งเรื่องแล้ว', timestamp: '25 ส.ค. 2567 10:00' },
      { status: 'รับเรื่องแล้ว', timestamp: '25 ส.ค. 2567 11:00' },
      { status: 'กำลังดำเนินการ', timestamp: '25 ส.ค. 2567 13:00' },
      { status: 'รอตรวจสอบ', timestamp: '25 ส.ค. 2567 13:50' },
      { status: 'เสร็จสิ้น', timestamp: '25 ส.ค. 2567 14:30', note: 'เปลี่ยน Power Supply ตัวใหม่เรียบร้อย' },
    ],
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    ticketId: 'FC-001',
    title: 'อัปเดตสถานะ: FC-001',
    message: 'ช่างสมชาย ใจดี ได้รับงานและเริ่มดำเนินการซ่อมเครื่องปรับอากาศแล้ว',
    timestamp: '28 ส.ค. 2567 11:00',
    read: false,
    type: 'status_update',
  },
  {
    id: 'notif-2',
    ticketId: 'FC-002',
    title: 'รับเรื่องแล้ว: FC-002',
    message: 'เจ้าหน้าที่อาคารสถานที่ได้รับเรื่องไฟห้องเรียนเสียแล้ว (มอบหมายช่างวิชัย สว่างศรี)',
    timestamp: '29 ส.ค. 2567 13:20',
    read: false,
    type: 'assigned',
  },
  {
    id: 'notif-3',
    ticketId: 'FC-003',
    title: 'ซ่อมเสร็จสิ้น: FC-003',
    message: 'ปัญหา ก๊อกน้ำรั่ว ดำเนินการแก้ไขเสร็จสิ้นเรียบร้อยแล้ว เชิญประเมินความพึงพอใจ',
    timestamp: '27 ส.ค. 2567 16:45',
    read: true,
    type: 'completed',
  },
  {
    id: 'notif-4',
    ticketId: 'FC-005',
    title: 'ช่างส่งงาน: FC-005',
    message: 'ช่างสมชาย ใจดี ได้ส่งงานซ่อมเก้าอี้เลคเชอร์แล้ว รอเจ้าหน้าที่ตรวจสอบ',
    timestamp: '27 ส.ค. 2567 11:30',
    read: false,
    type: 'review_required',
  },
];

const STORAGE_KEYS = {
  TICKETS: 'fixcollege_tickets_v2',
  NOTIFICATIONS: 'fixcollege_notifications_v2',
};

export const getSavedTickets = (): Ticket[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.TICKETS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error(e);
  }
  return INITIAL_TICKETS;
};

export const saveTickets = (tickets: Ticket[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
  } catch (e) {
    console.error(e);
  }
};

export const getSavedNotifications = (): NotificationItem[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error(e);
  }
  return INITIAL_NOTIFICATIONS;
};

export const saveNotifications = (notifs: NotificationItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
  } catch (e) {
    console.error(e);
  }
};
