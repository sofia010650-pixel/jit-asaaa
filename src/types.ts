/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VolunteerActivity {
  id: string;
  title: string;
  organizer: string;
  date: string;
  time: string;
  location: string;
  description: string;
  capacity: number;
  registeredCount: number;
  category: 'สิ่งแวดล้อม' | 'การศึกษา' | 'สุขภาพ' | 'พัฒนาชุมชน' | 'อื่นๆ';
  hours: number;
  image: string;
  thingsToPrepare?: string;
  createdAt: string;
}

export interface Registration {
  id: string;
  activityId: string;
  userName: string;
  userPhone: string;
  userEmail: string;
  userNote?: string;
  registeredAt: string;
  status: 'joined' | 'completed' | 'cancelled';
  checkedIn: boolean;
  checkedInAt?: string;
  certificateUrl?: string;
}

export interface TargetPersona {
  id: string;
  name: string;
  role: string;
  age: number;
  avatar: string;
  quote: string;
  whatTheySay: string[];
  whatTheyDo: string[];
  realInsight: string;
  expectedOutcomes: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  content: string;
  time: string;
  read: boolean;
  type: 'info' | 'success' | 'alert';
}
