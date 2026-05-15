export type UserRole = 'client' | 'counselor' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  bio?: string;
  specialization?: string[];
  availability?: {
    day: string;
    slots: string[];
  }[];
  contactInfo?: string;
  createdAt: string;
  updatedAt: string;
}

export type AppointmentStatus = 'pending' | 'approved' | 'rejected' | 'completed';
export type AppointmentType = 'online' | 'physical';

export interface Appointment {
  id: string;
  clientId: string;
  counselorId: string;
  dateTime: string;
  type: AppointmentType;
  status: AppointmentStatus;
  notes?: string;
  sessionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Tip {
  id: string;
  title: string;
  content: string;
  category: string;
  authorId: string;
  createdAt: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}
