import React, { useState } from 'react';
import { 
  Plus, 
  Calendar, 
  Trash2, 
  CheckCheck, 
  XSquare, 
  Search, 
  Filter, 
  Info,
  Check,
  AlertCircle,
  Sparkles,
  CalendarPlus,
  ArrowRight
} from 'lucide-react';
import { 
  AttendanceData, 
  AttendanceStatus, 
  OverallStudentStats, 
  Student, 
  Subject 
} from '../types';
import { formatDisplayDate, getTodayDateString } from '../utils/calculations';
import { StudentHoverCard } from './StudentHoverCard';
import { StudentDetailModal } from './StudentDetailModal';

interface AttendanceMatrixTableProps {
  currentSubject: Subject;
  subjects: Subject[];
  students: Student[];
  attendanceData: AttendanceData;
  allStats: OverallStudentStats[];
  requiredPercentage: number;
  onUpdateStatus: (subjectId: string, date: string, studentId: string, status: AttendanceStatus) => void;
  onAddDate: (subjectId: string, date: string) => void;
  onDeleteDate: (subjectId: string, date: string) => void;
  onBatchMarkDate: (subjectId: string, date: string, status: AttendanceStatus) => void;
  onOpenAddStudent: () => void;
  onUpdateStudent?: (studentId: string, updated: { name: string; rollNo: string; department?: string }) => void;
  onDeleteStudent?: (studentId: string) => void;
  onQuickMarkStudentAllDates?: (subjectId: string, studentId: string, status: 'P' | 'A') => void;
}

export const AttendanceMatrixTable: React.FC<AttendanceMatrixTableProps> = ({
  currentSubject,
  subjects,
  students,
  attendanceData,
  allStats,
  requiredPercentage,
  onUpdateStatus,
  onAddDate,
  onDeleteDate,
  onBatchMarkDate,
  onOpenAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onQuickMarkStudentAllDates,
}) => {
  const [newDateInput, setNewDateInput] = useState<string>(getTodayDateString());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ELIGIBLE' | 'SHORTAGE' | 'CRITICAL'>('ALL');
  const [hoveredStudentId, setHoveredStudentId] = useState<string | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);
  const [selectedStudentForModal, setSelectedStudentForModal] = useState<OverallStudentStats | null>(null);
  const [dateToDelete, setDateToDelete] = useState<string | null>(null);
  const [dateFeedback, setDateFeedback] = useState<string | null>(null);

  const subjectAttendance = attendanceData[currentSubject.id] || {};
  // Sorted dates ascending
  const dates = Object.keys(subjectAttendance).sort();

  // Filter students based on search and status
  const filteredStudents = students.filter((stu) => {
    const matchesSearch = 
      stu.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stu.rollNo.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    const stats = allStats.find((s) => s.student.id === stu.id);
    const subStat = stats?.subjectBreakdown[currentSubject.id];

    if (statusFilter === 'ALL') return true;
    if (statusFilter === 'ELIGIBLE') return subStat?.status === 'ELIGIBLE';
    if (statusFilter === 'SHORTAGE') return subStat?.status === 'SHORTAGE';
    if (statusFilter === 'CRITICAL') return subStat?.status === 'CRITICAL';
    return true;
  });

  const handleAddNewDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDateInput) return;
    if (dates.includes(newDateInput)) {
      setDateFeedback(`Date ${formatDisplayDate(newDateInput)} already exists.`);
      setTimeout(() => setDateFeedback(null), 3000);
      return;
    }
    onAddDate(currentSubject.id, newDateInput);
    setDateFeedback(null);
  };

  const handleAddToday = () => {
    const today = getTodayDateString();
    if (dates.includes(today)) {
      setDateFeedback(`Today's date (${formatDisplayDate(today)}) already exists.`);
      setTimeout(() => setDateFeedback(null), 3000);
      return;
    }
    onAddDate(currentSubject.id, today);
    setNewDateInput(today);
    setDateFeedback(null);
  };

  const handleAddNextDate = () => {
    let nextDateStr = getTodayDateString();
    if (dates.length > 0) {
      const lastDate = dates[dates.length - 1];
      try {
        const parts = lastDate.split('-');
        if (parts.length === 3) {
          const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
          d.setDate(d.getDate() + 1);
          const y = d.getFullYear();
          const m = String(d.getMonth() + 1).padStart(2, '0');
          const day = String(d.getDate()).padStart(2, '0');
          nextDateStr = `${y}-${m}-${day}`;
        }
      } catch {
        nextDateStr = getTodayDateString();
      }
    }
    if (dates.includes(nextDateStr)) {
      setDateFeedback(`Date ${formatDisplayDate(nextDateStr)} already exists.`);
      setTimeout(() => setDateFeedback(null), 3000);
      return;
    }
    onAddDate(currentSubject.id, nextDateStr);
    setNewDateInput(nextDateStr);
    setDateFeedback(null);
  };

  const toggleCell = (date: string, studentId: string) => {
    const currentStatus = subjectAttendance[date]?.[studentId] || 'P';
    const nextStatus: AttendanceStatus = currentStatus === 'P' ? 'A' : 'P';
    onUpdateStatus(currentSubject.id, date, studentId, nextStatus);
  };

  const handleStudentHover = (e: React.MouseEvent, studentId: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoverPos({
      x: Math.min(window.innerWidth - 340, rect.right + 12),
      y: Math.max(10, rect.top - 20),
    });
    setHoveredStudentId(studentId);
  };

  const handleOpenStudentDetail = (studentId: string) => {
    const stat = allStats.find((s) => s.student.id === studentId);
    if (stat) {
      setSelectedStudentForModal(stat);
    }
  };

  const hoveredStudentStats = allStats.find((s) => s.student.id === hoveredStudentId);

  return (
    <div id="attendance-matrix-container" className="bg-[#FFFFFF] rounded-xl border border-[#E5E5E1] shadow-none overflow-hidden mb-6">
      
      {/* Top Toolbar: Search, Filters, Add Date, Quick Counts */}
      <div className="p-3.5 sm:p-4 border-b border-[#E5E5E1] bg-[#F9F9F6] flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
        
        {/* Left: Search & Status Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#888880]" />
            <input
              id="student-search-input"
              type="text"
              placeholder="Search student or roll no..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#D5D5CF] focus:border-[#121212] rounded-lg w-48 sm:w-56 focus:outline-none focus:ring-1 focus:ring-[#121212]"
            />
          </div>

          <div className="flex items-center gap-1 bg-[#FFFFFF] border border-[#E5E5E1] rounded-lg p-0.5 text-xs overflow-x-auto">
            <button
              id="filter-all-btn"
              onClick={() => setStatusFilter('ALL')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors whitespace-nowrap ${
                statusFilter === 'ALL' ? 'bg-[#1A1A18] text-[#FDFDFB]' : 'text-[#4A4A46] hover:bg-[#F4F4F0]'
              }`}
            >
              All ({students.length})
            </button>
            <button
              id="filter-eligible-btn"
              onClick={() => setStatusFilter('ELIGIBLE')}
              className={`px-2 py-1 rounded-md font-medium cursor-pointer transition-colors whitespace-nowrap ${
                statusFilter === 'ELIGIBLE' ? 'bg-[#255C3E] text-white' : 'text-[#255C3E] hover:bg-[#E8F0EA]'
              }`}
            >
              &ge;{requiredPercentage}% Pass
            </button>
            <button
              id="filter-shortage-btn"
              onClick={() => setStatusFilter('SHORTAGE')}
              className={`px-2 py-1 rounded-md font-medium cursor-pointer transition-colors whitespace-nowrap ${
                statusFilter === 'SHORTAGE' ? 'bg-[#C0852B] text-white' : 'text-[#8A5B18] hover:bg-[#FDF6EA]'
              }`}
            >
              Shortage
            </button>
            <button
              id="filter-critical-btn"
              onClick={() => setStatusFilter('CRITICAL')}
              className={`px-2 py-1 rounded-md font-medium cursor-pointer transition-colors whitespace-nowrap ${
                statusFilter === 'CRITICAL' ? 'bg-[#9E3636] text-white' : 'text-[#9E3636] hover:bg-[#FDF2F2]'
              }`}
            >
              Critical
            </button>
          </div>
        </div>

        {/* Right: Date Picker, Quick Date Adders & Add Student */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Date Adders */}
          <button
            type="button"
            onClick={handleAddToday}
            className="px-2.5 py-1.5 text-xs font-medium text-[#121212] bg-[#FFFFFF] hover:bg-[#F4F4F0] border border-[#D5D5CF] rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
            title="Quick add today's date column"
          >
            <CalendarPlus className="w-3.5 h-3.5 text-[#73736C]" />
            <span>+ Today</span>
          </button>

          <button
            type="button"
            onClick={handleAddNextDate}
            className="px-2.5 py-1.5 text-xs font-medium text-[#121212] bg-[#FFFFFF] hover:bg-[#F4F4F0] border border-[#D5D5CF] rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
            title="Quick add next sequential date column"
          >
            <Plus className="w-3.5 h-3.5 text-[#73736C]" />
            <span>+ Next Day</span>
          </button>

          <form onSubmit={handleAddNewDate} className="flex items-center gap-1.5">
            <input
              id="new-date-picker"
              type="date"
              value={newDateInput}
              onChange={(e) => setNewDateInput(e.target.value)}
              className="px-2 py-1.5 text-xs bg-[#FFFFFF] border border-[#D5D5CF] rounded-lg text-[#121212] focus:outline-none focus:ring-1 focus:ring-[#121212]"
            />
            <button
              id="add-date-btn"
              type="submit"
              className="px-3 py-1.5 text-xs font-medium text-[#FDFDFB] bg-[#1A1A18] hover:bg-[#2D2D2A] rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Date</span>
            </button>
          </form>

          <button
            id="add-student-btn-matrix"
            onClick={onOpenAddStudent}
            className="px-3 py-1.5 text-xs font-medium text-[#121212] hover:bg-[#F9F9F6] bg-[#FFFFFF] border border-[#D5D5CF] hover:border-[#121212] rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[#73736C]" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Date Feedback Notice if duplicate or action */}
      {dateFeedback && (
        <div className="px-4 py-2 bg-[#FDF6EA] border-b border-[#EBD7B0] text-[#8A5B18] text-xs flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{dateFeedback}</span>
        </div>
      )}

      {/* Delete Date Confirmation Banner (No native window.confirm) */}
      {dateToDelete && (
        <div className="px-4 py-2.5 bg-[#FDF2F2] border-b border-[#F0CDCD] text-xs flex flex-wrap items-center justify-between gap-2 animate-in fade-in">
          <span className="text-[#9E3636] font-medium">
            Remove date column <strong>{formatDisplayDate(dateToDelete)}</strong> from {currentSubject.name}?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDateToDelete(null)}
              className="px-2.5 py-1 bg-white border border-[#D5D5CF] rounded text-[#4A4A46] hover:bg-[#F4F4F0] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onDeleteDate(currentSubject.id, dateToDelete);
                setDateToDelete(null);
              }}
              className="px-3 py-1 bg-[#9E3636] text-white font-medium rounded hover:bg-[#852C2C] cursor-pointer"
            >
              Delete Date Column
            </button>
          </div>
        </div>
      )}

      {/* Main Matrix Table Container */}
      <div className="relative overflow-x-auto max-h-[580px] scrollbar-thin">
        <table id="attendance-matrix-table" className="w-full text-left border-collapse text-xs">
          
          {/* Table Header */}
          <thead className="bg-[#F4F4F0] text-[#121212] font-semibold sticky top-0 z-20 shadow-2xs backdrop-blur-xs">
            <tr>
              {/* Sticky Column: Student Name */}
              <th className="py-3 px-3.5 sticky left-0 z-30 bg-[#F4F4F0] border-r border-b border-[#E5E5E1] min-w-[200px] sm:min-w-[240px]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-serif font-semibold text-[#121212]">Name \ Dates</span>
                    <span className="text-[10px] text-[#888880] font-normal hidden sm:inline">
                      (Click to view details)
                    </span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EAEAE4] text-[#4A4A46] font-mono">
                    {filteredStudents.length}
                  </span>
                </div>
              </th>

              {/* Dynamic Date Columns */}
              {dates.map((date) => {
                // Calculate date-wise present count
                const dateRecords = subjectAttendance[date] || {};
                const presentInDate = Object.values(dateRecords).filter((s) => s === 'P' || s === 'L' || s === 'E').length;
                const totalInDate = Object.keys(dateRecords).length || students.length;
                const datePct = totalInDate > 0 ? Math.round((presentInDate / totalInDate) * 100) : 0;

                return (
                  <th
                    key={date}
                    className="py-2.5 px-2 text-center border-r border-b border-[#E5E5E1] min-w-[84px] max-w-[96px] group relative hover:bg-[#EAEAE4] transition-colors"
                  >
                    <div className="flex flex-col items-center">
                      <span className="font-bold text-[#121212] text-[11px] font-mono tracking-tight">
                        {formatDisplayDate(date)}
                      </span>
                      
                      {/* Date Batch Controls */}
                      <div className="flex items-center gap-1 mt-1 opacity-70 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => onBatchMarkDate(currentSubject.id, date, 'P')}
                          title="Mark all present on this date"
                          className="p-1 rounded text-[#255C3E] hover:bg-[#E8F0EA] cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onBatchMarkDate(currentSubject.id, date, 'A')}
                          title="Mark all absent on this date"
                          className="p-1 rounded text-[#9E3636] hover:bg-[#FDF2F2] cursor-pointer"
                        >
                          <XSquare className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDateToDelete(date)}
                          title="Delete this date column"
                          className="p-1 rounded text-[#888880] hover:text-[#9E3636] hover:bg-[#F4F4F0] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-[9px] text-[#73736C] font-mono mt-0.5">
                        {presentInDate}/{students.length} ({datePct}%)
                      </span>
                    </div>
                  </th>
                );
              })}

              {/* Summary Columns */}
              <th className="py-3 px-3 text-center border-r border-b border-[#E5E5E1] min-w-[70px] bg-[#F2F7F4] text-[#1E4D32]">
                Present
              </th>
              <th className="py-3 px-3 text-center border-r border-b border-[#E5E5E1] min-w-[70px] bg-[#FDF3F3] text-[#8C2828]">
                Absent
              </th>
              <th className="py-3 px-3 text-center border-r border-b border-[#E5E5E1] min-w-[90px] bg-[#F4F4F0] text-[#121212]">
                Subject %
              </th>
              <th className="py-3 px-3 text-center border-r border-b border-[#E5E5E1] min-w-[100px] bg-[#F4F4F0] text-[#121212]">
                Status
              </th>
              <th className="py-3 px-3 text-center border-b border-[#E5E5E1] min-w-[120px] bg-[#F9F9F6] text-[#4A4A46]">
                Target Guidance
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-[#E5E5E1]">
            {filteredStudents.length === 0 ? (
              <tr>
                <td
                  colSpan={dates.length + 6}
                  className="py-12 text-center text-[#888880] bg-[#FFFFFF]"
                >
                  <p className="text-sm font-serif italic text-[#4A4A46]">No students matched your criteria</p>
                  <p className="text-xs text-[#888880] mt-1">Try clearing search or filter pills</p>
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => {
                const stats = allStats.find((s) => s.student.id === student.id);
                const subStat = stats?.subjectBreakdown[currentSubject.id];
                const presentPct = subStat ? subStat.presentPercentage : 0;
                const isPass = presentPct >= requiredPercentage;

                return (
                  <tr
                    key={student.id}
                    className="hover:bg-[#F9F9F6] transition-colors group"
                  >
                    {/* Sticky Student Name Column */}
                    <td
                      onMouseEnter={(e) => handleStudentHover(e, student.id)}
                      onMouseLeave={() => setHoveredStudentId(null)}
                      onClick={() => handleOpenStudentDetail(student.id)}
                      className="py-2.5 px-3.5 sticky left-0 z-10 bg-[#FFFFFF] group-hover:bg-[#F9F9F6] border-r border-[#E5E5E1] cursor-pointer select-none transition-colors"
                      title="Click to view 5-subject detailed analysis and edit student"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-medium px-1.5 py-0.5 rounded bg-[#F4F4F0] text-[#4A4A46] border border-[#E5E5E1]">
                            {student.rollNo}
                          </span>
                          <span className="font-medium text-[#121212] group-hover:text-[#000000] group-hover:underline transition-colors">
                            {student.name}
                          </span>
                        </div>
                        <Info className="w-3.5 h-3.5 text-[#A0A098] group-hover:text-[#121212] shrink-0" />
                      </div>
                    </td>

                    {/* Date Attendance Cells */}
                    {dates.map((date) => {
                      const status = subjectAttendance[date]?.[student.id] || 'P';
                      const isPresent = status === 'P' || status === 'L' || status === 'E';

                      return (
                        <td
                          key={date}
                          onClick={() => toggleCell(date, student.id)}
                          className="py-2 px-2 text-center border-r border-[#E5E5E1] cursor-pointer select-none hover:bg-[#F4F4F0] transition-colors"
                          title={`Click to toggle ${student.name} on ${formatDisplayDate(date)} (Currently: ${isPresent ? 'Present' : 'Absent'})`}
                        >
                          <button
                            type="button"
                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-md font-mono font-bold text-xs sm:text-sm flex items-center justify-center mx-auto transition-transform active:scale-90 cursor-pointer ${
                              isPresent
                                ? 'bg-[#255C3E] hover:bg-[#1E4A32] text-white shadow-2xs'
                                : 'bg-[#9E3636] hover:bg-[#852C2C] text-white shadow-2xs'
                            }`}
                          >
                            {status}
                          </button>
                        </td>
                      );
                    })}

                    {/* Present Count */}
                    <td className="py-2 px-3 text-center border-r border-[#E5E5E1] font-mono font-bold text-[#255C3E] bg-[#F2F7F4]/30">
                      {subStat?.presentCount || 0}
                    </td>

                    {/* Absent Count */}
                    <td className="py-2 px-3 text-center border-r border-[#E5E5E1] font-mono font-bold text-[#9E3636] bg-[#FDF3F3]/30">
                      {subStat?.absentCount || 0}
                    </td>

                    {/* Present % */}
                    <td className="py-2 px-3 text-center border-r border-[#E5E5E1] font-mono font-bold">
                      <span
                        className={`px-2 py-0.5 rounded text-xs ${
                          isPass
                            ? 'text-[#1E4D32] bg-[#E8F0EA]'
                            : presentPct >= requiredPercentage - 15
                            ? 'text-[#8A5B18] bg-[#FDF6EA]'
                            : 'text-[#9E3636] bg-[#FDF2F2]'
                        }`}
                      >
                        {presentPct}%
                      </span>
                    </td>

                    {/* Pass / Shortage Status Badge */}
                    <td className="py-2 px-3 text-center border-r border-[#E5E5E1]">
                      {subStat?.status === 'ELIGIBLE' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#E8F0EA] text-[#1E4D32] border border-[#C8DEC0]">
                          Pass
                        </span>
                      ) : subStat?.status === 'SHORTAGE' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#FDF6EA] text-[#8A5B18] border border-[#EBD7B0]">
                          Shortage
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#FDF2F2] text-[#9E3636] border border-[#F0CDCD]">
                          Critical
                        </span>
                      )}
                    </td>

                    {/* Guidance / Need classes or safe leaves */}
                    <td className="py-2 px-3 text-center text-[11px] text-[#4A4A46]">
                      {subStat && subStat.presentPercentage < requiredPercentage ? (
                        <span className="font-medium text-[#8A5B18] bg-[#FDF6EA] px-2 py-0.5 rounded border border-[#EBD7B0]">
                          +{subStat.classesNeededForThreshold} needed
                        </span>
                      ) : subStat ? (
                        <span className="text-[#1E4D32] bg-[#E8F0EA] px-2 py-0.5 rounded border border-[#C8DEC0] font-medium">
                          {subStat.safeBunksRemaining} safe skips
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Floating Hover Card for Student (Desktop) */}
      {hoveredStudentStats && hoverPos && !selectedStudentForModal && (
        <div
          className="fixed hidden md:block z-50 pointer-events-none"
          style={{
            top: `${hoverPos.y}px`,
            left: `${hoverPos.x}px`,
          }}
        >
          <StudentHoverCard
            stats={hoveredStudentStats}
            subjects={subjects}
            currentSubjectId={currentSubject.id}
            requiredPercentage={requiredPercentage}
          />
        </div>
      )}

      {/* Student Detail Modal (Works on mobile tap and desktop click) */}
      <StudentDetailModal
        isOpen={!!selectedStudentForModal}
        studentStats={selectedStudentForModal}
        subjects={subjects}
        currentSubjectId={currentSubject.id}
        requiredPercentage={requiredPercentage}
        onClose={() => setSelectedStudentForModal(null)}
        onUpdateStudent={onUpdateStudent}
        onDeleteStudent={onDeleteStudent}
        onQuickMarkStudentAllDates={onQuickMarkStudentAllDates}
      />

      {/* Footer Info & Legend */}
      <div className="p-3.5 bg-[#F9F9F6] border-t border-[#E5E5E1] flex flex-wrap items-center justify-between text-xs text-[#73736C] gap-3">
        <div className="flex items-center gap-3">
          <span className="font-serif italic font-medium text-[#121212]">Quick Legend:</span>
          <span className="flex items-center gap-1.5">
            <span className="w-5 h-5 rounded bg-[#255C3E] text-white font-bold text-[10px] flex items-center justify-center font-mono">P</span>
            <span className="text-[#4A4A46]">Present</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-5 h-5 rounded bg-[#9E3636] text-white font-bold text-[10px] flex items-center justify-center font-mono">A</span>
            <span className="text-[#4A4A46]">Absent</span>
          </span>
          <span className="text-[#D5D5CF]">|</span>
          <span className="text-[#888880] italic">Tap any cell to toggle P/A &bull; Click student name to inspect</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[#73736C]">Threshold:</span>
          <span className="font-mono font-bold text-[#121212] bg-[#F4F4F0] px-2 py-0.5 rounded border border-[#E5E5E1]">
            &ge; {requiredPercentage}% Attendance Required
          </span>
        </div>
      </div>
    </div>
  );
};

