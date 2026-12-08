import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  GraduationCap, 
  BookOpen, 
  TrendingUp, 
  Edit2, 
  Trash2, 
  Save, 
  CheckCheck, 
  UserX,
  Calculator
} from 'lucide-react';
import { OverallStudentStats, Subject } from '../types';

interface StudentDetailModalProps {
  isOpen: boolean;
  studentStats: OverallStudentStats | null;
  subjects: Subject[];
  currentSubjectId?: string;
  requiredPercentage: number;
  onClose: () => void;
  onUpdateStudent?: (studentId: string, updated: { name: string; rollNo: string; department?: string }) => void;
  onDeleteStudent?: (studentId: string) => void;
  onQuickMarkStudentAllDates?: (subjectId: string, studentId: string, status: 'P' | 'A') => void;
  onNavigateToSubject?: (subjectId: string) => void;
}

export const StudentDetailModal: React.FC<StudentDetailModalProps> = ({
  isOpen,
  studentStats,
  subjects,
  currentSubjectId,
  requiredPercentage,
  onClose,
  onUpdateStudent,
  onDeleteStudent,
  onQuickMarkStudentAllDates,
  onNavigateToSubject,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editRollNo, setEditRollNo] = useState('');
  const [editDept, setEditDept] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Sync edit form on open or change
  React.useEffect(() => {
    if (studentStats) {
      setEditName(studentStats.student.name);
      setEditRollNo(studentStats.student.rollNo);
      setEditDept(studentStats.student.department || '');
      setIsEditing(false);
      setShowDeleteConfirm(false);
    }
  }, [studentStats]);

  if (!isOpen || !studentStats) return null;

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editRollNo.trim()) return;
    if (onUpdateStudent) {
      onUpdateStudent(studentStats.student.id, {
        name: editName.trim(),
        rollNo: editRollNo.trim(),
        department: editDept.trim() || undefined,
      });
    }
    setIsEditing(false);
  };

  const activeSubject = currentSubjectId ? subjects.find((s) => s.id === currentSubjectId) : null;
  const activeSubStats = currentSubjectId ? studentStats.subjectBreakdown[currentSubjectId] : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4 bg-[#121212]/50 backdrop-blur-xs animate-in fade-in duration-150 font-sans">
      <div className="bg-[#FFFFFF] rounded-2xl shadow-2xl border border-[#E5E5E1] w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E5E5E1] bg-[#F9F9F6] flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F4F4F0] border border-[#E5E5E1] text-[#121212] flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5 text-[#121212]" />
            </div>
            <div>
              {!isEditing ? (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-[#EAEAE4] text-[#121212] border border-[#D5D5CF]">
                      {studentStats.student.rollNo}
                    </span>
                    <h3 className="font-serif font-bold text-[#121212] text-base sm:text-lg leading-tight">
                      {studentStats.student.name}
                    </h3>
                  </div>
                  <p className="text-xs text-[#73736C] mt-0.5">
                    {studentStats.student.department || 'Enrolled Student'}
                  </p>
                </div>
              ) : (
                <span className="font-serif font-bold text-[#121212] text-sm">
                  Edit Student Information
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {!isEditing && onUpdateStudent && (
              <button
                onClick={() => setIsEditing(true)}
                className="p-1.5 rounded-lg text-[#73736C] hover:text-[#121212] hover:bg-[#EAEAE4] cursor-pointer transition-colors"
                title="Edit student profile"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#73736C] hover:text-[#121212] hover:bg-[#EAEAE4] cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4 text-xs">
          
          {/* Edit Form (if active) */}
          {isEditing && (
            <form onSubmit={handleSaveEdit} className="p-3.5 bg-[#F4F4F0] rounded-xl border border-[#E5E5E1] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#121212] mb-1">
                    Roll No *
                  </label>
                  <input
                    type="text"
                    required
                    value={editRollNo}
                    onChange={(e) => setEditRollNo(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-[#FFFFFF] border border-[#D5D5CF] rounded-lg font-mono text-xs text-[#121212] focus:outline-none focus:ring-1 focus:ring-[#121212]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#121212] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-[#FFFFFF] border border-[#D5D5CF] rounded-lg text-xs text-[#121212] focus:outline-none focus:ring-1 focus:ring-[#121212]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#121212] mb-1">
                  Department / Class
                </label>
                <input
                  type="text"
                  value={editDept}
                  onChange={(e) => setEditDept(e.target.value)}
                  placeholder="e.g. Computer Science"
                  className="w-full px-2.5 py-1.5 bg-[#FFFFFF] border border-[#D5D5CF] rounded-lg text-xs text-[#121212] focus:outline-none focus:ring-1 focus:ring-[#121212]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#4A4A46] hover:bg-[#EAEAE4] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#121212] hover:bg-[#2D2D2A] flex items-center gap-1 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Changes
                </button>
              </div>
            </form>
          )}

          {/* Cumulative Score Summary Card */}
          <div className="p-4 rounded-xl border border-[#E5E5E1] bg-[#F9F9F6] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono font-medium text-[#73736C] uppercase tracking-wider">
                Overall Attendance (5 Subjects)
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-serif font-bold text-[#121212]">
                  {studentStats.overallPresentPercentage}%
                </span>
                <span className="text-xs text-[#73736C] font-mono">
                  ({studentStats.totalPresent} Present / {studentStats.totalWorkingDays} Working Days)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {studentStats.status === 'ELIGIBLE' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#E8F0EA] text-[#1E4D32] border border-[#C8DEC0]">
                  <CheckCircle2 className="w-4 h-4 text-[#1E4D32]" />
                  Eligible (&ge;{requiredPercentage}%)
                </span>
              ) : studentStats.status === 'SHORTAGE' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#FDF6EA] text-[#8A5B18] border border-[#EBD7B0]">
                  <AlertTriangle className="w-4 h-4 text-[#8A5B18]" />
                  Attendance Shortage
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#FDF2F2] text-[#9E3636] border border-[#F0CDCD]">
                  <XCircle className="w-4 h-4 text-[#9E3636]" />
                  Critical Shortage
                </span>
              )}
            </div>
          </div>

          {/* Active Subject Quick Actions (if in matrix view) */}
          {activeSubject && activeSubStats && onQuickMarkStudentAllDates && (
            <div className="p-3 bg-[#FFFFFF] rounded-xl border border-[#E5E5E1] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#121212]" />
                <span className="font-medium text-[#121212]">
                  {activeSubject.name}:
                </span>
                <span className="font-mono font-bold text-[#121212]">
                  {activeSubStats.presentPercentage}%
                </span>
                <span className="text-[11px] text-[#73736C]">
                  ({activeSubStats.presentCount}/{activeSubStats.effectiveWorkingDays} days)
                </span>
              </div>

              <div className="flex items-center gap-1.5 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => onQuickMarkStudentAllDates(activeSubject.id, studentStats.student.id, 'P')}
                  className="px-2.5 py-1 text-xs font-medium text-[#1E4D32] bg-[#E8F0EA] hover:bg-[#D7E8DA] border border-[#C8DEC0] rounded-md flex items-center gap-1 cursor-pointer transition-colors"
                  title="Mark all existing dates as Present for this student in this subject"
                >
                  <CheckCheck className="w-3 h-3" /> Mark All Present
                </button>
                <button
                  type="button"
                  onClick={() => onQuickMarkStudentAllDates(activeSubject.id, studentStats.student.id, 'A')}
                  className="px-2.5 py-1 text-xs font-medium text-[#9E3636] bg-[#FDF2F2] hover:bg-[#FBE5E5] border border-[#F0CDCD] rounded-md flex items-center gap-1 cursor-pointer transition-colors"
                  title="Mark all existing dates as Absent for this student in this subject"
                >
                  <UserX className="w-3 h-3" /> Mark All Absent
                </button>
              </div>
            </div>
          )}

          {/* 5-Subject Breakdown Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-serif font-bold text-[#121212] text-xs">
                5-Subject Breakdown Matrix
              </h4>
              <span className="text-[11px] text-[#73736C]">
                Threshold: &ge;{requiredPercentage}%
              </span>
            </div>

            <div className="border border-[#E5E5E1] rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#F4F4F0] text-[#121212] font-semibold border-b border-[#E5E5E1]">
                  <tr>
                    <th className="py-2.5 px-3">Subject</th>
                    <th className="py-2.5 px-2 text-center font-mono">Present</th>
                    <th className="py-2.5 px-2 text-center font-mono">Absent</th>
                    <th className="py-2.5 px-2 text-center font-mono">Working Days</th>
                    <th className="py-2.5 px-2 text-center font-mono">Score %</th>
                    <th className="py-2.5 px-3 text-center">Status / Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E1]">
                  {subjects.map((sub) => {
                    const subStat = studentStats.subjectBreakdown[sub.id];
                    const pct = subStat ? subStat.presentPercentage : 0;
                    const isPass = pct >= requiredPercentage;

                    return (
                      <tr key={sub.id} className="hover:bg-[#F9F9F6] transition-colors">
                        <td className="py-2 px-3">
                          <button
                            type="button"
                            onClick={() => {
                              if (onNavigateToSubject) {
                                onNavigateToSubject(sub.id);
                                onClose();
                              }
                            }}
                            className="font-medium text-[#121212] hover:underline text-left cursor-pointer"
                          >
                            {sub.name}
                          </button>
                          <span className="text-[10px] text-[#73736C] font-mono block">
                            {sub.code || 'CODE'}
                          </span>
                        </td>
                        <td className="py-2 px-2 text-center font-mono font-bold text-[#255C3E]">
                          {subStat?.presentCount || 0}
                        </td>
                        <td className="py-2 px-2 text-center font-mono font-bold text-[#9E3636]">
                          {subStat?.absentCount || 0}
                        </td>
                        <td className="py-2 px-2 text-center font-mono text-[#4A4A46]">
                          {subStat?.effectiveWorkingDays || sub.workingDays}
                        </td>
                        <td className="py-2 px-2 text-center font-mono font-bold">
                          <span className={`px-1.5 py-0.5 rounded ${
                            isPass ? 'text-[#1E4D32] bg-[#E8F0EA]' : 'text-[#9E3636] bg-[#FDF2F2]'
                          }`}>
                            {pct}%
                          </span>
                        </td>
                        <td className="py-2 px-3 text-center text-[11px]">
                          {subStat && !isPass ? (
                            <span className="text-[#8A5B18] font-medium bg-[#FDF6EA] border border-[#EBD7B0] px-1.5 py-0.5 rounded">
                              +{subStat.classesNeededForThreshold} needed
                            </span>
                          ) : subStat ? (
                            <span className="text-[#1E4D32] font-medium bg-[#E8F0EA] border border-[#C8DEC0] px-1.5 py-0.5 rounded">
                              {subStat.safeBunksRemaining} safe skips
                            </span>
                          ) : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Formula info note */}
          <div className="p-3 bg-[#F9F9F6] rounded-xl border border-[#E5E5E1] text-[11px] text-[#4A4A46] flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#73736C] shrink-0" />
            <span>
              <strong>Evaluation Formula:</strong> Attendance Percentage = (Present Days &divide; Working Days) &times; 100
            </span>
          </div>

          {/* Delete student confirmation block (No window.confirm!) */}
          {onDeleteStudent && (
            <div className="pt-2 border-t border-[#E5E5E1]">
              {!showDeleteConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-xs text-[#9E3636] hover:text-[#7A1F1F] flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove this student from register
                </button>
              ) : (
                <div className="p-3 bg-[#FDF2F2] rounded-xl border border-[#F0CDCD] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <span className="text-xs text-[#9E3636] font-medium">
                    Are you sure? All attendance records for {studentStats.student.name} will be removed.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-2.5 py-1 text-xs text-[#4A4A46] bg-white border border-[#D5D5CF] rounded-md cursor-pointer hover:bg-[#F4F4F0]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteStudent(studentStats.student.id);
                        onClose();
                      }}
                      className="px-3 py-1 text-xs font-semibold text-white bg-[#9E3636] hover:bg-[#802424] rounded-md cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-3.5 sm:p-4 bg-[#F9F9F6] border-t border-[#E5E5E1] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#121212] hover:bg-[#2D2D2A] rounded-xl cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
