import React, { useState, useEffect, useMemo } from 'react';
import { 
  DEFAULT_SUBJECTS, 
  DEFAULT_STUDENTS, 
  DEFAULT_SETTINGS, 
  generateInitialAttendance 
} from './data/defaultData';
import { 
  AppSettings, 
  AttendanceData, 
  AttendanceStatus, 
  Student, 
  Subject 
} from './types';
import { 
  calculateAllStudentsOverallStats, 
  getTodayDateString 
} from './utils/calculations';
import { NavbarHeader } from './components/NavbarHeader';
import { SubjectSelector } from './components/SubjectSelector';
import { WorkingDaysBar } from './components/WorkingDaysBar';
import { AttendanceMatrixTable } from './components/AttendanceMatrixTable';
import { OverallAttendanceDashboard } from './components/OverallAttendanceDashboard';
import { EditSubjectsModal } from './components/EditSubjectsModal';
import { AddStudentModal } from './components/AddStudentModal';
import { ResetModal } from './components/ResetModal';
import { ExportReportModal } from './components/ExportReportModal';
import { 
  BookOpen, 
  CalendarCheck, 
  Users, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  Sparkles,
  Info
} from 'lucide-react';

const STORAGE_KEYS = {
  SUBJECTS: 'sat_subjects_v2',
  STUDENTS: 'sat_students_v2',
  ATTENDANCE: 'sat_attendance_v2',
  SETTINGS: 'sat_settings_v2',
};

export default function App() {
  // 1. Initial State from LocalStorage or Defaults
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
      return saved ? JSON.parse(saved) : DEFAULT_SUBJECTS;
    } catch {
      return DEFAULT_SUBJECTS;
    }
  });

  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      return saved ? JSON.parse(saved) : DEFAULT_STUDENTS;
    } catch {
      return DEFAULT_STUDENTS;
    }
  });

  const [attendanceData, setAttendanceData] = useState<AttendanceData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
      return saved ? JSON.parse(saved) : generateInitialAttendance();
    } catch {
      return generateInitialAttendance();
    }
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [activeSubjectId, setActiveSubjectId] = useState<string>(() => subjects[0]?.id || 'sub-1');
  const [isOverallView, setIsOverallView] = useState<boolean>(false);

  // Modals state
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isEditSubjectsOpen, setIsEditSubjectsOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // 2. Persist to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendanceData));
  }, [attendanceData]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Ensure active subject is always valid
  const currentSubject = useMemo(() => {
    return subjects.find((s) => s.id === activeSubjectId) || subjects[0] || {
      id: 'sub-1',
      name: 'Subject 1',
      code: 'SUB101',
      workingDays: 30,
    };
  }, [subjects, activeSubjectId]);

  // 3. Reactive Calculations for all students
  const allStats = useMemo(() => {
    return calculateAllStudentsOverallStats(
      students,
      subjects,
      attendanceData,
      settings.requiredPercentage
    );
  }, [students, subjects, attendanceData, settings.requiredPercentage]);

  // 4. Handlers
  const handleUpdateStatus = (
    subjectId: string,
    date: string,
    studentId: string,
    status: AttendanceStatus
  ) => {
    setAttendanceData((prev) => {
      const copy = { ...prev };
      if (!copy[subjectId]) copy[subjectId] = {};
      if (!copy[subjectId][date]) copy[subjectId][date] = {};
      copy[subjectId][date] = {
        ...copy[subjectId][date],
        [studentId]: status,
      };
      return copy;
    });
  };

  const handleAddDate = (subjectId: string, date: string) => {
    if (!date) return;
    setAttendanceData((prev) => {
      const copy = { ...prev };
      if (!copy[subjectId]) copy[subjectId] = {};
      if (copy[subjectId][date]) {
        return prev;
      }
      // Initialize with default 'P' (Present) for all active students
      const newDateMarks: Record<string, AttendanceStatus> = {};
      students.forEach((stu) => {
        newDateMarks[stu.id] = 'P';
      });

      copy[subjectId][date] = newDateMarks;
      return copy;
    });
  };

  const handleUpdateStudent = (
    studentId: string,
    updated: { name: string; rollNo: string; department?: string }
  ) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, ...updated } : s))
    );
  };

  const handleQuickMarkStudentAllDates = (
    subjectId: string,
    studentId: string,
    status: 'P' | 'A'
  ) => {
    setAttendanceData((prev) => {
      const copy = { ...prev };
      if (!copy[subjectId]) return prev;
      const subDates = { ...copy[subjectId] };
      Object.keys(subDates).forEach((d) => {
        subDates[d] = {
          ...subDates[d],
          [studentId]: status,
        };
      });
      copy[subjectId] = subDates;
      return copy;
    });
  };

  const handleDeleteDate = (subjectId: string, date: string) => {
    setAttendanceData((prev) => {
      const copy = { ...prev };
      if (copy[subjectId] && copy[subjectId][date]) {
        const subCopy = { ...copy[subjectId] };
        delete subCopy[date];
        copy[subjectId] = subCopy;
      }
      return copy;
    });
  };

  const handleBatchMarkDate = (
    subjectId: string,
    date: string,
    status: AttendanceStatus
  ) => {
    setAttendanceData((prev) => {
      const copy = { ...prev };
      if (!copy[subjectId]) copy[subjectId] = {};
      const newMarks: Record<string, AttendanceStatus> = {};
      students.forEach((s) => {
        newMarks[s.id] = status;
      });
      copy[subjectId][date] = newMarks;
      return copy;
    });
  };

  const handleUpdateWorkingDays = (subjectId: string, days: number) => {
    setSubjects((prev) =>
      prev.map((s) => (s.id === subjectId ? { ...s, workingDays: days } : s))
    );
  };

  const handleSaveSubjects = (updatedSubjects: Subject[]) => {
    setSubjects(updatedSubjects);
  };

  const handleAddSingleStudent = (newStudentData: Omit<Student, 'id'>) => {
    const newStudent: Student = {
      ...newStudentData,
      id: `stu-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    setStudents((prev) => [...prev, newStudent]);

    // Populate existing dates with default 'P'
    setAttendanceData((prev) => {
      const copy = { ...prev };
      subjects.forEach((sub) => {
        if (copy[sub.id]) {
          Object.keys(copy[sub.id]).forEach((d) => {
            if (!copy[sub.id][d][newStudent.id]) {
              copy[sub.id][d][newStudent.id] = 'P';
            }
          });
        }
      });
      return copy;
    });
  };

  const handleBulkAddStudents = (newStudentsData: Omit<Student, 'id'>[]) => {
    const created: Student[] = newStudentsData.map((data, i) => ({
      ...data,
      id: `stu-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 4)}`,
    }));

    setStudents((prev) => [...prev, ...created]);

    setAttendanceData((prev) => {
      const copy = { ...prev };
      subjects.forEach((sub) => {
        if (copy[sub.id]) {
          Object.keys(copy[sub.id]).forEach((d) => {
            created.forEach((st) => {
              if (!copy[sub.id][d][st.id]) {
                copy[sub.id][d][st.id] = 'P';
              }
            });
          });
        }
      });
      return copy;
    });
  };

  const handleDeleteStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    // Remove from attendance records
    setAttendanceData((prev) => {
      const copy = { ...prev };
      subjects.forEach((sub) => {
        if (copy[sub.id]) {
          Object.keys(copy[sub.id]).forEach((d) => {
            if (copy[sub.id][d][studentId]) {
              delete copy[sub.id][d][studentId];
            }
          });
        }
      });
      return copy;
    });
  };

  // Reset Handlers
  const handleResetMarksOnly = () => {
    const emptyAttendance: AttendanceData = {};
    subjects.forEach((sub) => {
      emptyAttendance[sub.id] = {};
    });
    setAttendanceData(emptyAttendance);
  };

  const handleFullResetBlank = () => {
    const blankSubjects: Subject[] = [
      { id: 'sub-1', name: 'Subject 1', code: 'SUB101', workingDays: 30 },
      { id: 'sub-2', name: 'Subject 2', code: 'SUB102', workingDays: 30 },
      { id: 'sub-3', name: 'Subject 3', code: 'SUB103', workingDays: 30 },
      { id: 'sub-4', name: 'Subject 4', code: 'SUB104', workingDays: 30 },
      { id: 'sub-5', name: 'Subject 5', code: 'SUB105', workingDays: 30 },
    ];
    setSubjects(blankSubjects);
    setStudents([]);
    const emptyAtt: AttendanceData = {};
    blankSubjects.forEach((s) => { emptyAtt[s.id] = {}; });
    setAttendanceData(emptyAtt);
    setActiveSubjectId(blankSubjects[0].id);
    setIsOverallView(false);
  };

  const handleReloadDemoData = () => {
    setSubjects(DEFAULT_SUBJECTS);
    setStudents(DEFAULT_STUDENTS);
    setAttendanceData(generateInitialAttendance());
    setSettings(DEFAULT_SETTINGS);
    setActiveSubjectId(DEFAULT_SUBJECTS[0].id);
  };

  // Active subject recorded date count
  const currentSubjectRecordedDatesCount = Object.keys(attendanceData[currentSubject.id] || {}).length;

  return (
    <div className="min-h-screen bg-[#FDFDFB] text-[#121212] flex flex-col font-sans selection:bg-[#121212] selection:text-[#FDFDFB]">
      {/* 1. Sticky Navigation Header */}
      <NavbarHeader
        settings={settings}
        subjects={subjects}
        allStats={allStats}
        onUpdateRequiredPercentage={(pct) => setSettings((prev) => ({ ...prev, requiredPercentage: pct }))}
        onOpenAddStudent={() => setIsAddStudentOpen(true)}
        onOpenEditSubjects={() => setIsEditSubjectsOpen(true)}
        onOpenResetModal={() => setIsResetModalOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
      />

      {/* 2. Main Content Container */}
      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 py-6 flex-1 w-full">
        {/* Subject Navigation Pills */}
        <SubjectSelector
          subjects={subjects}
          activeSubjectId={currentSubject.id}
          isOverallView={isOverallView}
          allStats={allStats}
          requiredPercentage={settings.requiredPercentage}
          onSelectSubject={(id) => {
            setActiveSubjectId(id);
            setIsOverallView(false);
          }}
          onSelectOverall={() => setIsOverallView(true)}
          onOpenEditSubjects={() => setIsEditSubjectsOpen(true)}
        />

        {/* View Switcher: Individual Subject Matrix View vs Overall Master Register */}
        {!isOverallView ? (
          <div>
            {/* Working Days Configuration Bar for Active Subject */}
            <WorkingDaysBar
              currentSubject={currentSubject}
              recordedDateCount={currentSubjectRecordedDatesCount}
              onUpdateWorkingDays={handleUpdateWorkingDays}
              requiredPercentage={settings.requiredPercentage}
            />

            {/* Attendance Spreadsheet Matrix Table */}
            <AttendanceMatrixTable
              currentSubject={currentSubject}
              subjects={subjects}
              students={students}
              attendanceData={attendanceData}
              allStats={allStats}
              requiredPercentage={settings.requiredPercentage}
              onUpdateStatus={handleUpdateStatus}
              onAddDate={handleAddDate}
              onDeleteDate={handleDeleteDate}
              onBatchMarkDate={handleBatchMarkDate}
              onOpenAddStudent={() => setIsAddStudentOpen(true)}
              onUpdateStudent={handleUpdateStudent}
              onDeleteStudent={handleDeleteStudent}
              onQuickMarkStudentAllDates={handleQuickMarkStudentAllDates}
            />
          </div>
        ) : (
          /* Overall Attendance Dashboard & Master Register Section */
          <OverallAttendanceDashboard
            subjects={subjects}
            allStats={allStats}
            requiredPercentage={settings.requiredPercentage}
            onSelectSubject={(id) => {
              setActiveSubjectId(id);
              setIsOverallView(false);
            }}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
            onQuickMarkStudentAllDates={handleQuickMarkStudentAllDates}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E5E5E1] bg-[#FDFDFB] py-5 text-center text-xs text-[#73736C]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-serif italic text-[13px] text-[#4A4A46]">
            Student Attendance Tracker &mdash; 5-Subject Academic Record
          </span>
          <span className="font-mono text-[11px] text-[#888880]">
            Formula: (Present Days / Working Days) &times; 100 &bull; Mandatory Threshold: &ge;{settings.requiredPercentage}%
          </span>
        </div>
      </footer>

      {/* Modals */}
      <EditSubjectsModal
        isOpen={isEditSubjectsOpen}
        subjects={subjects}
        onClose={() => setIsEditSubjectsOpen(false)}
        onSaveSubjects={handleSaveSubjects}
      />

      <AddStudentModal
        isOpen={isAddStudentOpen}
        students={students}
        onClose={() => setIsAddStudentOpen(false)}
        onAddSingleStudent={handleAddSingleStudent}
        onBulkAddStudents={handleBulkAddStudents}
        onDeleteStudent={handleDeleteStudent}
      />

      <ResetModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onResetMarksOnly={handleResetMarksOnly}
        onFullResetBlank={handleFullResetBlank}
        onReloadDemoData={handleReloadDemoData}
      />

      <ExportReportModal
        isOpen={isExportModalOpen}
        subjects={subjects}
        allStats={allStats}
        requiredPercentage={settings.requiredPercentage}
        onClose={() => setIsExportModalOpen(false)}
      />
    </div>
  );
}
