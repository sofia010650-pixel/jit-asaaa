/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Home as HomeIcon, 
  Calendar, 
  MapPin, 
  Clock, 
  User, 
  Award, 
  Bell, 
  Plus, 
  Check, 
  CheckCircle2, 
  X, 
  ChevronRight, 
  Sparkles, 
  Share2, 
  Smartphone, 
  Users, 
  Sliders, 
  ChevronLeft, 
  FileText, 
  Database, 
  AlertTriangle, 
  RefreshCw, 
  Download, 
  Send, 
  Heart, 
  Filter,
  Info,
  CheckSquare,
  Building,
  ArrowRight,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { VolunteerActivity, Registration, TargetPersona, NotificationItem } from './types';
import { INITIAL_ACTIVITIES, TARGET_PERSONAS, INITIAL_NOTIFICATIONS } from './mockData';

export default function App() {
  // App simulated system roles: 'volunteer' (อาสาสมัคร) or 'organization' (หน่วยงาน/องค์กร)
  const [appRole, setAppRole] = useState<'volunteer' | 'organization'>('volunteer');

  // Interactive core states
  const [activities, setActivities] = useState<VolunteerActivity[]>(INITIAL_ACTIVITIES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  
  // Setup completed registrations to match the drawing's "12 hours total accumulated"
  const [registrations, setRegistrations] = useState<Registration[]>([
    {
      id: 'reg-mock-1',
      activityId: 'act-1', // Pluk Pa
      userName: 'ใจดี มากสุข',
      userPhone: '090-123-4567',
      userEmail: 'jaidee@email.com',
      registeredAt: '2026-05-24T08:00:00Z',
      status: 'completed',
      checkedIn: true,
      checkedInAt: '2026-05-25T08:00:00Z',
      certificateUrl: 'CERT-KA-8891'
    },
    {
      id: 'reg-mock-2',
      activityId: 'mock-act-2', // Teach
      userName: 'ใจดี มากสุข',
      userPhone: '090-123-4567',
      userEmail: 'jaidee@email.com',
      registeredAt: '2026-05-09T09:00:00Z',
      status: 'completed',
      checkedIn: true,
      checkedInAt: '2026-05-10T09:00:00Z',
      certificateUrl: 'CERT-KA-7762'
    },
    {
      id: 'reg-mock-3',
      activityId: 'mock-act-3', // Beach
      userName: 'ใจดี มากสุข',
      userPhone: '090-123-4567',
      userEmail: 'jaidee@email.com',
      registeredAt: '2026-05-10T07:00:00Z',
      status: 'completed',
      checkedIn: true,
      checkedInAt: '2026-05-11T07:00:00Z',
      certificateUrl: 'CERT-KA-6635'
    }
  ]);

  // Active Screen within the App Simulator (Mobile Frame)
  // Options: 'home', 'search', 'detail', 'register', 'my-activities', 'hours-cert', 'profile', 'notifications', 'org-dashboard', 'org-create'
  const [activeScreen, setActiveScreen] = useState<string>('home');
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);

  // States for dynamic search & filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ทั้งหมด');
  const [selectedLocation, setSelectedLocation] = useState<string>('ทั้งหมด');

  // Input states for registering an activity
  const [regForm, setRegForm] = useState({
    name: 'ใจดี มากสุข',
    phone: '090-123-4567',
    email: 'jaidee@email.com',
    note: ''
  });
  
  // App User Details (Simulated)
  const userStats = {
    name: 'ใจดี มากสุข',
    level: 2,
    points: 120,
    avatar: '👩',
  };

  // Certificate Modal State
  const [activeCertificateCode, setActiveCertificateCode] = useState<string | null>(null);
  const [activeCertificateActivity, setActiveCertificateActivity] = useState<string>('');
  const [activeCertificateHours, setActiveCertificateHours] = useState<number>(0);

  // --- Right Pane: Target Persona & AI Research Lounge ---
  const [activePersonaId, setActivePersonaId] = useState<string>('pers-1');
  const activePersona = TARGET_PERSONAS.find(p => p.id === activePersonaId) || TARGET_PERSONAS[0];

  // AI Chat Room
  const [chatInput, setChatInput] = useState('');
  const [chatHistoryByPersona, setChatHistoryByPersona] = useState<Record<string, Array<{ role: 'user' | 'model'; text: string }>>>({
    'pers-1': [
      { role: 'model', text: 'หวัดดีครับพี่! ผมแสตมป์เองครับ น้องๆ ม.ปลายวัย 17 มีไรคุยหรือถามผมเรื่องจิตอาสาได้เสมอนะ ขอมะลุมมะเลืองหาข้อมูลแป๊บ 555' }
    ],
    'pers-2': [
      { role: 'model', text: 'สวัสดีค่ะพี่ เกรซนะคะ กำลังเรียนบริหารปี 3 ค่ะ หาชั่วโมงกิจกรรมส่งคณะอยู่ มีประเด็นอะไรปวดหัวเกี่ยวกับการรับรองชั่วโมงแวะมาแชร์กันได้นะคะ!' }
    ],
    'pers-3': [
      { role: 'model', text: 'ดีครับ ผมสมชายนะ ทำงานออฟฟิศอยากแบ่งเวลาว่างมาช่วยสังคมบ้าง แต่ไม่รู้จะเริ่มสมัครยังไง มีอะไรปรึกษากันได้นะครับ' }
    ],
    'pers-4': [
      { role: 'model', text: 'สวัสดีจ้า ครูสมศรีนะจ๊ะ เป็นผู้ดูแลกิจกรรมขององค์กรสาธารณกุศล อยากหาเด็กๆ มาร่วมทำกิจกรรม ติดต่อถามทูลบริหารจัดการได้นะจ๊ะ' }
    ]
  });
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Dynamic AI Pain Point Generator
  const [painPointTopic, setPainPointTopic] = useState('จัดกิจกรรมจิตอาสาพัฒนาโรงเรียนชายขอบ');
  const [painPointsResult, setPainPointsResult] = useState<string[]>([]);
  const [isPainPointsLoading, setIsPainPointsLoading] = useState(false);

  // Co-creation / Suggest Activity Idea
  const [aiActivityTopic, setAiActivityTopic] = useState('อนุรักษ์ช้างป่าและสร้างแหล่งน้ำสัตว์');
  const [aiActivityCategory, setAiActivityCategory] = useState<'สิ่งแวดล้อม' | 'การศึกษา' | 'สุขภาพ' | 'พัฒนาชุมชน' | 'อื่นๆ'>('สิ่งแวดล้อม');
  const [suggestedActivity, setSuggestedActivity] = useState<any>(null);
  const [isSuggestLoading, setIsSuggestLoading] = useState(false);

  // Status for backend availability
  const [backendStatus, setBackendStatus] = useState<boolean | null>(null);

  // Check backend server connection on mount
  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'ok') {
          setBackendStatus(true);
        } else {
          setBackendStatus(false);
        }
      })
      .catch(() => setBackendStatus(false));
  }, []);

  // Sync simulated screens with Role
  useEffect(() => {
    if (appRole === 'volunteer') {
      if (activeScreen === 'org-dashboard' || activeScreen === 'org-create') {
        setActiveScreen('home');
      }
    } else {
      if (activeScreen !== 'org-dashboard' && activeScreen !== 'org-create') {
        setActiveScreen('org-dashboard');
      }
    }
  }, [appRole]);

  // Calculate accumulated hours from state registrations
  const totalHours = registrations
    .filter(r => r.status === 'completed')
    .reduce((sum, r) => {
      // Find matching activity to sum hours, or get from predefined mock activities
      const act = activities.find(a => a.id === r.activityId);
      if (act) return sum + act.hours;
      // Backup mock hours
      if (r.activityId === 'mock-act-2') return sum + 3; // สอนหนังสือ
      if (r.activityId === 'mock-act-3') return sum + 3; // เก็บขยะ
      return sum;
    }, 0);

  // Handle Volunteer Registration Submission
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActivityId) return;

    // Check if duplicate
    const alreadyRegistered = registrations.some(
      r => r.activityId === selectedActivityId && r.status !== 'cancelled'
    );
    if (alreadyRegistered) {
      alert('คุณลงทะเบียนเข้าร่วมกิจกรรมนี้ไปแล้ว!');
      setActiveScreen('my-activities');
      return;
    }

    const regId = 'reg-' + Math.random().toString(36).substr(2, 9);
    const newReg: Registration = {
      id: regId,
      activityId: selectedActivityId,
      userName: regForm.name,
      userPhone: regForm.phone,
      userEmail: regForm.email,
      userNote: regForm.note,
      registeredAt: new Date().toISOString(),
      status: 'joined',
      checkedIn: false
    };

    // Update quantities
    setActivities(prev => prev.map(act => {
      if (act.id === selectedActivityId) {
        return { ...act, registeredCount: Math.min(act.capacity, act.registeredCount + 1) };
      }
      return act;
    }));

    setRegistrations(prev => [newReg, ...prev]);

    // Push notification
    const selectedAct = activities.find(a => a.id === selectedActivityId);
    const newNotif: NotificationItem = {
      id: 'not-' + Date.now(),
      title: 'สมัครเข้าร่วมสำเร็จเรียบร้อย 🎉',
      content: `คุณได้ลงสมัครในกิจกรรม "${selectedAct?.title}" สำเร็จแล้ว รอการเช็คอินหน้างานเพื่อสะสม ${selectedAct?.hours} ชั่วโมง`,
      time: 'เมื่อสักครู่นี้',
      read: false,
      type: 'success'
    };
    setNotifications(prev => [newNotif, ...prev]);

    setActiveScreen('my-activities');
  };

  // Simulate Check-in at the location (QR code emulation)
  const handleSimulatedCheckIn = (regId: string) => {
    const reg = registrations.find(r => r.id === regId);
    if (!reg) return;

    const matchedAct = activities.find(a => a.id === reg.activityId);
    const actTitle = matchedAct ? matchedAct.title : 'กิจกรรมร่วมจิตอาสา';
    const hoursEarned = matchedAct ? matchedAct.hours : 4;
    const certCode = 'CERT-' + Math.floor(1000 + Math.random() * 9000);

    setRegistrations(prev => prev.map(item => {
      if (item.id === regId) {
        return {
          ...item,
          status: 'completed',
          checkedIn: true,
          checkedInAt: new Date().toISOString(),
          certificateUrl: certCode
        };
      }
      return item;
    }));

    // Add alert notification
    const newNotif: NotificationItem = {
      id: 'not-' + Date.now(),
      title: 'ก้าวอาสาเสร็จสมบูรณ์! 🏆',
      content: `คุณได้ทำการเช็คอินและเสร็จสิ้นกิจกรรม "${actTitle}" ได้รับชั่วโมงอาสาเพิ่ม ${hoursEarned} ชั่วโมง พร้อมดาวน์โหลด E-Certificate`,
      time: 'เมื่อสักครู่นี้',
      read: false,
      type: 'success'
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // Simulate Org Creating a project
  const [newActForm, setNewActForm] = useState({
    title: '',
    organizer: 'สถาบันเยาวชนสร้างสรรค์และอาสาพัฒนา',
    date: '15 สิงหาคม 2569',
    time: '09:00 - 16:00 น.',
    location: '',
    description: '',
    capacity: 30,
    category: 'การศึกษา' as any,
    hours: 6,
    thingsToPrepare: 'หน้ากากอนามัย, สมุดพกพา'
  });

  const handleCreateActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActForm.title || !newActForm.location || !newActForm.description) {
      alert('กรุณากรอกข้อมูลหลักให้ครบถ้วนก่อนเผยแพร่!');
      return;
    }

    const imageMap: Record<string, string> = {
      'สิ่งแวดล้อม': 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=500&q=80',
      'การศึกษา': 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=500&q=80',
      'สุขภาพ': 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=500&q=80',
      'พัฒนาชุมชน': 'https://images.unsplash.com/photo-1559027615-cd4451a1e50f?auto=format&fit=crop&w=500&q=80',
      'อื่นๆ': 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=500&q=80'
    };

    const newAct: VolunteerActivity = {
      id: 'act-' + (activities.length + 1),
      title: newActForm.title,
      organizer: newActForm.organizer,
      date: newActForm.date,
      time: newActForm.time,
      location: newActForm.location,
      description: newActForm.description,
      capacity: Number(newActForm.capacity),
      registeredCount: 0,
      category: newActForm.category,
      hours: Number(newActForm.hours),
      image: imageMap[newActForm.category] || imageMap['อื่นๆ'],
      thingsToPrepare: newActForm.thingsToPrepare,
      createdAt: new Date().toISOString()
    };

    setActivities(prev => [newAct, ...prev]);

    // Send global notification
    const alertNotif: NotificationItem = {
      id: 'not-' + Date.now(),
      title: 'มีภารกิจจิตอาสามาใหม่! 📢',
      content: `องค์กรเผยแพร่กิจกรรม "${newAct.title}" สะสมเวลา ${newAct.hours} ชม. ในพื้นที่ จ. ${newAct.location.split(' ')[0]}`,
      time: 'เมื่อตะกี๋',
      read: false,
      type: 'info'
    };
    setNotifications(prev => [alertNotif, ...prev]);

    alert('เผยแพร่แนวคิดกิจกรรมก้าวอาสาสำเร็จแล้ว! อาสาสมัครทุกคนจะเห็นข้อมูลค้นหาหน้าแอปทันที');
    setActiveScreen('org-dashboard');
  };

  // Organization approval simulation
  const handleApproveRegister = (regId: string) => {
    setRegistrations(prev => prev.map(r => {
      if (r.id === regId) {
        return {
          ...r,
          status: 'completed',
          checkedIn: true,
          checkedInAt: new Date().toISOString(),
          certificateUrl: 'CERT-KA-' + Math.floor(1000 + Math.random() * 9000)
        };
      }
      return r;
    }));
  };

  // API Call: Client to Express Server-Side Gemini Chat Roleplay
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput;
    setChatInput('');

    // Append user message immediately
    const currentHist = chatHistoryByPersona[activePersonaId] || [];
    const updatedWithUser = [...currentHist, { role: 'user' as const, text: userText }];
    setChatHistoryByPersona(prev => ({
      ...prev,
      [activePersonaId]: updatedWithUser
    }));

    setIsChatLoading(true);

    try {
      const response = await fetch('/api/gemini/roleplay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personaName: activePersona.name,
          personaRole: activePersona.role,
          userQuery: userText,
          messageHistory: currentHist.slice(-4) // Pass last few rounds for context
        })
      });

      const data = await response.json();
      if (response.ok && data.text) {
        setChatHistoryByPersona(prev => ({
          ...prev,
          [activePersonaId]: [...updatedWithUser, { role: 'model' as const, text: data.text }]
        }));
      } else {
        throw new Error(data.error || 'Failed response code');
      }
    } catch (err) {
      console.error(err);
      // Client-side fail-safe simulation if no api response
      const fallbackReplies: Record<string, string> = {
        'pers-1': 'คือออ... เอาจริงๆ กิจกรรมมันก็มีนะพี่ แต่มันกระจายตามเฟสตามไลน์ กลุ่มมหาลัยบ้าง เพจสมาคมบ้าง คือกมตาเยอะมาก คนแชร์รัวๆ จนหาโพสต์แรกไม่เจออ่ะพี่ สมัครไม่ทันเพื่อนตล๊อดด',
        'pers-2': 'เกรซว่าจุดที่แย่ที่สุดคือระบบอนุมัติเอกสารค่ะ ทำเสร็จรอกระดาษจากครูอาสาเป็นเดือนๆ ไม่สะดวกเล๊ยยย อยากได้พอร์ตฟอลิโอออนไลน์แบบนี้สุดใจค่ะ',
        'pers-3': 'เหนื่อยกับระยะทางแหละครับ บางทีเห็นรับสมัครน่าทำมากแต่ต้องขับรถข้ามจังหวัด 3-4 ร้อยโล แถมไม่ชัวร์ว่างานดีจริงปะ ก็เลยขอโอนเงินทำบุญแทนตลอดเลยย',
        'pers-4': 'จัดงานทีประสานคนหน้าซีดเลยจ้า บางทีเด็กบอกจะมา 30 คนถึงเวลาโผล่มา 10 คน งานเสียหายเลย อยากได้ระบบเช็คชื่อสแกนไวๆ ทันใจเด็กจ่ะ'
      };
      const replay = fallbackReplies[activePersonaId] || 'อืม... เรื่องนี้ฉันเห็นด้วยที่สุดเลยค่ะ เป็นประเด็นลึกๆ ที่ทำให้ทุกคนท้อใจเวลาเริ่มทำจิตอาสาจริงๆ นะ';
      setChatHistoryByPersona(prev => ({
        ...prev,
        [activePersonaId]: [...updatedWithUser, { role: 'model' as const, text: `[Simulated] ${replay}` }]
      }));
    } finally {
      setIsChatLoading(false);
    }
  };

  // API Call: Pain Points Generator
  const generatePainPoints = async () => {
    if (!painPointTopic.trim()) return;
    setIsPainPointsLoading(true);
    setPainPointsResult([]);

    try {
      const response = await fetch('/api/gemini/painpoints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personaName: activePersona.name,
          personaRole: activePersona.role,
          topic: painPointTopic
        })
      });
      const data = await response.json();
      if (response.ok && data.text) {
        // Parse results by splitting lines
        const lines = data.text.split('\n').filter((l: string) => l.trim().length > 2);
        setPainPointsResult(lines);
      } else {
        throw new Error(data.error || 'Server returned invalid schema');
      }
    } catch (err) {
      console.error(err);
      // Generate client-side realistic fallback
      setTimeout(() => {
        setPainPointsResult([
          `1. ข้อมูลรายละเอียดกระจัดกระจาย ไม่ชัดเจนเลยว่าจัดที่ไหน แผนที่ปักหมุดมั่ว หรือไม่มีเบอร์ติดต่อคนจัดตรงๆ คุยไม่รู้เรื่อง`,
          `2. เดินทางไปสถานที่จัดงงมาก ยิ่งในป่าเขาใหญ่หรือชายคลองไม่มีที่จอดรถ ไม่มีรถสองแถวผ่าน เดินเท้าทุลักทุเลสุดพลัง`,
          `3. อุปกรณ์ที่สั่งให้เตรียมมาล่วงหน้าไม่บอกชัดๆ พอไปถึงหน้างานบอกไม่มีของแจก ต้องยืนเฉยๆ ร้อนๆ เสียเวลาก้าวทำดีมาก`,
          `4. การประสานคิวคนอาสายุ่งยาก ไปถึงหัวหน้าคุมงานไม่พร้อม บรีฟมึนๆ งงๆ จนคนร่วมเกี่ยงไปเกี่ยงมา ไม่มีระบบสากล`,
          `5. ทำดีแทบตายประจักษ์แก่สังคม แต่ไม่มีระบบออกใบรับรองสากลรองรับให้เอาชั่วโมงไปลงทะเบียนคัดเลือกนักศึกษายังไงเลยคุณ`
        ]);
      }, 700);
    } finally {
      setIsPainPointsLoading(false);
    }
  };

  // API Call: Co-create & import suggested activity to the app structure
  const requestSuggestActivity = async () => {
    setIsSuggestLoading(true);
    setSuggestedActivity(null);

    try {
      const response = await fetch('/api/gemini/suggest-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personaName: activePersona.name,
          topic: aiActivityTopic,
          category: aiActivityCategory
        })
      });
      const data = await response.json();
      if (response.ok) {
        setSuggestedActivity(data);
      } else {
        throw new Error(data.error || 'Failed co-create request');
      }
    } catch (err) {
      console.error(err);
      // Realistic prompt fallback
      setTimeout(() => {
        setSuggestedActivity({
          title: `จิตอาสา:สร้างฝายฝากรักและปลูกโป่งอาหารสัตว์ธรรมชาติ`,
          description: `โครงการบูรณาการพึ่งพาสิ่งแวดล้อมเพื่อสร้างฝายชะลอน้ำแบบกึ่งถาวร และสร้างแนวโป่งเทียมธรรมชาติในผืนป่าทับลาน ชุมชนอนุรักษ์ธรรมชาติห่อมรัก เพื่อเติมสารอาหารให้แนวป่า ป้องกันช้างออกมาระรานพืชสวนประชากร`,
          location: 'ป่าชุมชนทับลานพัฒนา อ.วังน้ำเขียว จ.นครราชสีมา',
          hours: 8,
          thingsToPrepare: 'ถุงมือผ้าดิบ, กระบอกน้ำช่วนลดขยะคาร์บอน, รองเท้าลุยโคลน'
        });
      }, 800);
    } finally {
      setIsSuggestLoading(false);
    }
  };

  // Convert Co-creation to direct app live activity
  const acceptCoCreatedActivity = () => {
    if (!suggestedActivity) return;

    const newAct: VolunteerActivity = {
      id: 'act-suggested-' + Date.now(),
      title: suggestedActivity.title,
      organizer: 'AI ร่วมสร้างกับโครงการก้าวอาสา',
      date: '12 กันยายน 2569',
      time: '08:30 - 16:30 น.',
      location: suggestedActivity.location,
      description: suggestedActivity.description,
      capacity: 40,
      registeredCount: 0,
      category: aiActivityCategory,
      hours: Number(suggestedActivity.hours || 6),
      image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=500&q=80',
      thingsToPrepare: suggestedActivity.thingsToPrepare,
      createdAt: new Date().toISOString()
    };

    setActivities(prev => [newAct, ...prev]);

    // Push notification
    const newNotif: NotificationItem = {
      id: 'not-' + Date.now(),
      title: 'โครงการร่วมออกแบบผ่าน AI เผยแพร่แล้ว! ✨',
      content: `กิจกรรม "${newAct.title}" ได้รับการบรรจุเข้าสู่ระเบียบค่ายอาสาเรียบร้อยแล้ว ค้นหาเพื่อสมัครได้ทันที`,
      time: 'เมื่อตะกี๋',
      read: false,
      type: 'success'
    };
    setNotifications(prev => [newNotif, ...prev]);

    // Switch screen to find & select
    setActiveScreen('search');
    setSearchQuery(newAct.title);
    setSuggestedActivity(null);
  };

  // Filter activities based on parameters
  const filteredActivities = activities.filter(act => {
    const matchesSearch = act.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          act.organizer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          act.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'ทั้งหมด' || act.category === selectedCategory;
    
    let matchesLoc = true;
    if (selectedLocation !== 'ทั้งหมด') {
      matchesLoc = act.location.includes(selectedLocation);
    }

    return matchesSearch && matchesCategory && matchesLoc;
  });

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-slate-800 antialiased font-sans flex flex-col md:overflow-x-hidden" id="app-root">
      
      {/* HEADER BAR */}
      <header className="bg-white border-b border-[#E5E5DF] sticky top-0 z-40 px-4 md:px-8 py-3.5 shadow-xs" id="main-header">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-2.5">
            <div className="bg-emerald-500 text-white w-10 h-10 rounded-xl flex items-center justify-center font-bold tracking-wider relative overflow-hidden shadow-md shadow-emerald-200/40">
              <span className="text-xl font-serif font-bold">ก</span>
              <div className="absolute top-0 left-0 w-full h-full bg-linear-to-tr from-white/20 to-transparent"></div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-1.5 font-serif tracking-tight">
                ก้าวอาสา <span className="text-emerald-500 text-xs font-semibold px-2 py-0.5 bg-emerald-50 border border-emerald-200 rounded-full font-sans">Good Deed</span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">รวมพลังทำดีครบวงจร สะดวก ง่าย และโปร่งใส</p>
            </div>
          </div>

          {/* Core System Info */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-lg text-xs font-mono font-medium text-slate-700 transition">
              <Database className="w-4 h-4 text-emerald-500" />
              <span>ดาด้าเอนจิ้น: </span>
              {backendStatus ? (
                <span className="text-emerald-600 font-bold">เชื่อมต่อเซิร์ฟเวอร์เสร็จ</span>
              ) : (
                <span className="text-amber-600 font-bold">จำลองโลคอลสเตต</span>
              )}
            </div>

            <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 px-2 py-1.5 rounded-md border border-slate-200">
              <Info className="w-3.5 h-3.5 text-slate-400" />
              <span>รหัสห้อง: <span className="font-mono text-emerald-600 font-bold">TH-2026-ARSA</span></span>
            </div>
          </div>

        </div>
      </header>

      {/* WORKSPACE CONTAINER WITH BENTO/SPLIT LAYOUT */}
      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1" id="main-content">
        
        {/* LEFT / CENTER COLUMN - THE VOLUNTEER & ORG WEB-MOBILE APP SIMULATOR */}
        <section className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6" id="app-simulator-section">
          
          {/* CONTROL BAR: MODE CONTROLLER */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">โหมดการแกล้งจำลองการใช้งาน (Simulation Mode)</h2>
              <p className="text-xs text-slate-400 mt-0.5">เลือกบทบาทของคุณ เพื่อจำลองประสบการณ์หน้าระบบ</p>
            </div>
            
            <div className="flex bg-slate-100 p-1 rounded-xl w-fit border border-slate-200 Self-start">
              <button 
                id="btn-role-vol"
                onClick={() => setAppRole('volunteer')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  appRole === 'volunteer' 
                    ? 'bg-white text-emerald-600 shadow-xs ring-1 ring-black/5 font-semibold' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <User className="w-4 h-4" />
                อาสาสมัคร (Students)
              </button>
              <button 
                id="btn-role-org"
                onClick={() => setAppRole('organization')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  appRole === 'organization' 
                    ? 'bg-white text-sky-600 shadow-xs ring-1 ring-black/5 font-semibold' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building className="w-4 h-4" />
                หน่วยงาน (Organization)
              </button>
            </div>
          </div>

          {/* THE DIGITAL APP FRAME */}
          <div className="bg-slate-950 p-3 md:p-5 rounded-[40px] shadow-2xl border-4 border-slate-800 flex flex-col relative overflow-hidden" id="phone-frame">
            
            {/* Ambient glare on the phone screen */}
            <div className="absolute top-0 right-1/4 w-96 h-96 bg-white/5 rounded-full pointer-events-none -mr-40 -mt-40 blur-3xl"></div>
            
            {/* Simulated Phone Notch */}
            <div className="h-6 w-full flex items-center justify-center absolute top-0 left-0 bg-slate-950 z-30">
              <div className="w-32 h-4 bg-slate-900 rounded-b-xl flex items-center justify-around px-4">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-800"></div>
                <div className="w-12 h-1.5 rounded-full bg-slate-800"></div>
                <div className="w-2 h-2 rounded-full bg-slate-800"></div>
              </div>
            </div>

            {/* SCREEN CANVAS (Light theme inside the device) */}
            <div className="bg-white rounded-[28px] overflow-hidden flex flex-col h-[650px] relative mt-2 text-[#2D2D2A] border border-[#E5E5DF]" id="phone-screen">
              
              {/* TOP APP STATUS BAR / HEADER */}
              <div className="bg-emerald-600 text-white pt-5 px-5 pb-4 flex items-center justify-between shadow-xs relative" id="app-screen-header">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center font-serif font-bold text-sm">
                    ก
                  </div>
                  <span className="font-serif font-bold text-sm tracking-wide italic">ก้าวอาสา (Good Deed)</span>
                </div>

                <div className="flex items-center gap-3">
                  {/* Notifications Alert icon */}
                  <button 
                    id="btn-app-notif"
                    onClick={() => setActiveScreen('notifications')}
                    className="p-1.5 rounded-lg hover:bg-white/10 transition relative cursor-pointer"
                  >
                    <Bell className="w-4 h-4" />
                    {notifications.some(n => !n.read) && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-emerald-600 animate-pulse"></span>
                    )}
                  </button>

                  {/* Profile small avatar */}
                  <button 
                    id="btn-app-profile"
                    onClick={() => setActiveScreen('profile')}
                    className="w-7.5 h-7.5 rounded-full bg-emerald-700 aspect-square flex items-center justify-center text-sm font-semibold border border-white/20 hover:scale-105 transition"
                  >
                    {userStats.avatar}
                  </button>
                </div>
              </div>

              {/* SCREEN CONTENT AREA (SCROLLABLE) */}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-[#f8fafc]" id="screen-viewport">
                
                <AnimatePresence mode="wait">
                  
                  {/* SCREEN 1: HOME */}
                  {activeScreen === 'home' && (
                    <motion.div 
                      key="home-screen"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex flex-col gap-4"
                    >
                      {/* Interactive Greeting Banner */}
                      <div className="bg-linear-to-r from-emerald-500 to-teal-600 text-white rounded-2xl p-4 shadow-sm relative overflow-hidden">
                        <div className="absolute right-0 bottom-0 opacity-15 overflow-hidden translate-x-4 translate-y-4">
                          <Award className="w-24 h-24 stroke-[1.2]" />
                        </div>
                        <span className="text-[10px] uppercase font-bold tracking-wider bg-white/20 text-emerald-100 px-2 py-0.5 rounded-full">ก้าวที่สำคัญของหัวใจ</span>
                        <h3 className="text-base font-bold mt-1.5">มาร่วมทำความดีไปด้วยกัน</h3>
                        <p className="text-xs text-emerald-100 mt-1 max-w-[80%]">ค้นหา สมัคร ติดตามพอร์ต และเก็บชั่วโมงง่ายๆ ในสัมผัสเดียว</p>
                        
                        <div className="mt-3 flex items-center justify-between pt-2 border-t border-white/10 text-[11px] text-emerald-50">
                          <span>ชั่วโมงสะสมสะดุดตาปีนี้: <strong>{totalHours} ชม.</strong></span>
                          <button 
                            id="home-view-certs"
                            onClick={() => setActiveScreen('hours-cert')}
                            className="bg-white text-emerald-600 font-semibold px-2 py-1 rounded-sm flex items-center gap-0.5 cursor-pointer hover:bg-emerald-50"
                          >
                            ดูใบรับรอง <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Rapid Quick Search Bar */}
                      <div className="relative">
                        <input
                          id="search-input-mock"
                          type="text"
                          placeholder="ค้นหากิจกรรม จิตอาสา พื้นที่ หรือจังหวัด..."
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setActiveScreen('search');
                          }}
                          className="w-full text-xs pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white shadow-xs focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                        />
                        <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                      </div>

                      {/* Categories (หมวดหมู่กิจกรรม) */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-xs font-bold text-slate-900">หมวดหมู่กิจกรรมจิตอาสา</h4>
                        </div>
                        <div className="grid grid-cols-5 gap-1.5 text-center">
                          {[
                            { id: 'สิ่งแวดล้อม', label: 'สิ่งแวดล้อม', icon: '🌲', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
                            { id: 'การศึกษา', label: 'การศึกษา', icon: '📚', color: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
                            { id: 'สุขภาพ', label: 'สุขภาพ', icon: '❤️', color: 'bg-rose-50 text-rose-600 border-rose-100' },
                            { id: 'พัฒนาชุมชน', label: 'พัฒนาสังคม', icon: '🏡', color: 'bg-amber-50 text-amber-600 border-amber-100' },
                            { id: 'อื่นๆ', label: 'อื่นๆ', icon: '⭐️', color: 'bg-slate-50 text-slate-600 border-slate-100' }
                          ].map(cat => (
                            <button
                              key={cat.id}
                              id={`category-icon-${cat.id}`}
                              onClick={() => {
                                setSelectedCategory(cat.id);
                                setActiveScreen('search');
                              }}
                              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition border text-slate-700 hover:scale-105 cursor-pointer ${
                                selectedCategory === cat.id ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/50' : 'border-slate-100 bg-white'
                              }`}
                            >
                              <span className="text-lg">{cat.icon}</span>
                              <span className="text-[9px] font-medium leading-tight truncate w-full">{cat.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Featured Activities Horizontal Scrolling or List */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-xs font-bold text-slate-900">กิจกรรมแนะนำสำหรับคุณ 🔥</h4>
                          <button 
                            id="home-view-all-acts"
                            onClick={() => {
                              setSelectedCategory('ทั้งหมด');
                              setActiveScreen('search');
                            }} 
                            className="text-[10px] text-emerald-600 font-semibold hover:underline"
                          >
                            ดูทั้งหมด
                          </button>
                        </div>

                        <div className="flex flex-col gap-3">
                          {activities.slice(0, 3).map(act => {
                            const isReg = registrations.some(r => r.activityId === act.id && r.status !== 'cancelled');
                            return (
                              <div 
                                key={act.id} 
                                id={`featured-card-${act.id}`}
                                className="bg-white rounded-xl border border-slate-100 p-3 shadow-xs flex gap-3 hover:border-slate-200 hover:shadow-xs transition"
                              >
                                <img 
                                  src={act.image} 
                                  alt={act.title} 
                                  className="w-16 h-16 rounded-lg object-cover bg-slate-100 flex-shrink-0"
                                />
                                <div className="flex-1 min-w-0 flex flex-col justify-between">
                                  <div>
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-sm bg-emerald-50 text-emerald-600 border border-emerald-100">
                                        {act.category}
                                      </span>
                                      <div className="flex items-center gap-0.5 text-slate-500 font-mono text-[9px]">
                                        <Clock className="w-2.5 h-2.5" />
                                        <span>{act.hours} ชม.</span>
                                      </div>
                                    </div>
                                    <h5 className="text-xs font-bold text-slate-800 mt-1 lines-clamp-1 truncate">{act.title}</h5>
                                    <div className="flex items-center gap-1 text-slate-400 mt-0.5">
                                      <MapPin className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                                      <span className="text-[9px] truncate">{act.location}</span>
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-50">
                                    <span className="text-[9px] text-slate-400">สมัครแล้ว {act.registeredCount}/{act.capacity} คน</span>
                                    <button
                                      id={`btn-view-detail-${act.id}`}
                                      onClick={() => {
                                        setSelectedActivityId(act.id);
                                        setActiveScreen('detail');
                                      }}
                                      className={`text-[9.5px] px-2 py-1 rounded-md font-semibold cursor-pointer ${
                                        isReg 
                                          ? 'bg-slate-100 text-slate-500' 
                                          : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                                      }`}
                                    >
                                      {isReg ? 'ลงทะเบียนแล้ว' : 'ดูรายละเอียด'}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Quick bottom motivation indicator */}
                      <div className="bg-amber-50 rounded-xl border border-amber-100 p-2.5 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-500 shrink-0 animate-pulse" />
                        <span className="text-[10px] text-amber-700 leading-normal">
                          <strong>รู้หรือไม่?</strong> เกณฑ์พอร์ตทำดีต้องการชั่วโมงการก้าวอาสาตั้งแต่ 24 ชั่วโมงขึ้นไปเพื่อสร้างความโดดเด่นสะดุดตา! ร่วมทำความดีกันเถอะ
                        </span>
                      </div>

                    </motion.div>
                  )}

                  {/* SCREEN 2: SEARCH / FILTER ACTIVITIES */}
                  {activeScreen === 'search' && (
                    <motion.div 
                      key="search-screen"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex flex-col gap-3"
                    >
                      <div className="flex items-center gap-2">
                        <button 
                          id="btn-search-back-home"
                          onClick={() => setActiveScreen('home')}
                          className="p-1 rounded-lg hover:bg-slate-100"
                        >
                          <ChevronLeft className="w-5 h-5 text-slate-600" />
                        </button>
                        <h4 className="text-xs font-bold text-slate-800">ค้นหากิจกรรมก้าวอาสา</h4>
                      </div>

                      {/* Live Inputs & Filter settings */}
                      <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-3xs flex flex-col gap-2.5">
                        <div className="relative">
                          <input
                            id="search-input-actual"
                            type="text"
                            placeholder="ค้นหารายละเอียดกิจกรรม..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full text-xs pl-8 pr-8 py-2 rounded-lg border border-slate-200 outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                          <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                          {searchQuery && (
                            <button 
                              id="btn-clear-search"
                              onClick={() => setSearchQuery('')}
                              className="absolute right-2.5 top-2.5 p-0.5 rounded-full hover:bg-slate-100"
                            >
                              <X className="w-3 h-3 text-slate-400" />
                            </button>
                          )}
                        </div>

                        {/* Filter criteria list */}
                        <div className="flex flex-wrap gap-1.5">
                          <select 
                            id="filter-category"
                            value={selectedCategory} 
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="text-[10px] bg-slate-50 border border-slate-200 rounded-md px-2 py-1 outline-none text-slate-700"
                          >
                            <option value="ทั้งหมด">📦 หมวดหมู่: ทั้งหมด</option>
                            <option value="สิ่งแวดล้อม">🌲 สิ่งแวดล้อม</option>
                            <option value="การศึกษา">📚 การศึกษา</option>
                            <option value="สุขภาพ">❤️ สุขภาพ</option>
                            <option value="พัฒนาชุมชน">🏡 พัฒนาสังคม</option>
                            <option value="อื่นๆ">⭐️ อื่นๆ</option>
                          </select>

                          <select 
                            id="filter-location"
                            value={selectedLocation} 
                            onChange={(e) => setSelectedLocation(e.target.value)}
                            className="text-[10px] bg-slate-50 border border-slate-200 rounded-md px-2 py-1 outline-none text-slate-700"
                          >
                            <option value="ทั้งหมด">📍 พื้นที่: ทั้งหมด</option>
                            <option value="กรุงเทพ">กรุงเทพมหานคร</option>
                            <option value="นครราชสีมา">นครราชสีมา</option>
                            <option value="หนองคาย">หนองคาย</option>
                            <option value="ชลบุรี">ชลบุรี</option>
                            <option value="ปทุมธานี">ปทุมธานี</option>
                          </select>
                        </div>
                      </div>

                      {/* Activities Result List */}
                      <div className="flex flex-col gap-2.5 max-h-[460px] overflow-y-auto pr-1">
                        {filteredActivities.length === 0 ? (
                          <div className="text-center py-10 bg-white rounded-xl border border-slate-100 flex flex-col items-center gap-2">
                            <AlertTriangle className="w-8 h-8 text-slate-300" />
                            <p className="text-xs font-bold text-slate-500">ไม่พบกิจกรรมที่รหัสค้นหาตรงกัน</p>
                            <p className="text-[10px] text-slate-400 px-4">ลองปรับคีย์เวิร์ด หรือหมวดหมู่แถบกรอง เพื่อเพิ่มผลลัพธ์</p>
                          </div>
                        ) : (
                          filteredActivities.map(act => {
                            const isReg = registrations.some(r => r.activityId === act.id && r.status !== 'cancelled');
                            return (
                              <div
                                key={act.id}
                                id={`search-item-${act.id}`}
                                className="bg-white p-3 rounded-xl border border-slate-100 shadow-3xs flex flex-col gap-2 relative overflow-hidden"
                              >
                                <div className="flex gap-2.5">
                                  <img 
                                    src={act.image} 
                                    alt={act.title} 
                                    className="w-14 h-14 rounded-lg object-cover shrink-0" 
                                  />
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[8px] font-semibold px-2 py-0.5 rounded-sm bg-emerald-50 text-emerald-600 border border-emerald-100">
                                        {act.category}
                                      </span>
                                      <span className="text-[9px] font-mono text-emerald-600 font-bold bg-slate-50 px-1.5 py-0.5 rounded-md flex items-center gap-0.5 border border-slate-100">
                                        <Clock className="w-2.5 h-2.5" /> {act.hours} ชม.
                                      </span>
                                    </div>
                                    <h4 className="text-xs font-bold text-slate-800 mt-1 lines-clamp-1 truncate">{act.title}</h4>
                                    <div className="flex items-center gap-1 text-slate-400 text-[10px] mt-0.5">
                                      <MapPin className="w-3 h-3 text-slate-400" />
                                      <span className="truncate">{act.location}</span>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="flex items-center justify-between pt-1.5 border-t border-slate-50 text-[10px]">
                                  <span className="text-slate-400">ว่างอีก {act.capacity - act.registeredCount} ที่นั่ง (จาก {act.capacity} คน)</span>
                                  <button
                                    id={`search-detail-btn-${act.id}`}
                                    onClick={() => {
                                      setSelectedActivityId(act.id);
                                      setActiveScreen('detail');
                                    }}
                                    className={`px-3 py-1 rounded-md font-bold cursor-pointer ${
                                      isReg 
                                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                                        : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-3xs'
                                    }`}
                                  >
                                    {isReg ? 'เป็นสมาชิกแล้ว 👤' : 'ก้าวอาสาเลย'}
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* SCREEN 3: ACTIVITY DETAIL */}
                  {activeScreen === 'detail' && selectedActivityId && (() => {
                    const act = activities.find(a => a.id === selectedActivityId);
                    if (!act) return <p>ไม่พบกิจกรรมดังกล่าว</p>;
                    const isReg = registrations.some(r => r.activityId === act.id && r.status !== 'cancelled');
                    return (
                      <motion.div 
                        key="detail-screen"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col gap-3"
                      >
                        <div className="flex items-center justify-between">
                          <button 
                            id="btn-detail-back"
                            onClick={() => setActiveScreen('search')}
                            className="p-1 rounded-lg hover:bg-slate-100 flex items-center gap-0.5 text-slate-600 text-xs"
                          >
                            <ChevronLeft className="w-5 h-5" /> กลับค้นหา
                          </button>
                          <Share2 className="w-4 h-4 text-slate-400 hover:text-slate-600 cursor-pointer" />
                        </div>

                        <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-xs flex flex-col">
                          {/* Banner image */}
                          <div className="relative h-32 bg-slate-100">
                            <img src={act.image} alt={act.title} className="w-full h-full object-cover" />
                            <div className="absolute top-2 left-2 bg-slate-900/70 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-md">
                              หมวด: {act.category}
                            </div>
                          </div>

                          <div className="p-4 flex flex-col gap-2.5">
                            <div>
                              <h3 className="text-sm font-bold text-slate-900 leading-snug">{act.title}</h3>
                              <p className="text-[10px] text-slate-400 mt-0.5">โดย: {act.organizer}</p>
                            </div>

                            {/* Core stats grid */}
                            <div className="grid grid-cols-2 gap-2 text-[10px] border-y border-slate-100 py-2.5 my-1">
                              <div className="flex items-center gap-1.5 text-slate-600">
                                <Calendar className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                <span className="truncate">{act.date}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-600">
                                <Clock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                <span>{act.time} ({act.hours} ชม.)</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-600">
                                <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                <span className="truncate">{act.location}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-600">
                                <Users className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                <span>รับ {act.capacity} คน (สมัครแล้ว {act.registeredCount} คน)</span>
                              </div>
                            </div>

                            {/* Description */}
                            <div>
                              <h4 className="text-[11px] font-bold text-slate-800">รายละเอียดโครงการ</h4>
                              <p className="text-[10.5px] text-slate-500 leading-relaxed mt-1 text-justify">
                                {act.description}
                              </p>
                            </div>

                            {/* Things to prepare */}
                            {act.thingsToPrepare && (
                              <div className="bg-emerald-50/50 rounded-xl p-2.5 border border-emerald-100 text-[10.5px]">
                                <h4 className="font-bold text-slate-700 flex items-center gap-1">
                                  🎒 สิ่งที่ต้องจัดเตรียม
                                </h4>
                                <p className="text-slate-600 mt-0.5 leading-snug">{act.thingsToPrepare}</p>
                              </div>
                            )}

                            {/* CTA Action button */}
                            <div className="mt-2">
                              {isReg ? (
                                <button
                                  id="detail-view-my-acts"
                                  onClick={() => setActiveScreen('my-activities')}
                                  className="w-full bg-slate-100 border border-slate-200 text-slate-600 font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <CheckSquare className="w-4 h-4 text-emerald-500" /> สมัครแล้ว (ดูประวัติที่ 'กิจกรรมของฉัน')
                                </button>
                              ) : (
                                <button
                                  id="detail-go-register"
                                  onClick={() => setActiveScreen('register')}
                                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 px-4 rounded-xl text-xs shadow-md shadow-emerald-100 flex items-center justify-center gap-1 cursor-pointer transition-transform active:scale-98"
                                >
                                  สมัครเข้าร่วมกิจกรรมนี้
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })()}

                  {/* SCREEN 4: SUBMIT REGISTRATION */}
                  {activeScreen === 'register' && selectedActivityId && (() => {
                    const act = activities.find(a => a.id === selectedActivityId);
                    if (!act) return <p>ไม่พบข้อมูลกิจกรรม</p>;
                    return (
                      <motion.div 
                        key="register-form-screen"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col gap-3"
                      >
                        <div className="flex items-center gap-2">
                          <button 
                            id="btn-reg-back"
                            onClick={() => setActiveScreen('detail')}
                            className="p-1 rounded-lg hover:bg-slate-100"
                          >
                            <ChevronLeft className="w-5 h-5 text-slate-600" />
                          </button>
                          <h4 className="text-xs font-bold text-slate-800">ส่งแบบฟอร์มก้าวเข้าร่วม</h4>
                        </div>

                        {/* Top Summary Card of the activity */}
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex gap-2">
                          <img src={act.image} alt="" className="w-12 h-12 rounded object-cover" />
                          <div className="min-w-0">
                            <h5 className="text-[11px] font-bold text-slate-800 truncate">{act.title}</h5>
                            <p className="text-[9.5px] text-slate-500 truncate">{act.organizer}</p>
                            <p className="text-[9px] text-emerald-600 font-medium">เก็บเวลาสะสม: <strong>{act.hours} ชม.</strong> | วันที่ {act.date}</p>
                          </div>
                        </div>

                        {/* Core Form Registration */}
                        <form onSubmit={handleRegisterSubmit} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col gap-3">
                          <h4 className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-1">ข้อมูลผู้ก้าวสมัคร</h4>
                          
                          <div className="flex flex-col gap-1">
                            <label className="text-[9.5px] font-bold text-slate-500">ชื่อ - นามสกุลจริง (สำหรับลงใบประกาศ)</label>
                            <input
                              id="reg-input-name"
                              type="text"
                              required
                              value={regForm.name}
                              onChange={(e) => setRegForm(prev => ({ ...prev, name: e.target.value }))}
                              placeholder="กรอกชื่อและนามสกุลจริง..."
                              className="text-xs px-2.5 py-1.5 rounded-md border border-slate-200 focus:ring-1 focus:ring-emerald-500 outline-none"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[9.5px] font-bold text-slate-500">เบอร์โทรศัพท์มือถือ</label>
                            <input
                              id="reg-input-phone"
                              type="tel"
                              required
                              value={regForm.phone}
                              onChange={(e) => setRegForm(prev => ({ ...prev, phone: e.target.value }))}
                              placeholder="เช่น 090-123-4567..."
                              className="text-xs px-2.5 py-1.5 rounded-md border border-slate-200 focus:ring-1 focus:ring-emerald-500 outline-none"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[9.5px] font-bold text-slate-500">อีเมลลงทะเบียน</label>
                            <input
                              id="reg-input-email"
                              type="email"
                              required
                              value={regForm.email}
                              onChange={(e) => setRegForm(prev => ({ ...prev, email: e.target.value }))}
                              placeholder="ตัวอย่าง myname@email.com..."
                              className="text-xs px-2.5 py-1.5 rounded-md border border-slate-200 focus:ring-1 focus:ring-emerald-500 outline-none"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[9.5px] font-bold text-slate-500">เป้าหมาย/หมายเหตุ (ระบุสั้นๆ)</label>
                            <textarea
                              id="reg-input-note"
                              value={regForm.note}
                              onChange={(e) => setRegForm(prev => ({ ...prev, note: e.target.value }))}
                              placeholder="เช่น สะสมพอร์ตฟอลิโอ ยื่นรอบโควต้า ม.ขอนแก่น จ้า..."
                              className="text-xs px-2.5 py-1.5 rounded-md border border-slate-200 focus:ring-1 focus:ring-emerald-500 outline-none h-12 resize-none"
                            />
                          </div>

                          <div className="flex items-center gap-2 mt-1">
                            <input type="checkbox" id="agree-check" required defaultChecked className="w-3.5 h-3.5 text-emerald-500 border-slate-300 rounded" />
                            <label htmlFor="agree-check" className="text-[9px] text-slate-500">ฉันยินยอมที่จะก้าวไปสถานที่พร้อมปฏิบัติงานอย่างตั้งใจ</label>
                          </div>

                          <button
                            id="reg-submit-btn"
                            type="submit"
                            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 px-4 rounded-xl text-xs mt-1 cursor-pointer shadow-md shadow-emerald-100 flex items-center justify-center gap-1 active:scale-98 transition"
                          >
                            <Check className="w-4 h-4" /> ยืนยันการสมัครเข้าร่วม
                          </button>
                        </form>
                      </motion.div>
                    );
                  })()}

                  {/* SCREEN 5: MY ACTIVITIES (กิจกรรมของฉัน) */}
                  {activeScreen === 'my-activities' && (() => {
                    const activeRegs = registrations.filter(r => r.status === 'joined');
                    const compRegs = registrations.filter(r => r.status === 'completed');
                    return (
                      <motion.div 
                        key="my-activities-screen"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col gap-3"
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-slate-800">งานกิจกรรมของฉัน</h4>
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full">สะสมแล้ว {totalHours} ชั่วโมง</span>
                        </div>

                        {/* Top Segment switcher tabs inside My Activities list */}
                        <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-3xs flex flex-col gap-3">
                          
                          <div className="border-b border-slate-100 pb-2">
                            <h5 className="text-[11px] font-bold text-slate-700">📌 กำลังเข้าร่วม ({activeRegs.length})</h5>
                            
                            {activeRegs.length === 0 ? (
                              <p className="text-[10px] text-slate-400 py-3 text-center">ไม่มีภารกิจงานอาสาที่สมัครค้างไว้ ลองไปกดค้นหากิจกรรมกันเลย!</p>
                            ) : (
                              <div className="flex flex-col gap-2.5 mt-2">
                                {activeRegs.map(reg => {
                                  const act = activities.find(a => a.id === reg.activityId);
                                  if (!act) return null;
                                  return (
                                    <div key={reg.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-col gap-2">
                                      <div className="flex gap-2">
                                        <img src={act.image} alt="" className="w-10 h-10 rounded object-cover shrink-0" />
                                        <div className="min-w-0">
                                          <h6 className="text-[10.5px] font-bold text-slate-800 truncate">{act.title}</h6>
                                          <p className="text-[9px] text-slate-400 truncate">นัดทำดี: {act.date} ({act.hours} ชม.)</p>
                                        </div>
                                      </div>
                                      
                                      {/* Interactive simulated remote check-in at location */}
                                      <div className="bg-white p-2 rounded-md border border-slate-200/60 flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-1 text-[8.5px] text-amber-600 font-medium shrink-0">
                                          <MapPin className="w-2.5 h-2.5 animate-bounce" /> อยู่หน้าพิกัดงานแล้วรึยัง?
                                        </div>
                                        <button
                                          id={`btn-checkin-${reg.id}`}
                                          onClick={() => handleSimulatedCheckIn(reg.id)}
                                          className="text-[9.5px] bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-3 py-1 rounded-md flex items-center gap-0.5 shadow-3xs cursor-pointer active:scale-95 transition"
                                        >
                                          <Check className="w-3.5 h-3.5" /> สแกนเช็คอิน / เริ่มทำ
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          <div>
                            <h5 className="text-[11px] font-bold text-slate-700">🏆 เสร็จสิ้นเรียบร้อย ({compRegs.length})</h5>
                            
                            <div className="flex flex-col gap-2.5 mt-2 max-h-[220px] overflow-y-auto">
                              {compRegs.map(reg => {
                                // Find activity info or set mock details
                                let actTitle = 'กิจกรรมจิตอาสา';
                                let hours = 4;
                                let date = '25 พ.ค. 2569';
                                let image = 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=500&q=80';
                                
                                const matched = activities.find(a => a.id === reg.activityId);
                                if (matched) {
                                  actTitle = matched.title;
                                  hours = matched.hours;
                                  date = matched.date;
                                  image = matched.image;
                                } else if (reg.activityId === 'mock-act-2') {
                                  actTitle = 'สอนหนังสือและทาสีห้องเรียน';
                                  hours = 3;
                                  date = '10 พ.ค. 2569';
                                  image = 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=500&q=80';
                                } else if (reg.activityId === 'mock-act-3') {
                                  actTitle = 'เก็บขยะชายหาด';
                                  hours = 3;
                                  date = '11 พ.ค. 2569';
                                  image = 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&w=500&q=80';
                                }

                                return (
                                  <div key={reg.id} className="p-2 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-between gap-2">
                                    <div className="flex gap-2 min-w-0">
                                      <img src={image} alt="" className="w-8 h-8 rounded object-cover shrink-0" />
                                      <div className="min-w-0">
                                        <h6 className="text-[10px] font-bold text-slate-800 truncate">{actTitle}</h6>
                                        <p className="text-[8.5px] text-slate-400 capitalize">{date} • {hours} ชั่วโมงอาสา</p>
                                      </div>
                                    </div>

                                    {reg.certificateUrl && (
                                      <button
                                        id={`btn-cert-download-${reg.id}`}
                                        onClick={() => {
                                          setActiveCertificateCode(reg.certificateUrl || 'KA-882');
                                          setActiveCertificateActivity(actTitle);
                                          setActiveCertificateHours(hours);
                                          setActiveScreen('hours-cert');
                                        }}
                                        className="text-[9.5px] bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold px-2 py-1 rounded-sm border border-slate-200 hover:border-emerald-200 cursor-pointer flex items-center gap-0.5 shrink-0"
                                      >
                                        <Download className="w-3 h-3 text-emerald-500" /> รับใบเซอร์
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                        </div>
                      </motion.div>
                    );
                  })()}

                  {/* SCREEN 6: VOLUNTEER HOURS & CERTIFICATES */}
                  {activeScreen === 'hours-cert' && (() => {
                    const compRegs = registrations.filter(r => r.status === 'completed');
                    return (
                      <motion.div 
                        key="hours-cert-screen"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col gap-3"
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-slate-800">ชั่วโมงอาสาและใบรับรอง</h4>
                          <button 
                            id="btn-cert-hist-back"
                            onClick={() => setActiveScreen('home')} 
                            className="text-[10px] text-slate-500 hover:underline"
                          >
                            กลับหน้าแรก
                          </button>
                        </div>

                        {/* Beautiful Visual Circular Gauge representation */}
                        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex flex-col items-center justify-center text-center relative overflow-hidden">
                          <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
                          
                          <div className="w-24 h-24 rounded-full border-8 border-slate-100 border-t-emerald-500 border-r-emerald-500 flex flex-col items-center justify-center shadow-inner my-2 relative">
                            <span className="text-2xl font-bold font-mono text-slate-800">{totalHours}</span>
                            <span className="text-[9px] font-bold text-slate-400">ชั่วโมงสะสมรวม</span>
                            {/* Verified check badge inside the circle */}
                            <div className="absolute -bottom-1 bg-white p-0.5 rounded-full shadow-3xs">
                              <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                            </div>
                          </div>

                          <h5 className="text-xs font-bold text-slate-700 mt-2">นักก้าวระดับ 2: {userStats.name}</h5>
                          <p className="text-[9px] text-slate-400">ได้รับการลงบันทึกใบรับบริการดิจิทัล ยืนยันจากกระทรวง/องค์กรแล้ว</p>

                          {/* Historical SVG/Div Grid Chart */}
                          <div className="w-full mt-4 border-t border-slate-100 pt-3">
                            <h6 className="text-[9px] font-bold text-slate-500 text-left mb-2">สรุปชั่วโมงอาสาแยกตามปี</h6>
                            <div className="flex flex-col gap-1.5 text-[10px]">
                              {[
                                { year: '2569 (ปีปัจจุบัน)', hours: totalHours, pct: Math.min(100, Math.round((totalHours / 24) * 100)) },
                                { year: '2568 (ปีที่ผ่านมา)', hours: 8, pct: 33 },
                                { year: '2567 (ปีก่อนหน้า)', hours: 4, pct: 16 }
                              ].map(item => (
                                <div key={item.year} className="flex flex-col gap-0.5">
                                  <div className="flex items-center justify-between text-slate-600">
                                    <span>{item.year}</span>
                                    <span className="font-mono">{item.hours} ชม.</span>
                                  </div>
                                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                                      style={{ width: `${item.pct}%` }}
                                    ></div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Interactive certificate visual certificate display drawer if selected */}
                        {activeCertificateCode && (
                          <div className="bg-linear-to-b from-amber-50 to-white rounded-xl border-2 border-amber-200 p-4 shadow-md flex flex-col gap-4 text-center relative print-certificate transition">
                            <button
                              id="btn-close-cert"
                              onClick={() => setActiveCertificateCode(null)}
                              className="absolute top-2 right-2 p-1.5 rounded-full hover:bg-black/5 text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>

                            {/* Gold header */}
                            <div className="flex flex-col items-center gap-1">
                              <span className="text-xl">🏆</span>
                              <h3 className="text-xs uppercase font-serif tracking-widest font-bold text-amber-700">เกียรติบัตรจิตอาสาออนไลน์</h3>
                              <p className="text-[8px] font-mono text-amber-600/70 uppercase">Certificate of Social contribution • Kao Arsa</p>
                            </div>

                            <div className="flex flex-col gap-1 my-1 px-2">
                              <p className="text-[9px] text-slate-400">ขอรับรองว่าเอกสารใบคำสั่งแต่งตั้ง</p>
                              <p className="text-sm font-bold text-emerald-700 font-serif underline decoration-amber-300 decoration-wavy underline-offset-4">{userStats.name}</p>
                              <p className="text-[8.5px] text-slate-500 leading-normal max-w-[90%] mx-auto mt-1">
                                ได้เข้าร่วมและปฏิบัติงานช่วยเหลือสังคมอย่างทรงคุณค่าในชื่อโครงการ 
                                <strong className="text-slate-800 font-bold block mt-0.5">"{activeCertificateActivity}"</strong>
                                รวมเป็นเวลาสะสมทั้งสิ้น <strong className="text-emerald-700">{activeCertificateHours} ชั่วโมง</strong> สัมฤทธิ์ผลด้วยดี
                              </p>
                            </div>

                            <div className="flex items-end justify-between border-t border-amber-100 pt-3 text-[8.5px] text-slate-500">
                              <div className="text-center font-serif shrink-0">
                                <span className="font-mono block text-emerald-700">ผศ.ดร. นิตินัย มีธรรม</span>
                                <span className="text-[7.5px] text-slate-400">ประธานมูลนิธิรักษ์ทำดีก้าวอาสา</span>
                              </div>
                              <div className="text-right font-mono">
                                <span className="block text-slate-400 text-[7px]">เลขที่ลงสารบบ:</span>
                                <span className="text-emerald-600 font-bold text-[7.5px] bg-slate-100 px-1.5 py-0.5 rounded border border-slate-100">{activeCertificateCode}</span>
                              </div>
                            </div>

                            {/* Download Action */}
                            <button
                              id="btn-print-action"
                              onClick={() => {
                                window.print();
                              }}
                              className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-1.5 px-4 rounded-lg text-xs cursor-pointer shadow-sm flex items-center justify-center gap-1 transition"
                            >
                              <Download className="w-3.5 h-3.5" /> เซฟ / ปริ้นเกียรติบัตร (PDF)
                            </button>
                          </div>
                        )}

                        {/* List of certificates available to download */}
                        <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-3xs">
                          <h5 className="text-[10.5px] font-bold text-slate-700 mb-2">ใบรับรองที่คุณดาวน์โหลดได้ตอนนี้:</h5>
                          <div className="flex flex-col gap-1.5 text-xs">
                            {compRegs.map(r => {
                              // Match activity names
                              const act = activities.find(a => a.id === r.activityId);
                              const title = act ? act.title : (r.activityId === 'mock-act-2' ? 'สอนหนังสือและทาสีห้องเรียน' : 'เก็บขยะชายหาด');
                              const hrs = act ? act.hours : 3;

                              return (
                                <button
                                  key={r.id}
                                  id={`cert-item-btn-${r.id}`}
                                  onClick={() => {
                                    setActiveCertificateCode(r.certificateUrl || 'CERT-MOCK-991');
                                    setActiveCertificateActivity(title);
                                    setActiveCertificateHours(hrs);
                                  }}
                                  className="w-full flex items-center justify-between p-2 bg-slate-50 hover:bg-emerald-50 rounded border border-slate-100 hover:border-emerald-100 cursor-pointer text-left transition"
                                >
                                  <div className="min-w-0">
                                    <h6 className="font-bold text-slate-800 truncate text-[10.5px]">{title}</h6>
                                    <p className="text-[9px] text-slate-400">รหัสรันเซอร์: {r.certificateUrl || 'ยังไม่เข้าระบบ'}</p>
                                  </div>
                                  <ChevronRight className="w-4 h-4 text-slate-400" />
                                </button>
                              );
                            })}
                          </div>
                        </div>

                      </motion.div>
                    );
                  })()}

                  {/* SCREEN 7: NOTIFICATIONS */}
                  {activeScreen === 'notifications' && (
                    <motion.div 
                      key="notifications-screen"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-800">กล่องจดหมายแจ้งเตือน</h4>
                        <button 
                          id="btn-mark-all-read"
                          onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                          className="text-[9.5px] text-emerald-600 hover:underline"
                        >
                          ทำความเข้าใจทั้งหมดแล้ว
                        </button>
                      </div>

                      <div className="flex flex-col gap-2 max-h-[460px] overflow-y-auto">
                        {notifications.map(notif => (
                          <div 
                            key={notif.id} 
                            className={`p-3 rounded-xl border text-xs leading-normal relative transition ${
                              notif.read ? 'bg-white border-slate-150 text-slate-600' : 'bg-emerald-50/50 border-emerald-100 text-slate-800'
                            }`}
                          >
                            {!notif.read && (
                              <span className="absolute top-3.5 left-2.5 w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                            )}
                            <div className="pl-2">
                              <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                                {notif.type === 'success' && '🌟'}
                                {notif.type === 'alert' && '⚠️'}
                                {notif.type === 'info' && '📢'}
                                {notif.title}
                              </h5>
                              <p className="text-[10px] text-slate-500 mt-1">{notif.content}</p>
                              <span className="text-[8.5px] text-slate-400 italic block mt-1.5">{notif.time}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button 
                        id="btn-notif-back-home"
                        onClick={() => setActiveScreen('home')}
                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-1.5 rounded-lg text-[11px] cursor-pointer"
                      >
                        กลับหน้าแรก
                      </button>
                    </motion.div>
                  )}

                  {/* SCREEN 8: PROFILE (โปรไฟล์ของฉัน) */}
                  {activeScreen === 'profile' && (
                    <motion.div 
                      key="profile-screen"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col gap-3 text-center"
                    >
                      <h4 className="text-xs font-bold text-slate-800 text-left">โปรไฟล์ของฉัน</h4>
                      
                      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-3xs flex flex-col items-center justify-center my-1 relative">
                        <span className="text-4xl bg-emerald-50 w-16 h-16 rounded-full flex items-center justify-center border border-slate-100 shadow-xs mb-2">
                          {userStats.avatar}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">{userStats.name}</h4>
                        <span className="text-[10px] text-slate-400">สถานะ: อาสาสมัครทั่วไป</span>
                        
                        <div className="grid grid-cols-2 gap-2 w-full mt-4 border-t border-slate-150 pt-3 text-[10.5px]">
                          <button
                            id="profile-view-cert"
                            onClick={() => setActiveScreen('hours-cert')}
                            className="bg-emerald-50/50 p-2 rounded-lg border border-emerald-100 cursor-pointer hover:bg-emerald-100/50"
                          >
                            <span className="block text-lg">🏆</span>
                            <span className="font-bold text-slate-700 block">{totalHours} ชั่วโมง</span>
                            <span className="text-[8px] text-slate-400">สะสมจิตอาสา</span>
                          </button>
                          
                          <button
                            id="profile-view-level"
                            onClick={() => alert(`คุณคืออาสาวลเวล ${userStats.level} มี ${userStats.points} แต้มความดีความชอบ!`)}
                            className="bg-amber-50/30 p-2 rounded-lg border border-amber-100 cursor-pointer"
                          >
                            <span className="block text-lg">⭐</span>
                            <span className="font-bold text-slate-700 block">เลเวลสูงสุด {userStats.level}</span>
                            <span className="text-[8px] text-slate-400">ระดับยศอาสา</span>
                          </button>
                        </div>
                      </div>

                      {/* Info Form Fields */}
                      <div className="bg-white rounded-xl border border-slate-100 p-3 text-left shadow-3xs flex flex-col gap-2 text-xs">
                        <div className="flex justify-between py-1.5 border-b border-slate-100">
                          <span className="text-slate-400">เบอร์มือถือ:</span>
                          <span className="text-slate-800 font-mono font-medium">{userStats.name === 'ใจดี มากสุข' ? '090-123-4567' : '091-xxx-xxxx'}</span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-slate-100">
                          <span className="text-slate-400">อีเมลลงประกาศ:</span>
                          <span className="text-slate-800 font-mono font-medium">jaidee@email.com</span>
                        </div>
                        <div className="flex justify-between py-1.5">
                          <span className="text-slate-400">พารามิเตอร์ส่งตัว:</span>
                          <span className="text-emerald-600 font-bold">API ACTIVE</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5 mt-2">
                        <button 
                          id="profile-my-acts-btn"
                          onClick={() => setActiveScreen('my-activities')}
                          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-1.5 rounded-lg text-[11px] cursor-pointer"
                        >
                          เช็คกิจกรรมที่เคยเข้าร่วมทั้งหมด
                        </button>
                        <button 
                          id="profile-logout"
                          onClick={() => alert('จำลองการออกจากระบบ! ข้อมูลสำรองจะอยู่เหมือนเดน')}
                          className="w-full text-rose-500 hover:bg-rose-50 font-bold py-1.5 rounded-lg text-[10.5px] border border-rose-100 cursor-pointer"
                        >
                          ออกจากระบบชั่วคราว
                        </button>
                      </div>

                    </motion.div>
                  )}

                  {/* SCREEN 9: ORGANIZATION CENTRAL DASHBOARD */}
                  {activeScreen === 'org-dashboard' && (
                    <motion.div 
                      key="org-dashboard-screen"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-800">ระบบหลังบ้านผู้จัดก้าวจิตอาสา</h4>
                        <button
                          id="btn-org-create-act"
                          onClick={() => setActiveScreen('org-create')}
                          className="text-[10px] bg-sky-500 hover:bg-sky-600 text-white font-bold px-2 py-1.5 rounded-lg flex items-center gap-0.5 shadow-xs cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> สร้างกิจกรรมเลยจ้า
                        </button>
                      </div>

                      {/* Overview analytic grid */}
                      <div className="grid grid-cols-3 gap-2 text-center text-slate-800 my-1">
                        <div className="bg-sky-50 border border-sky-100 p-2.5 rounded-xl">
                          <span className="text-lg font-bold text-sky-700 block font-mono">{activities.length}</span>
                          <span className="text-[8px] text-sky-500 whitespace-nowrap">โครงการทั้งหมด</span>
                        </div>
                        <div className="bg-indigo-50 border border-indigo-100 p-2.5 rounded-xl">
                          <span className="text-lg font-bold text-indigo-700 block font-mono">
                            {registrations.length}
                          </span>
                          <span className="text-[8px] text-indigo-500 whitespace-nowrap">ใบสมัครรวม</span>
                        </div>
                        <div className="bg-emerald-50 border border-emerald-100 p-2.5 rounded-xl">
                          <span className="text-lg font-bold text-emerald-700 block font-mono">
                            {registrations.filter(r => r.status === 'completed').length} คน
                          </span>
                          <span className="text-[8px] text-emerald-500 whitespace-nowrap">เช็คอินเสร็จแล้ว</span>
                        </div>
                      </div>

                      {/* Pending Registration Table / List & manual approvals */}
                      <div className="bg-white p-3 rounded-xl border border-slate-150 py-2 shadow-sm">
                        <h5 className="text-[10.5px] font-bold text-slate-700 mb-2 border-b border-slate-100 pb-1.5 flex items-center gap-1">
                          📋 จัดการใบสมัครของอาสาสมัคร
                        </h5>

                        <div className="flex flex-col gap-2 max-h-[250px] overflow-y-auto">
                          {registrations.filter(r => r.status === 'joined').length === 0 ? (
                            <p className="text-[9.5px] text-slate-400 text-center py-4">ไม่มีคำสมรรออนุมัติใบงานใหม่ จอร์เจลลี่!</p>
                          ) : (
                            registrations.filter(r => r.status === 'joined').map(reg => {
                              const act = activities.find(a => a.id === reg.activityId);
                              return (
                                <div key={reg.id} className="p-2 bg-slate-50 border border-slate-100 rounded-md flex items-center justify-between gap-1 text-[10px]">
                                  <div className="min-w-0 flex-1">
                                    <h6 className="font-bold text-slate-800">{reg.userName}</h6>
                                    <p className="text-[8px] text-slate-400">สมัคร: {act ? act.title : 'จิตอาสา'}</p>
                                    <p className="text-[8px] text-emerald-600 font-mono truncate">{reg.userEmail} | {reg.userPhone}</p>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      id={`btn-approve-${reg.id}`}
                                      onClick={() => handleApproveRegister(reg.id)}
                                      className="bg-emerald-500 hover:bg-emerald-600 text-white text-[9.5px] font-semibold px-2 py-1 rounded cursor-pointer"
                                    >
                                      อนุมัติชั่วโมงอาสา
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* Summary list of created activities */}
                      <div className="bg-white p-3 rounded-xl border border-slate-150 py-2">
                        <h5 className="text-[10.5px] font-bold text-slate-700 mb-2">โครงการของคุณทั้งหมด:</h5>
                        <div className="flex flex-col gap-1.5 max-h-[160px] overflow-y-auto">
                          {activities.map(act => (
                            <div key={act.id} className="p-1.5 bg-slate-50 rounded border border-slate-100 text-[10px] flex items-center justify-between">
                              <span className="font-medium truncate max-w-[60%]">{act.title}</span>
                              <span className="text-[8.5px] text-slate-400">ผู้สมัคร: {act.registeredCount}/{act.capacity} คน</span>
                            </div>
                          ))}
                        </div>
                      </div>

                    </motion.div>
                  )}

                  {/* SCREEN 10: CREATE ACTIVITY */}
                  {activeScreen === 'org-create' && (
                    <motion.div 
                      key="org-create-screen"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-col gap-3"
                    >
                      <div className="flex items-center gap-2">
                        <button 
                          id="btn-org-create-back"
                          onClick={() => setActiveScreen('org-dashboard')}
                          className="p-1 rounded-lg hover:bg-slate-100"
                        >
                          <ChevronLeft className="w-5 h-5 text-slate-600" />
                        </button>
                        <h4 className="text-xs font-bold text-slate-800">สร้างโครงการจิตอาสาใหม่</h4>
                      </div>

                      <form onSubmit={handleCreateActivity} className="bg-white p-3 rounded-xl border border-slate-150 shadow-sm flex flex-col gap-2.5 text-[11px]">
                        
                        <div className="flex flex-col gap-0.5">
                          <label className="font-bold text-slate-500 text-[9.5px]">ชื่อโครงการจิตอาสา</label>
                          <input
                            id="create-input-title"
                            type="text"
                            required
                            placeholder="เช่น อาสาแนะแนวพัฒนาโรงเรียนชนบท..."
                            value={newActForm.title}
                            onChange={(e) => setNewActForm(prev => ({ ...prev, title: e.target.value }))}
                            className="text-xs p-1.5 rounded border border-slate-200 outline-none focus:ring-1 focus:ring-sky-500"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex flex-col gap-0.5">
                            <label className="font-bold text-slate-500 text-[9.5px]">หมวดหมู่กิจกรรม</label>
                            <select
                              id="create-select-category"
                              value={newActForm.category}
                              onChange={(e) => setNewActForm(prev => ({ ...prev, category: e.target.value as any }))}
                              className="text-xs p-1.5 rounded border border-slate-200 outline-none text-slate-700 bg-white"
                            >
                              <option value="สิ่งแวดล้อม">🌲 สิ่งแวดล้อม</option>
                              <option value="การศึกษา">📚 การศึกษา</option>
                              <option value="สุขภาพ">❤️ สุขภาพ</option>
                              <option value="พัฒนาชุมชน">🏡 พัฒนาสังคม</option>
                              <option value="อื่นๆ">⭐️ อื่นๆ</option>
                            </select>
                          </div>

                          <div className="flex flex-col gap-0.5">
                            <label className="font-bold text-slate-500 text-[9.5px]">ชั่วโมงสะสม</label>
                            <input
                              id="create-input-hours"
                              type="number"
                              required
                              min={1}
                              max={100}
                              value={newActForm.hours}
                              onChange={(e) => setNewActForm(prev => ({ ...prev, hours: Number(e.target.value) }))}
                              className="text-xs p-1.5 rounded border border-slate-200 outline-none focus:ring-1 focus:ring-sky-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex flex-col gap-0.5">
                            <label className="font-bold text-slate-500 text-[9.5px]">จำนวนเป้าหมายรับ (คน)</label>
                            <input
                              id="create-input-capacity"
                              type="number"
                              required
                              min={5}
                              value={newActForm.capacity}
                              onChange={(e) => setNewActForm(prev => ({ ...prev, capacity: Number(e.target.value) }))}
                              className="text-xs p-1.5 rounded border border-slate-200 outline-none focus:ring-1 focus:ring-sky-500"
                            />
                          </div>

                          <div className="flex flex-col gap-0.5">
                            <label className="font-bold text-slate-500 text-[9.5px]">สถานที่ / จังหวัด</label>
                            <input
                              id="create-input-location"
                              type="text"
                              required
                              placeholder="เช่น เขาใหญ่ จ.นครราชสีมา..."
                              value={newActForm.location}
                              onChange={(e) => setNewActForm(prev => ({ ...prev, location: e.target.value }))}
                              className="text-xs p-1.5 rounded border border-slate-200 outline-none focus:ring-1 focus:ring-sky-500"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-0.5">
                          <label className="font-bold text-slate-500 text-[9.5px]">วันที่ และเวลาจัดกิจกรรม</label>
                          <input
                            id="create-input-date"
                            type="text"
                            required
                            placeholder="เช่น 15 สิงหาคม 2569 (09:00 - 16:00 น.)..."
                            value={newActForm.date}
                            onChange={(e) => setNewActForm(prev => ({ ...prev, date: e.target.value }))}
                            className="text-xs p-1.5 rounded border border-slate-200 outline-none focus:ring-1 focus:ring-sky-500"
                          />
                        </div>

                        <div className="flex flex-col gap-0.5">
                          <label className="font-bold text-slate-500 text-[9.5px]">สิ่งที่อาสาสมัครต้องจัดเตรียม</label>
                          <input
                            id="create-input-things"
                            type="text"
                            placeholder="เช่น หน้ากากอนามัย, ข้าวกล่องส่วนตัว..."
                            value={newActForm.thingsToPrepare}
                            onChange={(e) => setNewActForm(prev => ({ ...prev, thingsToPrepare: e.target.value }))}
                            className="text-xs p-1.5 rounded border border-slate-200 outline-none focus:ring-1 focus:ring-sky-500"
                          />
                        </div>

                        <div className="flex flex-col gap-0.5">
                          <label className="font-bold text-slate-500 text-[9.5px]">รายละเอียดโครงการเชิงลึก</label>
                          <textarea
                            id="create-textarea-desc"
                            required
                            placeholder="กรอกวัตถุประสงค์ ขั้นตอนการช่วยเหลือเพื่อนมนุษย์..."
                            value={newActForm.description}
                            onChange={(e) => setNewActForm(prev => ({ ...prev, description: e.target.value }))}
                            className="text-xs p-1.5 rounded border border-slate-200 outline-none h-14 resize-none focus:ring-1 focus:ring-sky-500"
                          />
                        </div>

                        <button
                          id="btn-publish-actual"
                          type="submit"
                          className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold py-1.5 rounded-lg text-xs mt-1.5 shadow-sm cursor-pointer"
                        >
                          เผยแพร่แนวคิดกิจกรรมก้าวอาสา
                        </button>
                      </form>
                    </motion.div>
                  )}

                </AnimatePresence>

              </div>

              {/* BOTTOM SYSTEM COCKPIT (THE PERSISTENT ICON BAR SIMULATOR) */}
              <div className="bg-white border-t border-slate-200/80 px-4 py-2 flex items-center justify-around text-slate-400 font-medium text-[10px] z-20 shrink-0" id="app-bottom-bar">
                
                <button 
                  id="tab-btn-home"
                  onClick={() => {
                    if (appRole === 'volunteer') {
                      setActiveScreen('home');
                    } else {
                      setActiveScreen('org-dashboard');
                    }
                  }}
                  className={`flex flex-col items-center gap-0.5 transition cursor-pointer ${
                    (activeScreen === 'home' || activeScreen === 'org-dashboard') ? 'text-emerald-500 font-bold' : 'hover:text-slate-800'
                  }`}
                >
                  <HomeIcon className="w-5 h-5" />
                  <span>{appRole === 'volunteer' ? 'หน้าหลัก' : 'แผลนหลังบ้าน'}</span>
                </button>

                {appRole === 'volunteer' && (
                  <button 
                    id="tab-btn-search"
                    onClick={() => {
                      setSelectedCategory('ทั้งหมด');
                      setActiveScreen('search');
                    }}
                    className={`flex flex-col items-center gap-0.5 transition cursor-pointer ${
                      activeScreen === 'search' ? 'text-emerald-500 font-bold' : 'hover:text-slate-800'
                    }`}
                  >
                    <Search className="w-5 h-5" />
                    <span>ค้นหา</span>
                  </button>
                )}

                {appRole === 'volunteer' ? (
                  <button 
                    id="tab-btn-my-acts"
                    onClick={() => setActiveScreen('my-activities')}
                    className={`flex flex-col items-center gap-0.5 transition cursor-pointer relative ${
                      activeScreen === 'my-activities' ? 'text-emerald-500 font-bold' : 'hover:text-slate-800'
                    }`}
                  >
                    <CheckSquare className="w-5 h-5" />
                    <span>งานของฉัน</span>
                    {registrations.some(r => r.status === 'joined') && (
                      <span className="absolute top-0.5 right-2 w-2 h-2 bg-amber-500 rounded-full"></span>
                    )}
                  </button>
                ) : (
                  <button 
                    id="tab-btn-org-create"
                    onClick={() => setActiveScreen('org-create')}
                    className={`flex flex-col items-center gap-0.5 transition cursor-pointer ${
                      activeScreen === 'org-create' ? 'text-sky-500 font-bold' : 'hover:text-slate-800'
                    }`}
                  >
                    <Plus className="w-5 h-5 animate-pulse" />
                    <span>สร้างกิจกรรม</span>
                  </button>
                )}

                <button 
                  id="tab-btn-hours-cert"
                  onClick={() => {
                    if (appRole === 'volunteer') {
                      setActiveScreen('hours-cert');
                    } else {
                      alert('ย้ายเป็นบทบาท อาสาสมัคร เพื่อดาวน์โหลดเกียรติบัตร!');
                    }
                  }}
                  className={`flex flex-col items-center gap-0.5 transition cursor-pointer ${
                    activeScreen === 'hours-cert' ? 'text-emerald-500 font-bold' : 'hover:text-slate-800'
                  }`}
                >
                  <Award className="w-5 h-5" />
                  <span>{appRole === 'volunteer' ? 'ใบรับรอง' : 'ใบสลักเวลา'}</span>
                </button>

              </div>

            </div>

            {/* Bottom device swipe indicator line */}
            <div className="h-4 w-full flex items-center justify-center mt-2">
              <div className="w-24 h-1.5 bg-slate-800 rounded-full"></div>
            </div>

          </div>

        </section>

        {/* RIGHT COLUMN - THE GEMINI TARGET AUDIENCE AI RESEARCH LOUNGE */}
        <section className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6" id="ai-research-lounge">
          
          {/* AI MINDSET HEADER */}
          <div className="bg-[#5A5A40] text-white p-6 rounded-[32px] border border-[#4A4A34] shadow-md flex flex-col gap-2 relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-15 text-6xl text-white">✿</div>
            <div className="absolute right-0 top-0 opacity-10 text-white translate-x-4 -translate-y-4">
              <Sparkles className="w-32 h-32 stroke-[0.8]" />
            </div>
            
            <div className="flex items-center gap-2">
              <div className="bg-white/10 text-[#D4A373] p-1.5 rounded-lg border border-white/10">
                <Sparkles className="w-5 h-5 text-[#D4A373]" />
              </div>
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-[#D4A373]">Gemini Inside</span>
            </div>

            <h3 className="text-xl font-bold font-serif italic mt-1 text-white">ห้องวิจัยผู้ใช้ & จำลองกลุ่มเป้าหมาย</h3>
            <p className="text-xs text-white/90 leading-relaxed font-light">
              ปัญญาประดิษฐ์สวมบทบาท (Roleplay) เป็นกลุ่มเป้าหมายนักเรียน นักศึกษา เพื่อเผยข้อมูลความรู้สึกเบื้องลึกและทดสอบแนวคิดโครงการจิตอาสาของคุณอย่างวิชาการ
            </p>
          </div>

          {/* ACTIVE PERSONA INDEX CARD */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col gap-3.5">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">เลือกกลุ่มเป้าหมายจำลอง</h4>
              <p className="text-[10.5px] text-slate-500">เปลี่ยนประชากรเพื่อดูพฤติกรรมเป้าหมายที่ต่างกัน</p>
            </div>

            {/* Persona Switcher row */}
            <div className="grid grid-cols-4 gap-1.5">
              {TARGET_PERSONAS.map(p => (
                <button
                  key={p.id}
                  id={`persona-btn-${p.id}`}
                  onClick={() => setActivePersonaId(p.id)}
                  className={`p-2 rounded-xl transition border text-center flex flex-col items-center gap-1 cursor-pointer ${
                    activePersona.id === p.id 
                      ? 'border-emerald-500 bg-emerald-50/40 text-slate-900 ring-2 ring-emerald-500/10' 
                      : 'border-slate-100 bg-white hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  <span className="text-xl shrink-0">{p.avatar}</span>
                  <span className="text-[8.5px] font-bold truncate leading-tight w-full">{p.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>

            {/* Selected Persona Index Details */}
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{activePersona.avatar}</span>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">{activePersona.name}</h4>
                  <p className="text-[9px] text-slate-500 font-medium uppercase tracking-wide">{activePersona.role}</p>
                </div>
              </div>
              
              <p className="text-xs italic text-slate-600 mt-2.5 pl-2.5 border-l-2 border-emerald-500 leading-normal">
                "{activePersona.quote}"
              </p>

              {/* Bento Persona details mapped from user prompt requirement */}
              <div className="mt-3.5 flex flex-col gap-2.5 text-[10.5px]">
                
                <div>
                  <span className="font-semibold text-rose-600 block">💬 สิ่งที่ผู้ใช้พูด (What they say):</span>
                  <ul className="list-disc list-inside mt-0.5 space-y-0.5 text-slate-600 leading-normal pl-1">
                    {activePersona.whatTheySay.map((s, idx) => <li key={idx} className="truncate">{s}</li>)}
                  </ul>
                </div>

                <div>
                  <span className="font-semibold text-amber-600 block">🚶 สิ่งที่ผู้ใช้ทำ (What they do):</span>
                  <ul className="list-disc list-inside mt-0.5 space-y-0.5 text-slate-600 leading-normal pl-1">
                    {activePersona.whatTheyDo.map((d, idx) => <li key={idx} className="truncate">{d}</li>)}
                  </ul>
                </div>

                <div>
                  <span className="font-semibold text-indigo-700 block">🎯 คุณค่า Insight ที่แท้จริง:</span>
                  <p className="text-slate-600 pl-1 mt-0.5 leading-normal text-justify">{activePersona.realInsight}</p>
                </div>

                <div>
                  <span className="font-semibold text-emerald-600 block">🌟 สิ่งที่คาดหวัง / คาดคิด:</span>
                  <ul className="list-disc list-inside mt-0.5 space-y-0.5 text-slate-600 leading-normal pl-1">
                    {activePersona.expectedOutcomes.map((e, idx) => <li key={idx} className="truncate">{e}</li>)}
                  </ul>
                </div>

              </div>
            </div>
          </div>

          {/* AI INTERACTIVE CHAT ROOM */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col gap-3">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">คุยแชทตัวต่อตัวกับกลุ่มเป้าหมาย 💬</h4>
              <p className="text-[10px] text-slate-500">ยิงคำถามระบายใจ บรีฟแนวคิด หรือสัมภาษณ์เธอได้เลย!</p>
            </div>

            {/* Chat Box viewport */}
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-150 h-56 overflow-y-auto flex flex-col gap-2.5 text-[11px]">
              {(chatHistoryByPersona[activePersona.id] || []).map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`flex flex-col max-w-[85%] rounded-xl p-2.5 leading-relaxed transition ${
                    msg.role === 'user' 
                      ? 'bg-emerald-500 text-white font-medium rounded-br-none self-end' 
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none self-start relative'
                  }`}
                >
                  <span className="text-[8.5px] uppercase font-bold text-slate-400 block mb-0.5">
                    {msg.role === 'user' ? 'คุณ (ผู้สัมภาษณ์)' : activePersona.name.split(' ')[0]}
                  </span>
                  <p className="whitespace-pre-line text-xs font-normal">{msg.text}</p>
                </div>
              ))}
              
              {isChatLoading && (
                <div className="flex items-center gap-1.5 self-start bg-white p-2.5 rounded-xl border border-slate-150 text-slate-400 animate-pulse text-[10px]">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-500 shrink-0" />
                  <span>{activePersona.name.split(' ')[0]} กำลังพิมพ์ความในใจ...</span>
                </div>
              )}
            </div>

            {/* Quick preset queries */}
            <div className="flex flex-wrap gap-1 leading-none">
              <button
                id="preset-q-1"
                onClick={() => setChatInput('ทำไมถึงอยากได้ใบรับรองจิตอาสาเป็นระบบดิจิทัลล่ะ?')}
                className="text-[9.5px] bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 px-2 py-1 rounded border border-slate-200 hover:border-emerald-200 cursor-pointer text-left truncate max-w-[100%]"
              >
                "ทำไมถึงอยากได้ใบบริการสะสมชั่วโมง?"
              </button>
              <button
                id="preset-q-2"
                onClick={() => setChatInput('รู้สึกยังไงกับการเดินทางไปปลูกป่าไกลๆ?')}
                className="text-[9.5px] bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 px-2 py-1 rounded border border-slate-200 hover:border-emerald-200 cursor-pointer text-left truncate"
              >
                "กลัวโดนกิจกรรมหลอกรึเปล่า?"
              </button>
              <button
                id="preset-q-3"
                onClick={() => setChatInput('แอป ก้าวอาสา ควรปรับตรงไหนถึงจะดึงดูดใจเธอ?')}
                className="text-[9.5px] bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 px-2 py-1 rounded border border-slate-200 hover:border-emerald-200 cursor-pointer text-left truncate"
              >
                "เธอคาดหวังความสะดวกยังไง?"
              </button>
            </div>

            {/* Form Input query send */}
            <form onSubmit={handleSendChatMessage} className="flex gap-2">
              <input
                id="chat-input-text"
                type="text"
                placeholder={`ป้อนข้อความคุยกับ ${activePersona.name.split(' ')[0]}...`}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
              />
              <button
                id="btn-send-chat"
                type="submit"
                disabled={isChatLoading || !chatInput.trim()}
                className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl px-3 flex items-center justify-center disabled:opacity-45 shadow-sm shadow-emerald-100 cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* DYNAMIC PAIN POINT GENERATOR (5 CUSTOM POINTS COCKPIT) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col gap-3">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">วิเคราะห์เจาะลึก 5 Pain Points ของกลุ่มเป้าหมาย 💡</h4>
              <p className="text-[10px] text-slate-500">กรอกประเด็นอาสา เพื่อให้ปัญญาประดิษฐ์ลิสต์ 5 ข้อยากลำบากในสถานที่จริง</p>
            </div>

            <div className="flex flex-col gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-150">
              <input
                id="input-painpoint-topic"
                type="text"
                value={painPointTopic}
                onChange={(e) => setPainPointTopic(e.target.value)}
                placeholder="ระบุประเด็น (เช่น อนุรักษ์แนวปะการัง, เลี้ยงอาหารบ้านมีรัก)"
                className="text-xs p-2 rounded-lg border border-slate-200 bg-white outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <button
                id="btn-gen-painpoints"
                onClick={generatePainPoints}
                disabled={isPainPointsLoading || !painPointTopic.trim()}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-1.5 rounded-lg text-xs cursor-pointer shadow-xs disabled:opacity-50 transition"
              >
                {isPainPointsLoading ? (
                  <span className="flex items-center justify-center gap-1">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> กำลังสวมบทบาทค้นอินไซต์...
                  </span>
                ) : (
                  'เจาะลึก 5 Pain Points (ภาษาพูดธรรมชาติ)'
                )}
              </button>
            </div>

            {painPointsResult.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="flex flex-col gap-2 text-xs"
              >
                <span className="text-[9px] font-bold text-slate-400 uppercase">ปัญหาและความกังวล 5 ข้อจาก ${activePersona.name.split(' ')[0]}:</span>
                <div className="flex flex-col gap-1.5">
                  {painPointsResult.map((point, index) => (
                    <div 
                      key={index} 
                      className="p-2 bg-rose-50/70 border border-rose-100 rounded-lg text-slate-700 leading-relaxed text-[10.5px] relative hover:bg-rose-50 transition"
                    >
                      <span className="absolute top-1 right-2 text-md leading-none text-rose-300">📌</span>
                      <p className="pr-4">{point}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* CO-REASONING / IDEAS CREATIVE HUB */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col gap-3">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">ออกแบบกิจกรรมจิตอาสากับ AI 🎨</h4>
              <p className="text-[10px] text-slate-500">กรอกหัวข้อเพื่อร่วมสร้าง (Co-Create) สิทธิบัตรค่ายจิตอาสาพกพาได้</p>
            </div>

            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-150 flex flex-col gap-2">
              <input
                id="co-create-topic"
                type="text"
                value={aiActivityTopic}
                onChange={(e) => setAiActivityTopic(e.target.value)}
                placeholder="ระบุชื่อหัวข้อหรือความสนใจ..."
                className="text-xs p-1.5 rounded-md border border-slate-200 bg-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <select 
                  id="co-create-category-select"
                  value={aiActivityCategory}
                  onChange={(e) => setAiActivityCategory(e.target.value as any)}
                  className="text-[10.5px] p-1 rounded border border-slate-200 bg-white"
                >
                  <option value="สิ่งแวดล้อม">🌲 สิ่งแวดล้อม</option>
                  <option value="การศึกษา">📚 การศึกษา</option>
                  <option value="สุขภาพ">❤️ สุขภาพ</option>
                  <option value="พัฒนาชุมชน">🏡 พัฒนาสังคม</option>
                  <option value="อื่นๆ">⭐️ อื่นๆ</option>
                </select>
                <button
                  id="btn-co-creation-call"
                  onClick={requestSuggestActivity}
                  disabled={isSuggestLoading || !aiActivityTopic.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 px-2 rounded font-mono text-[10.5px] cursor-pointer disabled:opacity-50 transition"
                >
                  {isSuggestLoading ? 'กำลังสร้างสรรค์...' : ' Co-Create ✨'}
                </button>
              </div>
            </div>

            {suggestedActivity && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl flex flex-col gap-2 text-[10.5px]"
              >
                <div>
                  <h4 className="font-bold text-indigo-900">{suggestedActivity.title}</h4>
                  <p className="text-slate-500 underline text-[9px] mt-0.5">พิกัดจัดกิจกรรม: {suggestedActivity.location}</p>
                </div>
                <p className="text-slate-600 leading-normal text-justify">{suggestedActivity.description}</p>
                
                <div className="flex justify-between items-center bg-white p-1.5 rounded-lg border border-indigo-100 font-mono text-[9.5px]">
                  <span>ชั่วโมงบวกรวม: <strong>{suggestedActivity.hours} ชม.</strong></span>
                  <span>ของที่ต้องเตรียม: <strong> {suggestedActivity.thingsToPrepare ? suggestedActivity.thingsToPrepare.split(',')[0] : 'ตามระบุ'}</strong></span>
                </div>

                <button
                  id="btn-accept-suggested"
                  onClick={acceptCoCreatedActivity}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 rounded text-[10px] cursor-pointer mt-1"
                >
                  อนุมัติใบงานนี้ บรรจุเข้าสารบบแอปทันที 🚀
                </button>
              </motion.div>
            )}
          </div>

        </section>

      </main>

      {/* FOOTER OUTSIDE */}
      <footer className="bg-white border-t border-slate-200/80 py-6 mt-10 text-center text-xs text-slate-400 no-print" id="main-footer">
        <p>© 2026 ก้าวอาสา - แพลตฟอร์มจิตอาสาครบวงจรเพื่อความยั่งยืนของสังคมไทย</p>
        <p className="mt-1 font-mono text-[10px] text-slate-300">ระบบจำลองความรู้สึกและสวมบทบาทกลุ่มเป้าหมาย (Roleplay) ขับเคลื่อนโดยโมเดลปัญญาประดิษฐ์ Google Gemini 3.5 Flash</p>
      </footer>

    </div>
  );
}
