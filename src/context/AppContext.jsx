/* ==========================================================================
   ATTENDLY — GLOBAL APPLICATION CONTEXT / DATA STORE
   ========================================================================== */
import React, { createContext, useContext, useState, useMemo } from 'react';

export const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [courses, setCourses] = useState(() => [
    {
      id: 'c1',
      name: 'CEC315 - Introduction to Cloud Computing',
      code: 'CCC-001',
      department: 'Computer Science',
      students: [
        { id: 's1', name: 'John Doe', matricule: 'STU-2024-001' },
        { id: 's2', name: 'Jane Smith', matricule: 'STU-2024-002' },
        { id: 's3', name: 'Alice Johnson', matricule: 'STU-2024-003' },
        { id: 's4', name: 'Bob Williams', matricule: 'STU-2024-004' },
        { id: 's5', name: 'Carol Davis', matricule: 'STU-2024-005' },
      ],
    },
    {
      id: 'c2',
      name: 'CEC316 - Database Systems',
      code: 'DB-202',
      department: 'Computer Science',
      students: [
        { id: 's6', name: 'David Brown', matricule: 'STU-2024-006' },
        { id: 's7', name: 'Emma Wilson', matricule: 'STU-2024-007' },
      ],
    },
  ]);

  const [sessions, setSessions] = useState(() => [
    {
      id: 'se1',
      courseId: 'c1',
      courseName: 'CEC315 - Introduction to Cloud Computing',
      createdAt: '2026-11-20T09:30:00Z',
      status: 'completed',
      records: [
        { studentId: 's1', name: 'John Doe', matricule: 'STU-2024-001', status: 'present' },
        { studentId: 's2', name: 'Jane Smith', matricule: 'STU-2024-002', status: 'present' },
        { studentId: 's3', name: 'Alice Johnson', matricule: 'STU-2024-003', status: 'late' },
        { studentId: 's4', name: 'Bob Williams', matricule: 'STU-2024-004', status: 'absent' },
        { id: 's5', name: 'Carol Davis', matricule: 'STU-2024-005', status: 'present' },
      ],
    },
  ]);

  const addCourse = (course) => {
    const newCourse = { ...course, id: `c${Date.now()}`, students: course.students || [] };
    setCourses((prev) => [...prev, newCourse]);
    return newCourse;
  };

  const updateCourse = (courseId, updates) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, ...updates } : c))
    );
  };

  const deleteCourse = (courseId) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
  };

  const addStudent = (courseId, student) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? { ...c, students: [...(c.students || []), { ...student, id: `s${Date.now()}` }] }
          : c
      )
    );
  };

  const updateStudent = (courseId, studentId, updates) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? {
              ...c,
              students: (c.students || []).map((s) =>
                s.id === studentId ? { ...s, ...updates } : s
              ),
            }
          : c
      )
    );
  };

  const deleteStudent = (courseId, studentId) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? { ...c, students: (c.students || []).filter((s) => s.id !== studentId) }
          : c
      )
    );
  };

  const createSession = (courseId, records) => {
    const course = courses.find((c) => c.id === courseId);
    const newSession = {
      id: `se${Date.now()}`,
      courseId,
      courseName: course?.name || '',
      createdAt: new Date().toISOString(),
      status: 'completed',
      records: records.map((r) => ({ ...r })),
    };
    setSessions((prev) => [...prev, newSession]);
    return newSession;
  };

  const value = useMemo(
    () => ({
      courses,
      sessions,
      addCourse,
      updateCourse,
      deleteCourse,
      addStudent,
      updateStudent,
      deleteStudent,
      createSession,
    }),
    [courses, sessions]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
