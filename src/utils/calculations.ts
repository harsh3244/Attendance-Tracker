import { AttendanceData, OverallStudentStats, Student, Subject, SubjectStudentStats } from '../types';

/**
 * Calculate attendance statistics for a single student in a single subject.
 * Formula requested:
 * Present Percentage = (Present Days / Working Days) * 100
 * Absent Percentage = (Absent Days / Working Days) * 100
 */
export function calculateSubjectStudentStats(
  studentId: string,
  subject: Subject,
  subjectAttendance: Record<string, Record<string, 'P' | 'A' | 'L' | 'E'>> | undefined,
  requiredPercentage: number
): SubjectStudentStats {
  const dates = subjectAttendance ? Object.keys(subjectAttendance) : [];
  let presentCount = 0;
  let absentCount = 0;
  let lateCount = 0;
  let excusedCount = 0;

  dates.forEach((date) => {
    const mark = subjectAttendance?.[date]?.[studentId];
    if (mark === 'P') presentCount += 1;
    else if (mark === 'A') absentCount += 1;
    else if (mark === 'L') {
      lateCount += 1;
      presentCount += 1; // standard counts late as present or partial
    } else if (mark === 'E') {
      excusedCount += 1;
      presentCount += 1; // excused counts as attended/exempt
    }
  });

  const recordedSessions = dates.length;
  // Working days is from subject config, but if recorded sessions > working days, effective working days adapts
  const effectiveWorkingDays = Math.max(subject.workingDays || 0, recordedSessions, 1);

  // Present Percentage = (Present Days / Working Days) * 100
  const presentPercentage = effectiveWorkingDays > 0
    ? Math.min(100, Math.round(((presentCount) / effectiveWorkingDays) * 1000) / 10)
    : 0;

  // Absent Percentage = (Absent Days / Working Days) * 100
  const absentPercentage = effectiveWorkingDays > 0
    ? Math.min(100, Math.round((absentCount / effectiveWorkingDays) * 1000) / 10)
    : 0;

  const isEligible = presentPercentage >= requiredPercentage;
  let status: 'ELIGIBLE' | 'SHORTAGE' | 'CRITICAL' = 'ELIGIBLE';
  if (presentPercentage < requiredPercentage - 15) {
    status = 'CRITICAL';
  } else if (presentPercentage < requiredPercentage) {
    status = 'SHORTAGE';
  }

  // Calculate classes needed to achieve threshold percentage T:
  // (P + x) / (W + x) >= T/100  =>  x >= (T*W - 100*P) / (100 - T)
  let classesNeededForThreshold = 0;
  if (presentPercentage < requiredPercentage && requiredPercentage < 100) {
    const targetRatio = requiredPercentage / 100;
    const numerator = targetRatio * effectiveWorkingDays - presentCount;
    const denominator = 1 - targetRatio;
    classesNeededForThreshold = Math.max(0, Math.ceil(numerator / denominator));
  }

  // Calculate safe skips remaining while maintaining threshold T:
  // P / (W + y) >= T/100 or current margin:
  // (P) / (W) >= T/100 => max absent allowed = floor( (P - T/100 * W) / (T/100) )
  let safeBunksRemaining = 0;
  if (presentPercentage >= requiredPercentage && requiredPercentage > 0) {
    const targetRatio = requiredPercentage / 100;
    safeBunksRemaining = Math.max(0, Math.floor((presentCount - targetRatio * effectiveWorkingDays) / targetRatio));
  }

  return {
    presentCount,
    absentCount,
    lateCount,
    excusedCount,
    recordedSessions,
    effectiveWorkingDays,
    presentPercentage,
    absentPercentage,
    isEligible,
    status,
    classesNeededForThreshold,
    safeBunksRemaining,
  };
}

/**
 * Calculate overall statistics for all students across all 5 subjects.
 */
export function calculateAllStudentsOverallStats(
  students: Student[],
  subjects: Subject[],
  attendanceData: AttendanceData,
  requiredPercentage: number
): OverallStudentStats[] {
  return students.map((student) => {
    let totalPresent = 0;
    let totalAbsent = 0;
    let totalLate = 0;
    let totalExcused = 0;
    let totalWorkingDays = 0;
    let totalRecordedSessions = 0;

    const subjectBreakdown: Record<string, SubjectStudentStats> = {};

    subjects.forEach((subject) => {
      const subjectAttendance = attendanceData[subject.id];
      const stats = calculateSubjectStudentStats(
        student.id,
        subject,
        subjectAttendance,
        requiredPercentage
      );
      subjectBreakdown[subject.id] = stats;

      totalPresent += stats.presentCount;
      totalAbsent += stats.absentCount;
      totalLate += stats.lateCount;
      totalExcused += stats.excusedCount;
      totalWorkingDays += stats.effectiveWorkingDays;
      totalRecordedSessions += stats.recordedSessions;
    });

    const effectiveTotalWorking = Math.max(totalWorkingDays, totalRecordedSessions, 1);
    
    // Overall Percentage = (Total Present Days across 5 subjects / Total Working Days across 5 subjects) * 100
    const overallPresentPercentage = effectiveTotalWorking > 0
      ? Math.min(100, Math.round((totalPresent / effectiveTotalWorking) * 1000) / 10)
      : 0;

    const overallAbsentPercentage = effectiveTotalWorking > 0
      ? Math.min(100, Math.round((totalAbsent / effectiveTotalWorking) * 1000) / 10)
      : 0;

    const isEligible = overallPresentPercentage >= requiredPercentage;
    let status: 'ELIGIBLE' | 'SHORTAGE' | 'CRITICAL' = 'ELIGIBLE';
    if (overallPresentPercentage < requiredPercentage - 15) {
      status = 'CRITICAL';
    } else if (overallPresentPercentage < requiredPercentage) {
      status = 'SHORTAGE';
    }

    let classesNeededOverall = 0;
    if (overallPresentPercentage < requiredPercentage && requiredPercentage < 100) {
      const targetRatio = requiredPercentage / 100;
      const num = targetRatio * effectiveTotalWorking - totalPresent;
      const den = 1 - targetRatio;
      classesNeededOverall = Math.max(0, Math.ceil(num / den));
    }

    let safeBunksOverall = 0;
    if (overallPresentPercentage >= requiredPercentage && requiredPercentage > 0) {
      const targetRatio = requiredPercentage / 100;
      safeBunksOverall = Math.max(0, Math.floor((totalPresent - targetRatio * effectiveTotalWorking) / targetRatio));
    }

    return {
      student,
      totalPresent,
      totalAbsent,
      totalLate,
      totalExcused,
      totalWorkingDays: effectiveTotalWorking,
      totalRecordedSessions,
      overallPresentPercentage,
      overallAbsentPercentage,
      isEligible,
      status,
      subjectBreakdown,
      classesNeededOverall,
      safeBunksOverall,
    };
  });
}

/**
 * Format a Date object or string into standard display like "21 Aug"
 */
export function formatDisplayDate(dateStr: string): string {
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    }
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
  } catch {
    return dateStr;
  }
}

/**
 * Get today's date formatted as YYYY-MM-DD
 */
export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
