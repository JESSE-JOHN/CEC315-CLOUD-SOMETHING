/* ==========================================================================
   ATTENDLY — CLOUD-BASED STUDENT ATTENDANCE MANAGEMENT SYSTEM
   ==========================================================================
   Fully interactive: courses, students, QR codes, attendance, PDF reports
   ========================================================================== */

import {
  CalendarDaysIcon,
  UsersIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  MailIcon,
  FolderIcon,
  DownloadIcon,
  ShieldCheckIcon,
  PlusIcon,
  EditIcon,
  Trash2Icon,
  QrCodeIcon,
  CopyIcon,
  ExternalLinkIcon,
  EyeIcon,
  SaveIcon,
  AlertTriangleIcon,
  ArrowLeftIcon,
  ChevronDownIcon,
} from 'lucide-react';
import { NavLink as RLNavLink, Routes, Route, useLocation, useParams } from 'react-router-dom';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { QRCodeSVG } from 'qrcode.react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import './styles/global.css';

/* ==========================================================================
   UTILITY COMPONENTS
   ========================================================================== */

const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;
  const sizeClasses = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className={`glass-strong rounded-2xl w-full ${sizeClasses[size]} overflow-hidden animate-scale-in`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)]">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="btn-icon glass btn-ghost hover:bg-[var(--color-surface)]" aria-label="Close">
            <XCircleIcon width={20} height={20} />
          </button>
        </div>
        <div className="p-6 max-h-[70vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

const ConfirmDialog = ({ isOpen, onClose, title, message, onConfirm, confirmLabel = 'Delete', variant = 'danger' }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="glass-strong rounded-2xl max-w-md w-full overflow-hidden animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-[var(--color-border)]">
          <h3 className="text-lg font-bold">{title}</h3>
        </div>
        <div className="p-6">
          <p className="text-[var(--color-text-muted)] mb-6">{message}</p>
          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="btn btn-ghost">Cancel</button>
            <button onClick={onConfirm} className={`btn ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`}>
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Toast = ({ message, type = 'info', onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  const colors = { success: 'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success)]', error: 'bg-[var(--color-danger-bg)] text-[var(--color-danger)] border-[var(--color-danger)]', info: 'bg-[var(--color-info-bg)] text-[var(--color-info)] border-[var(--color-info)]' };
  return (
    <div className={`fixed bottom-6 right-6 z-[var(--z-toast)] glass-strong border px-4 py-3 rounded-xl flex items-center gap-3 animate-slide-up ${colors[type]}`} onClick={onClose}>
      <span className="flex-1">{message}</span>
      <button onClick={onClose} className="btn-icon opacity-50 hover:opacity-100"><XCircleIcon width={18} height={18} /></button>
    </div>
  );
};

/* ==========================================================================
   NAVIGATION BAR
   ========================================================================== */
const Navbar = () => {
  const [userRole] = useState(() => localStorage.getItem('userRole') || 'lecturer');

  const menuItems = userRole === 'lecturer'
    ? [
        { to: '/lecturer/dashboard', label: 'Dashboard' },
        { to: '/lecturer/courses', label: 'Courses' },
        { to: '/lecturer/attendance', label: 'Take Attendance' },
        { to: '/lecturer/reports', label: 'Reports' },
        { to: '/auth', label: 'Sign Out' },
      ]
    : [
        { to: '/student/dashboard', label: 'Dashboard' },
        { to: '/student/profile', label: 'My Profile' },
        { to: '/auth', label: 'Sign Out' },
      ];

  return (
    <nav className="glass-strong sticky top-0 z-[var(--z-sticky)] backdrop-filter:blur(24px) border-b border-[var(--color-border)] min-h-[60px] py-3">
      <div className="container flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.location.href = '/'}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor" className="gradient-text">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            <circle cx="9" cy="16" r="2" />
            <circle cx="15" cy="16" r="2" />
          </svg>
          <h1 className="text-xl font-bold">Attendly</h1>
        </div>
        <div className="flex items-center gap-3">
          {menuItems.map((item) => (
            <RLNavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => isActive
                ? 'bg-[var(--color-surface-strong)] text-white shadow-[0_0_15px_rgba(109,94,249,0.25)] px-3 py-2 rounded-md text-sm font-medium transition-colors'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-strong)] px-3 py-2 rounded-md text-sm font-medium transition-colors'
              }
            >
              {item.label}
            </RLNavLink>
          ))}
          <div className="relative w-8 h-8 rounded-full overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-xs font-medium text-white">
              {userRole.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

/* ==========================================================================
   CANVAS BACKGROUND (Auth)
   ========================================================================== */
const Canvas = () => {
  const [particles, setParticles] = useState([]);
  useEffect(() => {
    const particleCount = 45;
    const newParticles = [];
    for (let i = 0; i < particleCount; i++) {
      const size = Math.random() * 2 + 0.5;
      const x = Math.random() * window.innerWidth;
      const y = Math.random() * window.innerHeight;
      const opacity = Math.random() * 0.4 + 0.08;
      const color = Math.random() > 0.5 ? '#6D5EF9' : '#8B5CF6';
      newParticles.push({ x, y, size, opacity, color });
    }
    setParticles(newParticles);
  }, []);
  return (
    <svg className="absolute inset-0" viewBox="0 0 1000 700" style={{ opacity: 0.25 }}>
      {particles.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.size} style={{ opacity: p.opacity, fill: p.color }} />
      ))}
    </svg>
  );
};

/* ==========================================================================
   AUTH PAGE (Login / Register)
   ========================================================================== */
const AuthPage = () => {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const location = useLocation();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'login') {
      localStorage.setItem('userRole', 'lecturer');
      localStorage.setItem('userEmail', email);
      window.location.href = '/lecturer/dashboard';
    } else {
      localStorage.setItem('userRole', 'student');
      localStorage.setItem('userEmail', email);
      localStorage.setItem('userName', name);
      window.location.href = '/student/dashboard';
    }
  };

  return (
    <main className="min-h-screen overflow-hidden relative flex flex-col">
      <div className="absolute inset-0 overflow-hidden"><Canvas /></div>
      <div className="min-h-screen flex items-center justify-center py-12 px-4 container relative z-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="glass-strong rounded-2xl p-8 max-w-sm flex flex-col">
            <div className="text-center mb-8 flex-shrink-0">
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" className="mx-auto mb-3">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                <circle cx="9" cy="16" r="2" />
                <circle cx="15" cy="16" r="2" />
              </svg>
              <h2 className="text-2xl font-bold mt-2">{mode === 'login' ? 'Welcome back' : 'Create account'}</h2>
              <p className="text-[var(--color-text-muted)] text-sm mt-1">
                {mode === 'login' ? 'Sign in to your Attendly account' : 'Join Attendly — track your attendance anywhere'}
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4 flex-1 overflow-y-auto">
              <div>
                <label htmlFor="auth-email" className="block text-sm font-medium mb-2 text-[var(--color-text)]">Email address</label>
                <input id="auth-email" type="email" placeholder="you@university.edu" value={email} onChange={(e) => setEmail(e.target.value)} required className="input" />
              </div>
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="block text-sm font-medium mb-2 text-[var(--color-text)]">Full name</label>
                  <input id="auth-name" type="text" placeholder="Your full name" value={name} onChange={(e) => setName(e.target.value)} required className="input" />
                </div>
              )}
              <div>
                <label htmlFor="auth-password" className="block text-sm font-medium mb-2 text-[var(--color-text)]">Password</label>
                <input id="auth-password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required className="input" />
              </div>
              <button type="submit" className="btn btn-primary">{mode === 'login' ? 'Sign In' : 'Create Account'}</button>
            </form>
            <div className="text-center mt-6 text-sm flex-shrink-0">
              {mode === 'login' ? (
                <>Don't have an account? <button type="button" className="font-medium text-indigo-400 hover:underline ml-1" onClick={() => setMode('register')}>Register</button></>
              ) : (
                <>Already have an account? <button type="button" className="font-medium text-indigo-400 hover:underline ml-1" onClick={() => setMode('login')}>Sign In</button></>
              )}
            </div>
            <div className="text-center mt-4 flex-shrink-0">
              <p className="text-[var(--color-text-muted)] text-xs">By continuing, you agree to our Terms of Service and Privacy Policy.</p>
            </div>
          </div>
          <div className="relative flex items-center justify-center overflow-hidden flex-shrink-0">
            <div className="absolute -inset-6 bg-gradient-to-br from-indigo-600 to-violet-600 blur-[60px] rotate-6 opacity-20"></div>
            <svg width="400" height="400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="opacity-70">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              <circle cx="9" cy="16" r="2" />
              <circle cx="15" cy="16" r="2" />
              <path d="M12 3v2m0 9v2m0-3h2m-6 4h2m4 6v2m-8-6v2m0 3h2m-6-8h2m2-3v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2l2-3z" />
            </svg>
            <div className="absolute bottom-8 right-8 text-center md:text-right">
              <h3 className="text-lg font-semibold text-white">Secure & Private</h3>
              <p className="text-sm opacity-90">All data is encrypted and stored securely in the cloud.</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

/* ==========================================================================
   LECTURER PAGES (using useApp context)
   ========================================================================== */

const LecturerDashboard = () => {
  const { courses, sessions } = useApp();
  const totalSessions = sessions.length;
  const presentCount = sessions.reduce((sum, s) => sum + s.records.filter(r => r.status === 'present').length, 0);
  const absentCount = sessions.reduce((sum, s) => sum + s.records.filter(r => r.status === 'absent').length, 0);
  const lateCount = sessions.reduce((sum, s) => sum + s.records.filter(r => r.status === 'late').length, 0);
  const totalRecords = presentCount + absentCount + lateCount;
  const attendanceRate = totalRecords > 0 ? ((presentCount + lateCount) / totalRecords * 100).toFixed(1) : '0.0';

  return (
    <div className="py-8">
      <div className="container">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <article className="glass rounded-2xl p-6"><div className="w-10 h-10 rounded-xl bg-[var(--color-surface)] flex items-center justify-center mb-3"><CalendarDaysIcon width={20} height={20} /></div><p className="text-3xl font-bold gradient-text">{totalSessions}</p><p className="text-[var(--color-text-muted)] text-sm">Total Sessions</p></article>
          <article className="glass rounded-2xl p-6"><div className="w-10 h-10 rounded-xl bg-[var(--color-surface)] flex items-center justify-center mb-3"><UsersIcon width={20} height={20} /></div><p className="text-3xl font-bold text-[var(--color-success)]">{presentCount}</p><p className="text-[var(--color-text-muted)] text-sm">Present</p></article>
          <article className="glass rounded-2xl p-6"><div className="w-10 h-10 rounded-xl bg-[var(--color-surface)] flex items-center justify-center mb-3"><XCircleIcon width={20} height={20} /></div><p className="text-3xl font-bold text-[var(--color-danger)]">{absentCount}</p><p className="text-[var(--color-text-muted)] text-sm">Absent</p></article>
          <article className="glass rounded-2xl p-6"><div className="w-10 h-10 rounded-xl bg-[var(--color-surface)] flex items-center justify-center mb-3"><ClockIcon width={20} height={20} /></div><p className="text-3xl font-bold text-[var(--color-warning)]">{lateCount}</p><p className="text-[var(--color-text-muted)] text-sm">Late</p></article>
        </div>
        <div className="glass rounded-2xl p-6 mb-8">
          <p className="text-[var(--color-text-muted)] text-sm uppercase tracking-wider mb-3">Overall Attendance Rate</p>
          <div className="flex items-baseline gap-2"><p className="text-5xl font-bold gradient-text">{attendanceRate}%</p></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {courses.map((course) => (
            <article key={course.id} className="glass rounded-2xl p-6 hover:bg-[var(--color-surface)] transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center flex-shrink-0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2v2m0 9v2m0 9h2m-6 4h2m4 6v2m-8-6v2m0 3h2m-6 4h2" /></svg></div>
                <div className="flex-1 min-w-0"><h3 className="text-base font-medium mb-1">{course.name}</h3><p className="text-[var(--color-text-muted)] text-xs">Code: {course.code} • Enrolled: {course.students?.length || 0}</p></div>
                <div className="w-16 h-16 rounded-xl bg-[var(--color-surface)] flex items-center justify-center flex-shrink-0"><p className="text-xl font-bold gradient-text">{course.students?.length || 0} students</p></div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

const LecturerCourses = () => {
  const { courses, addCourse, updateCourse, deleteCourse } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', department: '' });
  const [toasts, setToasts] = useState([]);

  const resetForm = () => setForm({ name: '', code: '', department: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingCourse) {
      updateCourse(editingCourse.id, form);
      setToasts([...toasts, { id: Date.now(), message: 'Course updated!', type: 'success' }]);
    } else {
      addCourse(form);
      setToasts([...toasts, { id: Date.now(), message: 'Course created!', type: 'success' }]);
    }
    resetForm();
    setEditingCourse(null);
    setIsModalOpen(false);
  };

  const handleDelete = (id) => deleteCourse(id);

  return (
    <div className="py-8">
      <div className="container">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">My Courses</h2>
          <button className="btn btn-sm btn-primary" onClick={() => { setEditingCourse(null); resetForm(); setIsModalOpen(true); }}>
            <PlusIcon width={16} height={16} /> Add Course
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {courses.map((course) => (
            <article key={course.id} className="glass rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center flex-shrink-0">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2v2m0 9v2m0 9h2m-6 4h2m4 6v2m-8-6v2m0 3h2m-6 4h2" /></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-medium mb-1">{course.name}</h3>
                  <p className="text-[var(--color-text-muted)] text-xs">Code: {course.code} • {course.department} • {course.students?.length || 0} students</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn btn-sm btn-secondary" onClick={() => window.location.href = `/lecturer/course/${course.id}`}><UsersIcon width={14} height={14} /> Manage</button>
                  <button className="btn-icon glass btn-ghost text-sm py-1 px-2 rounded-md hover:bg-[var(--color-surface)]" onClick={() => { setEditingCourse(course); setForm({ name: course.name, code: course.code, department: course.department }); setIsModalOpen(true); }}><EditIcon width={16} height={16} /></button>
                  <button className="btn-icon glass btn-ghost text-sm py-1 px-2 rounded-md hover:bg-[var(--color-danger-bg)] text-[var(--color-danger)]" onClick={() => { if (confirm('Delete this course?')) handleDelete(course.id); }}><Trash2Icon width={16} height={16} /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); setEditingCourse(null); }} title={editingCourse ? 'Edit Course' : 'Add New Course'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="block text-sm font-medium mb-2">Course Name</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g., Introduction to Cloud Computing" className="input" required /></div>
          <div><label className="block text-sm font-medium mb-2">Course Code</label><input value={form.code} onChange={e => setForm({...form, code: e.target.value})} placeholder="e.g., CCC-001" className="input" required /></div>
          <div><label className="block text-sm font-medium mb-2">Department</label><input value={form.department} onChange={e => setForm({...form, department: e.target.value})} placeholder="e.g., Computer Science" className="input" required /></div>
          <div className="flex gap-3 pt-2"><button type="submit" className="btn btn-primary flex-1">{editingCourse ? 'Save Changes' : 'Create Course'}</button><button type="button" className="btn btn-ghost flex-1" onClick={() => setIsModalOpen(false)}>Cancel</button></div>
        </form>
      </Modal>
      {toasts.map(t => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => setToasts(toasts.filter(x => x.id !== t.id))} />
      ))}
    </div>
  );
};

const TakeAttendance = () => {
  const { courses, createSession } = useApp();
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [sessionOpen, setSessionOpen] = useState(false);
  const [records, setRecords] = useState([]);
  const [toasts, setToasts] = useState([]);

  const course = courses.find(c => c.id === selectedCourseId);

  useEffect(() => {
    if (course) {
      setRecords(course.students?.map(s => ({ studentId: s.id, name: s.name, matricule: s.matricule, status: 'present' })) || []);
    }
  }, [course]);

  const toggleStatus = (index) => {
    const statuses = ['present', 'absent', 'late'];
    const current = records[index].status;
    const next = statuses[(statuses.indexOf(current) + 1) % 3];
    setRecords(r => r.map((rec, i) => i === index ? { ...rec, status: next } : rec));
  };

  const openSession = () => {
    if (!course) return;
    setSessionOpen(true);
    setToasts([...toasts, { id: Date.now(), message: 'Session opened — mark attendance', type: 'info' }]);
  };

  const closeSession = () => {
    if (!course) return;
    createSession(selectedCourseId, records);
    setSessionOpen(false);
    setRecords([]);
    setSelectedCourseId('');
    setToasts([...toasts, { id: Date.now(), message: 'Session saved!', type: 'success' }]);
  };

  return (
    <div className="py-8">
      <div className="container">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Take Attendance</h2>
          {!sessionOpen && (
            <div className="flex items-center gap-3">
              <select value={selectedCourseId} onChange={e => setSelectedCourseId(e.target.value)} className="input input-sm w-64">
                <option value="">Select Course</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
              </select>
              <button className="btn btn-sm btn-primary" onClick={openSession} disabled={!selectedCourseId}>Open Session</button>
            </div>
          )}
        </div>

        {sessionOpen && course && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass rounded-2xl overflow-hidden">
              <div className="px-6 py-3 border-b border-[var(--color-border)]">
                <div className="flex gap-4">
                  <span className="text-sm font-medium text-[var(--color-text)]">Student</span>
                  <span className="text-sm font-medium text-[var(--color-text)]">Matricule</span>
                  <span className="text-sm font-medium text-[var(--color-text)]">Status</span>
                </div>
              </div>
              <div className="px-6 py-4 max-h-[500px] overflow-y-auto">
                <div className="space-y-2">
                  {records.map((rec, i) => (
                    <div key={rec.studentId} className="flex gap-4 py-3 rounded-xl bg-[var(--color-bg-elevated)] transition-colors hover:bg-[var(--color-surface)]">
                      <span className="flex-1 text-sm font-medium text-[var(--color-text)]">{rec.name}</span>
                      <span className="w-36 text-sm text-[var(--color-text-muted)]">{rec.matricule}</span>
                      <div className="flex gap-2">
                        {['present', 'absent', 'late'].map(st => (
                          <button
                            key={st}
                            className={`btn-icon w-9 h-9 rounded-full flex items-center justify-center transition-colors ${rec.status === st ? 'text-white' : ''} ${st === 'present' ? (rec.status === st ? 'bg-[var(--color-success)]' : 'text-[var(--color-success)] hover:bg-[var(--color-success-bg)]') : st === 'absent' ? (rec.status === st ? 'bg-[var(--color-danger)]' : 'text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]') : (rec.status === st ? 'bg-[var(--color-warning)]' : 'text-[var(--color-warning)] hover:bg-[var(--color-warning-bg)]')}`}
                            onClick={() => toggleStatus(i)}
                            aria-label={st}
                          >
                            {st === 'present' && <CheckCircleIcon width={16} height={16} />}
                            {st === 'absent' && <XCircleIcon width={16} height={16} />}
                            {st === 'late' && <ClockIcon width={16} height={16} />}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <aside className="glass rounded-2xl p-6">
              <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mb-4">Session Stats</p>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div><p className="text-2xl font-bold text-[var(--color-success)]">{records.filter(r => r.status === 'present').length}</p><p className="text-xs text-[var(--color-text-muted)]">Present</p></div>
                <div><p className="text-2xl font-bold text-[var(--color-warning)]">{records.filter(r => r.status === 'late').length}</p><p className="text-xs text-[var(--color-text-muted)]">Late</p></div>
                <div><p className="text-2xl font-bold text-[var(--color-danger)]">{records.filter(r => r.status === 'absent').length}</p><p className="text-xs text-[var(--color-text-muted)]">Absent</p></div>
              </div>
              <div className="flex gap-2">
                <button className="btn btn-danger flex-1" onClick={closeSession}>End Session & Save</button>
              </div>
            </aside>
          </div>
        )}
      </div>
      {toasts.map(t => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => setToasts(toasts.filter(x => x.id !== t.id))} />
      ))}
    </div>
  );
};

const LecturerReports = () => {
  const { sessions, courses } = useApp();
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [toasts, setToasts] = useState([]);

  // Group sessions by course for "classes per course" view
  const coursesWithStats = useMemo(() => {
    return courses.map(course => {
      const courseSessions = sessions.filter(s => s.courseId === course.id);
      const totalClasses = courseSessions.length;
      let totalPresent = 0;
      let totalLate = 0;
      let totalAbsent = 0;
      courseSessions.forEach(s => {
        s.records.forEach(r => {
          if (r.status === 'present') totalPresent++;
          else if (r.status === 'late') totalLate++;
          else if (r.status === 'absent') totalAbsent++;
        });
      });
      const totalRecords = totalPresent + totalLate + totalAbsent;
      const rate = totalRecords > 0 ? ((totalPresent + totalLate) / totalRecords * 100).toFixed(1) : '0';
      return { ...course, totalClasses, totalPresent, totalLate, totalAbsent, rate, courseSessions };
    });
  }, [courses, sessions]);

  const course = coursesWithStats.find(c => c.id === selectedCourseId);
  const session = sessions.find(s => s.id === selectedSessionId);

  const downloadPDF = () => {
    if (!session) return;
    const doc = new jsPDF();
    const now = new Date();

    // Header
    doc.setFillColor(109, 94, 249);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text('ATTENDLY — Attendance Report', 14, 22);
    doc.setFontSize(11);
    doc.text(`Course: ${session.courseName}`, 14, 32);
    doc.text(`Code: ${session.courseId}`, 14, 38);
    doc.text(`Session Date: ${new Date(session.createdAt).toLocaleDateString()}`, 14, 44);

    // Session stats
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    const present = session.records.filter(r => r.status === 'present').length;
    const late = session.records.filter(r => r.status === 'late').length;
    const absent = session.records.filter(r => r.status === 'absent').length;
    doc.text(`Total Students: ${session.records.length}`, 14, 54);
    doc.text(`Present: ${present} | Late: ${late} | Absent: ${absent}`, 14, 62);
    const rate = session.records.length > 0 ? ((session.records.length - absent) / session.records.length * 100).toFixed(1) : '0';
    doc.text(`Attendance Rate: ${rate}%`, 14, 70);

    // Student attendance table
    autoTable(doc, {
      startY: 80,
      head: [['Student', 'Matricule', 'Status']],
      body: session.records.map(r => [r.name, r.matricule, r.status.charAt(0).toUpperCase() + r.status.slice(1)]),
      theme: 'grid',
      headStyles: { fillColor: [109, 94, 249] },
    });

    // Footer with date
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Generated on ${now.toLocaleDateString()} ${now.toLocaleTimeString()} — Attendly Cloud Attendance System`, 14, doc.internal.pageSize.getHeight() - 8);
    }

    doc.save(`attendance-${session.courseName.replace(/[^a-z0-9]/gi, '-')}-${new Date(session.createdAt).toISOString().slice(0, 10)}.pdf`);
    setToasts([...toasts, { id: Date.now(), message: 'PDF downloaded!', type: 'success' }]);
  };

  const downloadCoursePDF = () => {
    if (!course) return;
    const doc = new jsPDF();
    const now = new Date();

    doc.setFillColor(109, 94, 249);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text('ATTENDLY — Course Attendance Summary', 14, 22);
    doc.setFontSize(11);
    doc.text(`Course: ${course.name}`, 14, 32);
    doc.text(`Code: ${course.code}`, 14, 38);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.text(`Total Classes: ${course.totalClasses}`, 14, 54);
    doc.text(`Present: ${course.totalPresent} | Late: ${course.totalLate} | Absent: ${course.totalAbsent}`, 14, 62);
    doc.text(`Overall Attendance Rate: ${course.rate}%`, 14, 70);

    // Per-class breakdown
    const classHead = [['Class Date', 'Students', 'Present', 'Late', 'Absent', 'Rate']];
    const classBody = course.courseSessions.map(s => {
      const p = s.records.filter(r => r.status === 'present').length;
      const l = s.records.filter(r => r.status === 'late').length;
      const a = s.records.filter(r => r.status === 'absent').length;
      const total = s.records.length;
      const r = total > 0 ? ((total - a) / total * 100).toFixed(1) : '0';
      return [new Date(s.createdAt).toLocaleDateString(), total.toString(), p.toString(), l.toString(), a.toString(), r + '%'];
    });

    autoTable(doc, {
      startY: 80,
      head: classHead,
      body: classBody,
      theme: 'grid',
      headStyles: { fillColor: [109, 94, 249] },
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Generated on ${now.toLocaleDateString()} — Attendly`, 14, doc.internal.pageSize.getHeight() - 8);
    }

    doc.save(`course-${course.code}-attendance-${new Date().toISOString().slice(0, 10)}.pdf`);
    setToasts([...toasts, { id: Date.now(), message: 'Course PDF downloaded!', type: 'success' }]);
  };

  return (
    <div className="py-8">
      <div className="container">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Attendance Reports</h2>
          <button className="btn btn-primary" onClick={downloadCoursePDF} disabled={!course}>
            <DownloadIcon width={16} height={16} /> Download Course PDF
          </button>
        </div>

        {/* Classes per Course Overview */}
        <div className="glass rounded-2xl p-6 mb-8">
          <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mb-4">Classes per Course</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
                  <th className="pb-3 font-medium">Course</th>
                  <th className="pb-3 font-medium">Code</th>
                  <th className="pb-3 font-medium text-center">Classes</th>
                  <th className="pb-3 font-medium text-center">Present</th>
                  <th className="pb-3 font-medium text-center">Late</th>
                  <th className="pb-3 font-medium text-center">Absent</th>
                  <th className="pb-3 font-medium text-center">Rate</th>
                  <th className="pb-3 font-medium">View</th>
                </tr>
              </thead>
              <tbody>
                {coursesWithStats.map(c => (
                  <tr key={c.id} className="border-b border-[var(--color-border)] hover:bg-[var(--color-surface)]">
                    <td className="py-3 font-medium">{c.name}</td>
                    <td className="py-3 text-[var(--color-text-muted)] font-mono">{c.code}</td>
                    <td className="py-3 text-center">{c.totalClasses}</td>
                    <td className="py-3 text-center">{c.totalPresent}</td>
                    <td className="py-3 text-center">{c.totalLate}</td>
                    <td className="py-3 text-center">{c.totalAbsent}</td>
                    <td className="py-3 text-center">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${parseFloat(c.rate) >= 75 ? 'bg-[var(--color-success-bg)] text-[var(--color-success)]' : 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]'}`}>
                        {c.rate}%
                      </span>
                    </td>
                    <td className="py-3">
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => setSelectedCourseId(c.id)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Course Detail: Dates + All Sessions */}
        {course && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Sessions list with dates */}
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">{course.name}</h3>
                <p className="text-[var(--color-text-muted)] text-sm">Code: {course.code}</p>
              </div>
              <p className="text-[var(--color-text-muted)] text-sm mb-4">
                Total classes held: <span className="font-semibold text-[var(--color-text)]">{course.totalClasses}</span>
              </p>
              <div className="space-y-2">
                {course.courseSessions.length === 0 ? (
                  <div className="text-center py-8 text-[var(--color-text-muted)]">No sessions recorded yet.</div>
                ) : (
                  course.courseSessions.map(s => {
                    const p = s.records.filter(r => r.status === 'present').length;
                    const l = s.records.filter(r => r.status === 'late').length;
                    const a = s.records.filter(r => r.status === 'absent').length;
                    const date = new Date(s.createdAt).toLocaleDateString();
                    return (
                      <div
                        key={s.id}
                        className={`flex items-center gap-4 py-3 rounded-xl cursor-pointer transition-colors border border-transparent ${selectedSessionId === s.id ? 'bg-[var(--color-surface-strong)] border-[var(--color-border-strong)]' : 'hover:bg-[var(--color-surface)] border-transparent'}`}
                        onClick={() => setSelectedSessionId(s.id)}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-1">
                            <span className="font-medium text-[var(--color-text)]">{date}</span>
                            <span className="text-xs text-[var(--color-text-muted)] px-2 py-0.5 rounded-full border border-[var(--color-border)]">
                              {s.records.length} students
                            </span>
                          </div>
                          <div className="flex gap-2 text-xs text-[var(--color-text-muted)]">
                            <span className="flex-1">✓ {p} Present</span>
                            <span className="flex-1">◐ {l} Late</span>
                            <span className="flex-1">✗ {a} Absent</span>
                          </div>
                        </div>
                        <ChevronDownIcon width={16} height={16} className="text-[var(--color-text-muted)]" />
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Selected session detail */}
            <div className="glass rounded-2xl p-6">
              <h3 className="text-lg font-bold mb-4">Session Details</h3>
              {session ? (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[var(--color-text-muted)] text-sm">{new Date(session.createdAt).toLocaleDateString()}</span>
                    <button className="btn btn-primary" onClick={downloadPDF}>
                      <DownloadIcon width={16} height={16} /> Download Session PDF
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mb-4 text-sm">
                    <div><p className="text-[var(--color-text-muted)]">Total Students</p><p className="text-xl font-bold">{session.records.length}</p></div>
                    <div><p className="text-[var(--color-text-muted)]">Present</p><p className="text-xl font-bold text-[var(--color-success)]">{session.records.filter(r => r.status === 'present').length}</p></div>
                    <div><p className="text-[var(--color-text-muted)]">Late</p><p className="text-xl font-bold text-[var(--color-warning)]">{session.records.filter(r => r.status === 'late').length}</p></div>
                    <div><p className="text-[var(--color-text-muted)]">Absent</p><p className="text-xl font-bold text-[var(--color-danger)]">{session.records.filter(r => r.status === 'absent').length}</p></div>
                    <div><p className="text-[var(--color-text-muted)]">Attendance Rate</p><p className="text-xl font-bold gradient-text">{session.records.length > 0 ? ((session.records.length - session.records.filter(r => r.status === 'absent').length) / session.records.length * 100).toFixed(1) : 0}%</p></div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
                          <th className="pb-2">Student</th>
                          <th className="pb-2">Matricule</th>
                          <th className="pb-2">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {session.records.map(r => (
                          <tr key={r.studentId} className="border-b border-[var(--color-border)]">
                            <td className="py-2 font-medium">{r.name}</td>
                            <td className="py-2 text-[var(--color-text-muted)]">{r.matricule}</td>
                            <td className="py-2">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${r.status === 'present' ? 'bg-[var(--color-success-bg)] text-[var(--color-success)]' : r.status === 'late' ? 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]' : 'bg-[var(--color-danger-bg)] text-[var(--color-danger)]'}`}>
                                {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-[var(--color-text-muted)]">
                  <FolderIcon width={32} height={32} className="mx-auto mb-3" />
                  <p>Select a session from the left to view details</p>
                </div>
              )}
            </div>
          </div>
        )}

        {toasts.map(t => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => setToasts(toasts.filter(x => x.id !== t.id))} />
        ))}
      </div>
    </div>
  );
};

/* ==========================================================================
   COURSE DETAIL (Students Management + QR Code)
   ========================================================================== */
const CourseDetail = ({ courseId }) => {
  const { courses, addStudent, updateStudent, deleteStudent } = useApp();
  const course = courses.find(c => c.id === courseId);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentForm, setStudentForm] = useState({ name: '', matricule: '' });
  const [showQR, setShowQR] = useState(false);
  const [toasts, setToasts] = useState([]);

  const resetForm = () => setStudentForm({ name: '', matricule: '' });

  const handleStudentSubmit = (e) => {
    e.preventDefault();
    if (!course) return;
    if (editingStudent) {
      updateStudent(courseId, editingStudent.id, studentForm);
      setToasts([...toasts, { id: Date.now(), message: 'Student updated!', type: 'success' }]);
    } else {
      addStudent(courseId, studentForm);
      setToasts([...toasts, { id: Date.now(), message: 'Student added!', type: 'success' }]);
    }
    resetForm();
    setEditingStudent(null);
    setIsStudentModalOpen(false);
  };

  const handleDeleteStudent = (id) => { if (confirm('Remove this student?')) deleteStudent(courseId, id); };

  const copyLink = () => {
    const url = `${window.location.origin}/join/${course?.code}`;
    navigator.clipboard.writeText(url);
    setToasts([...toasts, { id: Date.now(), message: 'Link copied to clipboard!', type: 'success' }]);
  };

  return (
    <div className="py-8">
      <div className="container">
        {course && (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <button className="btn btn-ghost mb-2" onClick={() => window.history.back()}><ArrowLeftIcon width={16} height={16} /> Back</button>
                <h2 className="text-2xl font-bold">{course.name}</h2>
                <p className="text-[var(--color-text-muted)]">Code: {course.code} • {course.department}</p>
              </div>
              <div className="flex gap-3">
                <button className="btn btn-primary" onClick={() => setShowQR(true)}><QrCodeIcon width={16} height={16} /> QR Code / Link</button>
                <button className="btn btn-primary" onClick={() => { setEditingStudent(null); resetForm(); setIsStudentModalOpen(true); }}><PlusIcon width={16} height={16} /> Add Student</button>
              </div>
            </div>

            {/* Students Table */}
            <div className="glass rounded-2xl overflow-hidden">
              <div className="px-6 py-3 border-b border-[var(--color-border)]">
                <div className="flex gap-4">
                  <span className="text-sm font-medium text-[var(--color-text)]">Student</span>
                  <span className="text-sm font-medium text-[var(--color-text)] w-48">Matricule</span>
                  <span className="text-sm font-medium text-[var(--color-text)]">Actions</span>
                </div>
              </div>
              <div className="px-6 py-4">
                {(course.students || []).length === 0 ? (
                  <div className="text-center py-12 text-[var(--color-text-muted)]">No students yet. Click "Add Student" to enroll.</div>
                ) : (
                  <div className="space-y-2">
                    {course.students.map(s => (
                      <div key={s.id} className="flex gap-4 py-3 rounded-xl bg-[var(--color-bg-elevated)] transition-colors hover:bg-[var(--color-surface)]">
                        <span className="flex-1 text-sm font-medium text-[var(--color-text)]">{s.name}</span>
                        <span className="w-48 text-sm text-[var(--color-text-muted)] font-mono">{s.matricule}</span>
                        <div className="flex gap-2">
                          <button className="btn-icon glass btn-ghost" onClick={() => { setEditingStudent(s); setStudentForm({ name: s.name, matricule: s.matricule }); setIsStudentModalOpen(true); }}><EditIcon width={16} height={16} /></button>
                          <button className="btn-icon glass btn-ghost text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]" onClick={() => handleDeleteStudent(s.id)}><Trash2Icon width={16} height={16} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* QR Modal */}
        <Modal isOpen={showQR} onClose={() => setShowQR(false)} title="Course Access QR Code" size="lg">
          {course && (
            <div className="space-y-6 text-center">
              <p className="text-[var(--color-text-muted)]">Students can scan this QR code or use the link below to join the course.</p>
              <div className="mx-auto p-4 bg-white rounded-xl inline-block">
                <QRCodeSVG value={`${window.location.origin}/join/${course.code}`} size={200} level="M" includeMargin={true} />
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 justify-center bg-[var(--color-bg-elevated)] rounded-xl px-4 py-3">
                  <span className="text-sm font-mono text-[var(--color-text-muted)] flex-1 text-left break-all">{window.location.origin}/join/{course.code}</span>
                  <button className="btn-icon glass btn-ghost" onClick={copyLink}><CopyIcon width={18} height={18} /></button>
                </div>
                <button className="btn btn-ghost" onClick={() => window.open(`${window.location.origin}/join/${course.code}`, '_blank')}><ExternalLinkIcon width={16} height={16} /> Open in New Tab</button>
              </div>
            </div>
          )}
        </Modal>

        {/* Add/Edit Student Modal */}
        <Modal isOpen={isStudentModalOpen} onClose={() => { setIsStudentModalOpen(false); resetForm(); setEditingStudent(null); }} title={editingStudent ? 'Edit Student' : 'Add Student'}>
          <form onSubmit={handleStudentSubmit} className="space-y-4">
            <div><label className="block text-sm font-medium mb-2">Full Name</label><input value={studentForm.name} onChange={e => setStudentForm({...studentForm, name: e.target.value})} placeholder="Student's full name" className="input" required /></div>
            <div><label className="block text-sm font-medium mb-2">Matricule (Student ID)</label><input value={studentForm.matricule} onChange={e => setStudentForm({...studentForm, matricule: e.target.value})} placeholder="e.g., STU-2024-001" className="input" required /></div>
            <div className="flex gap-3 pt-2"><button type="submit" className="btn btn-primary flex-1">{editingStudent ? 'Save Changes' : 'Add Student'}</button><button type="button" className="btn btn-ghost flex-1" onClick={() => setIsStudentModalOpen(false)}>Cancel</button></div>
          </form>
        </Modal>

        {toasts.map(t => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => setToasts(toasts.filter(x => x.id !== t.id))} />
        ))}
      </div>
    </div>
  );
};

/* ==========================================================================
   STUDENT DASHBOARD & PROFILE
   ========================================================================== */

const StudentDashboard = () => {
  const { courses } = useApp();
  const userName = localStorage.getItem('userName') || 'Student';
  const userEmail = localStorage.getItem('userEmail') || '';

  // Mock: student is enrolled in all courses for demo
  const myAttendance = courses.map(course => {
    const sessions = 12; // mock
    const present = Math.floor(Math.random() * 8) + 5;
    const absent = 12 - present;
    return { id: course.id, name: course.name, code: course.code, present, absent, sessions, attendance: Math.round((present / sessions) * 100) };
  });
  const overallRate = myAttendance.length > 0 ? Math.round(myAttendance.reduce((s, a) => s + a.attendance, 0) / myAttendance.length) : 0;

  return (
    <div className="py-8">
      <div className="container">
        <header className="glass rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center flex-shrink-0">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="16" r="5"/><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/></svg>
            </div>
            <div><h3 className="text-lg font-bold">{userName}</h3><p className="text-[var(--color-text-muted)]">Student</p></div>
          </div>
          <p className="text-[var(--color-text-muted)] text-sm">Track your attendance across all enrolled courses in real time.</p>
        </header>
        <div className="glass rounded-2xl p-6 mb-8">
          <p className="text-[var(--color-text-muted)] text-sm uppercase tracking-wider mb-3">Overall Attendance Rate</p>
          <div className="flex items-baseline gap-2"><p className="text-5xl font-bold gradient-text">{overallRate}%</p></div>
          <p className="text-[var(--color-text-muted)] text-sm mt-4">You need at least 75% attendance to avoid early-warning alerts.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {myAttendance.map(course => (
            <article key={course.id} className="glass rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center flex-shrink-0"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2v2m0 9v2m0 9h2m-6 4h2m4 6v2m-8-6v2m0 3h2m-6 4h2"/></svg></div>
                <div className="flex-1 min-w-0"><h3 className="text-base font-medium mb-1">{course.name}</h3><p className="text-[var(--color-text-muted)] text-xs">Course Code: {course.code}</p></div>
                <div className="w-16 h-16 rounded-xl bg-[var(--color-surface)] flex items-center justify-center flex-shrink-0"><p className="text-xl font-bold gradient-text">{course.attendance}%</p></div>
              </div>
              <p className="text-[var(--color-text-muted)] text-sm mt-3">Minimum required: 75%.{" "}{course.attendance >= 75 ? <span className="text-[var(--color-success)] font-medium">✓ You&rsquo;re on track!</span> : <span className="text-[var(--color-warning)] font-medium">⚠ Attendance below threshold</span>}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

const StudentProfile = () => {
  return (
    <div className="py-8">
      <div className="container">
        <div className="glass rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-4">My Profile</h2>
          <form className="grid grid-cols-1 gap-4">
            <div><label className="block text-sm font-medium mb-2">Full Name</label><input value={localStorage.getItem('userName') || 'NSHOM CIARA MBOE'} className="input" readOnly /></div>
            <div><label className="block text-sm font-medium mb-2">Email</label><input value={localStorage.getItem('userEmail') || 'nshom.mboe@university.edu'} className="input" readOnly /></div>
            <div><label className="block text-sm font-medium mb-2">Year of Study</label><select className="input"><option>Year 1</option><option>Year 2</option><option>Year 3</option><option>Year 4</option></select></div>
            <button type="button" className="btn btn-primary w-full">Update Profile</button>
          </form>
        </div>
      </div>
    </div>
  );
};

/* ==========================================================================
   LANDING PAGE
   ========================================================================== */
const LandingPage = () => {
  const scrollToSection = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); };
  return (
    <main className="min-h-screen relative">
      <nav className="glass-strong backdrop-filter:blur(24px) py-4 backdrop-blur-md border-b border-[var(--color-border)]">
        <div className="container flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => scrollToSection('hero')}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor" className="gradient-text"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /><circle cx="9" cy="16" r="2" /><circle cx="15" cy="16" r="2" /></svg>
            <h1 className="text-xl font-bold">Attendly</h1>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <button type="button" className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] font-medium" onClick={() => scrollToSection('features')}>Features</button>
            <button type="button" className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] font-medium" onClick={() => scrollToSection('how-it-works')}>How It Works</button>
            <button type="button" className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] font-medium" onClick={() => scrollToSection('tech-stack')}>Stack</button>
          </div>
          <button className="btn btn-primary hidden md:inline-block" onClick={() => window.location.href = '/auth'}>Get Started</button>
        </div>
      </nav>
      <section id="hero" className="pt-20 pb-16">
        <div className="container"><div className="grid lg:grid-cols-2 gap-16 items-center min-h-[60vh]">
          <div>
            <span className="inline-block px-3 py-1 text-xs font-medium uppercase tracking-wider bg-[var(--color-surface)] text-[var(--color-text-muted)] mb-6">Cloud-Based Student Attendance System</span>
            <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] mb-6">Attendance,<br /><span className="gradient-text">reimagined</span></h2>
            <p className="text-lg md:text-xl text-[var(--color-text-muted)] leading-relaxed mb-8 max-w-xl">A secure, cloud-hosted web application that enables lecturers to record and monitor student attendance online, and enables students to track their own attendance percentage in real time.</p>
            <div className="flex flex-wrap gap-3 mb-10"><button className="btn btn-primary" onClick={() => window.location.href = '/auth'}>Get Started</button><button className="btn btn-ghost" onClick={() => scrollToSection('how-it-works')}>Watch Demo</button></div>
            <div className="grid grid-cols-2 gap-3"><div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[var(--color-surface)] text-xs text-[var(--color-text-muted)]"><svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4l2 8L22 12l-8 2-8-2L12 2z" /><path d="M12 22v-4l-2-8L2 12l8-2 8 2L12 22z" /></svg>Real-time percentage calculation</div><div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[var(--color-surface)] text-xs text-[var(--color-text-muted)]"><svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4l2 8L22 12l-8 2-8-2L12 2z" /><path d="M12 22v-4l-2-8L2 12l8-2 8 2L12 22z" /></svg>Automated reports & alerts</div><div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[var(--color-surface)] text-xs text-[var(--color-text-muted)]"><svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4l2 8L22 12l-8 2-8-2L12 2z" /><path d="M12 22v-4l-2-8L2 12l8-2 8 2L12 22z" /></svg>Secure cloud storage</div><div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[var(--color-surface)] text-xs text-[var(--color-text-muted)]"><svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4l2 8L22 12l-8 2-8-2L12 2z" /><path d="M12 22v-4l-2-8L2 12l8-2 8 2L12 22z" /></svg>Cross-device access</div></div>
          </div>
          <div className="relative"><div className="absolute inset-0 rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-600 to-violet-600 opacity-5 animate-pulse-glow"></div><svg width="280" height="280" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /><circle cx="9" cy="16" r="2" /><circle cx="15" cy="16" r="2" /></svg><div className="absolute -inset-2 bg-[var(--color-surface)] rounded-3xl opacity-80 blur-md"></div></div>
        </div></div>
      </section>
      <section id="features" className="py-24 md:py-32 bg-[var(--color-bg-elevated)]"><div className="container"><div className="max-w-3xl mx-auto text-center mb-16"><span className="inline-block px-3 py-1 text-xs font-medium uppercase tracking-wider bg-[var(--color-surface)] text-[var(--color-text-muted)] mb-4">Key Features</span><h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need</h2><p className="text-[var(--color-text-muted)] max-w-xl mx-auto">Simple, reliable, and always available—built for the modern classroom.</p></div><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"><article className="glass rounded-2xl p-6 hover:bg-[var(--color-surface)]"><div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"><CalendarDaysIcon width={24} height={24} /></div><h3 className="text-xl font-bold mb-2">Course Management</h3><p className="text-[var(--color-text-muted)] text-sm">Create courses, add class sessions, share course codes or QR codes for students to join effortlessly.</p></article><article className="glass rounded-2xl p-6 hover:bg-[var(--color-surface)]"><div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"><UsersIcon width={24} height={24} /></div><h3 className="text-xl font-bold mb-2">Online Attendance Recording</h3><p className="text-[var(--color-text-muted)] text-sm">Mark each student as present, absent, or late with just a few clicks per session.</p></article><article className="glass rounded-2xl p-6 hover:bg-[var(--color-surface)]"><div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"><CheckCircleIcon width={24} height={24} /></div><h3 className="text-xl font-bold mb-2">Automatic Calculation</h3><p className="text-[var(--color-text-muted)] text-sm">The system instantly computes each student's attendance percentage per course without manual counting.</p></article><article className="glass rounded-2xl p-6 hover:bg-[var(--color-surface)]"><div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"><MailIcon width={24} height={24} /></div><h3 className="text-xl font-bold mb-2">Early-Warning Alerts</h3><p className="text-[var(--color-text-muted)] text-sm">Automatic email notifications when a student's attendance drops below a set threshold (e.g., 75%).</p></article><article className="glass rounded-2xl p-6 hover:bg-[var(--color-surface)]"><div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"><FolderIcon width={24} height={24} /></div><h3 className="text-xl font-bold mb-2">Reports & Downloads</h3><p className="text-[var(--color-text-muted)] text-sm">Generate attendance reports per course and per student—view online or download as PDF.</p></article><article className="glass rounded-2xl p-6 hover:bg-[var(--color-surface)]"><div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"><ShieldCheckIcon width={24} height={24} /></div><h3 className="text-xl font-bold mb-2">Cloud Security</h3><p className="text-[var(--color-text-muted)] text-sm">IAM-controlled access, secure storage, automatic backups, and CloudWatch monitoring keep your data safe.</p></article></div></div></section>
      <section id="how-it-works" className="py-24 md:py-32"><div className="container"><div className="max-w-4xl mx-auto text-center mb-16"><span className="inline-block px-3 py-1 text-xs font-medium uppercase tracking-wider bg-[var(--color-surface)] text-[var(--color-text-muted)] mb-4">How It Works</span><h2 className="text-3xl md:text-4xl font-bold mb-4">Four simple steps</h2><p className="text-[var(--color-text-muted)] max-w-xl mx-auto">Getting started is fast—just follow these four steps to set up your attendance system.</p></div><div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"><div className="glass rounded-2xl p-6 text-center"><div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6 bg-[var(--color-surface)]"><UsersIcon width={32} height={32} /></div><h3 className="text-xl font-bold mb-2">Set Up</h3><p className="text-[var(--color-text-muted)] text-sm">Lecturers register, create courses, share course codes; students register and join using a course code or QR code.</p></div><div className="glass rounded-2xl p-6 text-center"><div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6 bg-[var(--color-surface)]"><CalendarDaysIcon width={32} height={32} /></div><h3 className="text-xl font-bold mb-2">Record</h3><p className="text-[var(--color-text-muted)] text-sm">At each class, the lecturer opens a session and marks every student as present, absent, or late.</p></div><div className="glass rounded-2xl p-6 text-center"><div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6 bg-[var(--color-surface)]"><CheckCircleIcon width={32} height={32} /></div><h3 className="text-xl font-bold mb-2">Calculate</h3><p className="text-[var(--color-text-muted)] text-sm">The system instantly updates each student's attendance percentage.</p></div><div className="glass rounded-2xl p-6 text-center"><div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6 bg-[var(--color-surface)]"><MailIcon width={32} height={32} /></div><h3 className="text-xl font-bold mb-2">Report & Alert</h3><p className="text-[var(--color-text-muted)] text-sm">Lecturers view/download reports; students see their percentage and receive email alerts if below threshold.</p></div></div></div></section>
      <section id="tech-stack" className="py-24 md:py-32 bg-[var(--color-bg)]"><div className="container"><div className="max-w-4xl mx-auto text-center mb-16"><span className="inline-block px-3 py-1 text-xs font-medium uppercase tracking-wider bg-[var(--color-surface)] text-[var(--color-text-muted)] mb-4">Technology Stack</span><h2 className="text-3xl md:text-4xl font-bold mb-4">Trusted & modern</h2><p className="text-[var(--color-text-muted)] max-w-xl mx-auto">We selected beginner-friendly, widely used technologies that match what a second-year student can learn within one semester.</p></div><div className="grid grid-cols-2 gap-4 justify-center"><div className="flex flex-col items-center gap-2"><div className="w-12 h-12 rounded-xl bg-[var(--color-surface)] flex items-center justify-center"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2v2m0 9v2m0 9h2m-6 4h2m4 6v2m-8-6v2m0 3h2m-6 4h2"/></svg></div><span className="text-sm font-medium">Node.js</span></div><div className="flex flex-col items-center gap-2"><div className="w-12 h-12 rounded-xl bg-[var(--color-surface)] flex items-center justify-center"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2v2m0 9v2m0 9h2m-6 4h2m4 6v2m-8-6v2m0 3h2m-6 4h2"/></svg></div><span className="text-sm font-medium">Express.js</span></div><div className="flex flex-col items-center gap-2"><div className="w-12 h-12 rounded-xl bg-[var(--color-surface)] flex items-center justify-center"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2v2m0 9v2m0 9h2m-6 4h2m4 6v2m-8-6v2m0 3h2m-6 4h2"/></svg></div><span className="text-sm font-medium">PostgreSQL</span></div><div className="flex flex-col items-center gap-2"><div className="w-12 h-12 rounded-xl bg-[var(--color-surface)] flex items-center justify-center"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2v2m0 9v2m0 9h2m-6 4h2m4 6v2m-8-6v2m0 3h2m-6 4h2"/></svg></div><span className="text-sm font-medium">Bootstrap</span></div></div></div></section>
      <section id="cta" className="py-24 md:py-32 bg-gradient-to-b from-[var(--gradient-primary)] to-[var(--gradient-primary-reverse)]"><div className="container"><div className="max-w-2xl mx-auto text-center"><span className="inline-block px-4 py-2 text-sm font-semibold uppercase tracking-wider bg-white text-[var(--color-bg-deep)] mb-6 rounded-full">Ready to transform attendance tracking?</span><h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Start recording attendance in minutes, not hours</h2><p className="text-white text-lg mb-8 max-w-xl mx-auto opacity-90">Whether you're a lecturer or a student, Attendly gives you the tools you need—securely, instantly, from anywhere.</p><div className="flex flex-col sm:flex-row gap-4 justify-center"><button className="btn btn-primary btn-lg" onClick={() => window.location.href = '/auth'}>Get Started Free</button><button className="btn btn-ghost btn-lg opacity-80" onClick={() => scrollToSection('features')}>Learn More</button></div></div></div></section>
      <footer id="footer" className="py-12 bg-[var(--color-bg-elevated)] border-t border-[var(--color-border)]"><div className="container"><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12"><div><h4 className="text-xl font-bold mb-4">Attendly</h4><p className="text-[var(--color-text-muted)] text-sm">A cloud-based student attendance management system for the modern classroom.</p></div><div className="space-y-3 text-sm"><h5 className="font-medium text-[var(--color-text)] mb-3">Features</h5><ul className="space-y-1"><li><a href="#" onClick={() => scrollToSection('features')} className="hover:text-[var(--color-text)]">Course Management</a></li><li><a href="#" onClick={() => scrollToSection('features')} className="hover:text-[var(--color-text)]">Online Attendance</a></li><li><a href="#" onClick={() => scrollToSection('features')} className="hover:text-[var(--color-text)]">Auto Calculation</a></li><li><a href="#" onClick={() => scrollToSection('features')} className="hover:text-[var(--color-text)]">Early-Warning Alerts</a></li><li><a href="#" onClick={() => scrollToSection('features')} className="hover:text-[var(--color-text)]">Reports & Downloads</a></li><li><a href="#" onClick={() => scrollToSection('features')} className="hover:text-[var(--color-text)]">Cloud Security</a></li></ul></div><div className="space-y-3 text-sm"><h5 className="font-medium text-[var(--color-text)] mb-3">Company</h5><ul className="space-y-1"><li><a href="#" className="hover:text-[var(--color-text)]">About</a></li><li><a href="#" className="hover:text-[var(--color-text)]">Pricing</a></li><li><a href="#" className="hover:text-[var(--color-text)]">Contact</a></li></ul></div><div className="space-y-3"><h5 className="font-medium text-[var(--color-text)] mb-3">Legal</h5><ul className="space-y-1"><li><a href="#" className="hover:text-[var(--color-text)]">Terms</a></li><li><a href="#" className="hover:text-[var(--color-text)]">Privacy</a></li></ul></div></div><div className="pt-8 border-t border-[var(--color-border)] flex flex-col md:flex-row justify-between items-center gap-4 text-sm"><p className="text-[var(--color-text-muted)]">2026 Attendly. All rights reserved.</p><div className="flex items-center gap-4"><a href="#" className="hover:text-[var(--color-text)] text-[var(--color-text-muted)]">GitHub</a><a href="#" className="hover:text-[var(--color-text)] text-[var(--color-text-muted)]">Documentation</a></div></div></div></footer>
    </main>
  );
};

/* ==========================================================================
   APP ROOT — Wraps everything in AppProvider
   ========================================================================== */
const AppRoutes = () => {
  const location = useLocation();
  const userRole = localStorage.getItem('userRole') || null;

  useEffect(() => {
    if (location.pathname === '/' && userRole) {
      window.location.replace(userRole === 'lecturer' ? '/lecturer/dashboard' : '/student/dashboard');
    }
  }, [location.pathname, userRole]);

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/lecturer/dashboard" element={<LecturerDashboard />} />
      <Route path="/lecturer/courses" element={<LecturerCourses />} />
      <Route path="/lecturer/attendance" element={<TakeAttendance />} />
      <Route path="/lecturer/reports" element={<LecturerReports />} />
      <Route path="/lecturer/course/:courseId" element={<CourseDetailRoute />} />
      <Route path="/student/dashboard" element={<StudentDashboard />} />
      <Route path="/student/profile" element={<StudentProfile />} />
    </Routes>
  );
};

const CourseDetailRoute = () => {
  const { courseId } = useParams();
  return <CourseDetail courseId={courseId} />;
};

/* ==========================================================================
   MAIN APP — with Provider
   ========================================================================== */
const App = () => {
  return (
    <AppProvider>
      <div>
        <Navbar />
        <main className="min-h-screen">
          <AppRoutes />
        </main>
      </div>
    </AppProvider>
  );
};

export default App;