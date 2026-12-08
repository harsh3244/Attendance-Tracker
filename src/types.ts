export type AttendanceStatus = 'P' | 'A' | 'L' | 'E'; // Present, Absent, Late, Excused

export interface Student {
  id: string;
  rollNo: string;
  name: string;
  department?: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  workingDays: number;
  instructor?: string;
}

// subjectId -> dateString (YYYY-MM-DD) -> studentId -> AttendanceStatus
export type AttendanceData = Record<string, Record<string, Record<string, AttendanceStatus>>>;

export interface SubjectStudentStats {
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  recordedSessions: number;
  effectiveWorkingDays: number;
  presentPercentage: number;
  absentPercentage: number;
  isEligible: boolean;
  status: 'ELIGIBLE' | 'SHORTAGE' | 'CRITICAL';
  classesNeededForThreshold: number;
  safeBunksRemaining: number;
}

export interface OverallStudentStats {
  student: Student;
  totalPresent: number;
  totalAbsent: number;
  totalLate: number;
  totalExcused: number;
  totalWorkingDays: number;
  totalRecordedSessions: number;
  overallPresentPercentage: number;
  overallAbsentPercentage: number;
  isEligible: boolean;
  status: 'ELIGIBLE' | 'SHORTAGE' | 'CRITICAL';
  subjectBreakdown: Record<string, SubjectStudentStats>;
  classesNeededOverall: number;
  safeBunksOverall: number;
}

export interface AppSettings {
  requiredPercentage: number; // e.g. 75
  academicYear: string;
  semester: string;
  className: string;
}
