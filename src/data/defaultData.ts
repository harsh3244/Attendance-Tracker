import { AppSettings, AttendanceData, Student, Subject } from '../types';

export const DEFAULT_SUBJECTS: Subject[] = [
  { id: 'sub-1', name: 'Mathematics', code: 'MATH101', workingDays: 30, instructor: 'Dr. Robert Vance' },
  { id: 'sub-2', name: 'Physics', code: 'PHYS102', workingDays: 28, instructor: 'Prof. Helen Clark' },
  { id: 'sub-3', name: 'Chemistry', code: 'CHEM103', workingDays: 28, instructor: 'Dr. Alan Grant' },
  { id: 'sub-4', name: 'Computer Science', code: 'CS104', workingDays: 32, instructor: 'Prof. Sarah Lin' },
  { id: 'sub-5', name: 'English Literature', code: 'ENG105', workingDays: 26, instructor: 'Dr. Marcus Wright' },
];

export const DEFAULT_STUDENTS: Student[] = [
  { id: 'stu-1', rollNo: 'CS-01', name: 'Aarav Sharma', department: 'Computer Science' },
  { id: 'stu-2', rollNo: 'CS-02', name: 'Priya Patel', department: 'Computer Science' },
  { id: 'stu-3', rollNo: 'CS-03', name: 'Rohan Deshmukh', department: 'Computer Science' },
  { id: 'stu-4', rollNo: 'CS-04', name: 'Ananya Gupta', department: 'Computer Science' },
  { id: 'stu-5', rollNo: 'CS-05', name: 'Vikram Mehta', department: 'Computer Science' },
  { id: 'stu-6', rollNo: 'CS-06', name: 'Sneha Reddy', department: 'Computer Science' },
  { id: 'stu-7', rollNo: 'CS-07', name: 'Aditya Verma', department: 'Computer Science' },
  { id: 'stu-8', rollNo: 'CS-08', name: 'Diya Nair', department: 'Computer Science' },
  { id: 'stu-9', rollNo: 'CS-09', name: 'Karan Malhotra', department: 'Computer Science' },
  { id: 'stu-10', rollNo: 'CS-10', name: 'Tanvi Joshi', department: 'Computer Science' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  requiredPercentage: 75,
  academicYear: '2025-2026',
  semester: 'Semester V',
  className: 'B.Tech CS - Section A',
};

// Generate sample dates for demonstration
export const SAMPLE_DATES = [
  '2026-08-17',
  '2026-08-18',
  '2026-08-19',
  '2026-08-20',
  '2026-08-21',
  '2026-08-24',
  '2026-08-25',
  '2026-08-26',
];

export function generateInitialAttendance(): AttendanceData {
  const data: AttendanceData = {};

  // For each subject, populate attendance records
  DEFAULT_SUBJECTS.forEach((subject, subIndex) => {
    data[subject.id] = {};
    SAMPLE_DATES.forEach((date, dateIdx) => {
      data[subject.id][date] = {};
      DEFAULT_STUDENTS.forEach((student, stuIdx) => {
        // Deterministic pseudo-random pattern for realistic variation
        const hash = (subIndex * 7 + stuIdx * 13 + dateIdx * 19) % 10;
        
        // Students 1, 2, 4, 8 have high attendance (>=85%)
        // Students 3, 6 have moderate attendance (70-80%)
        // Students 5, 9, 10 have lower attendance (<75% to show shortage calculations)
        let status: 'P' | 'A' = 'P';
        if (stuIdx === 4 || stuIdx === 8) {
          status = hash > 3 ? 'A' : 'P';
        } else if (stuIdx === 2 || stuIdx === 5) {
          status = hash > 6 ? 'A' : 'P';
        } else if (stuIdx === 9) {
          status = hash > 4 ? 'A' : 'P';
        } else {
          status = hash > 8 ? 'A' : 'P';
        }

        data[subject.id][date][student.id] = status;
      });
    });
  });

  return data;
}
