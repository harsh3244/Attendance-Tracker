import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Award, 
  Search, 
  ArrowUpDown, 
  GraduationCap,
  BookOpen,
  CalendarCheck,
  Zap,
  Info,
  Filter
} from 'lucide-react';
import { OverallStudentStats, Subject } from '../types';
import { StudentHoverCard } from './StudentHoverCard';
import { StudentDetailModal } from './StudentDetailModal';

interface OverallAttendanceDashboardProps {
  subjects: Subject[];
  allStats: OverallStudentStats[];
  requiredPercentage: number;
  onSelectSubject: (subjectId: string) => void;
  onUpdateStudent?: (studentId: string, updated: { name: string; rollNo: string; department?: string }) => void;
  onDeleteStudent?: (studentId: string) => void;
  onQuickMarkStudentAllDates?: (subjectId: string, studentId: string, status: 'P' | 'A') => void;
}

export const OverallAttendanceDashboard: React.FC<OverallAttendanceDashboardProps> = ({
  subjects,
  allStats,
  requiredPercentage,
  onSelectSubject,
  onUpdateStudent,
  onDeleteStudent,
  onQuickMarkStudentAllDates,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ELIGIBLE' | 'SHORTAGE' | 'CRITICAL'>('ALL');
  const [sortField, setSortField] = useState<'roll' | 'percentage' | 'name'>('roll');
  const [sortAsc, setSortAsc] = useState(true);
  const [hoveredStudentId, setHoveredStudentId] = useState<string | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);
  const [selectedStudentForModal, setSelectedStudentForModal] = useState<OverallStudentStats | null>(null);

  // Overall calculations
  const totalStudents = allStats.length;
  const passedStudents = allStats.filter((s) => s.isEligible).length;
  const shortageStudents = allStats.filter((s) => s.status === 'SHORTAGE').length;
  const criticalStudents = allStats.filter((s) => s.status === 'CRITICAL').length;

  const totalPossibleSessions = allStats.reduce((acc, s) => acc + s.totalWorkingDays, 0);
  const totalPresentSessions = allStats.reduce((acc, s) => acc + s.totalPresent, 0);
  const classAveragePercentage = totalPossibleSessions > 0
    ? Math.round((totalPresentSessions / totalPossibleSessions) * 1000) / 10
    : 0;

  // Filter & Sort
  const filteredStats = allStats
    .filter((s) => {
      const matchesSearch = 
        s.student.name.toLowerCase().includes(search.toLowerCase()) ||
        s.student.rollNo.toLowerCase().includes(search.toLowerCase());
      
      if (!matchesSearch) return false;

      if (statusFilter === 'ALL') return true;
      if (statusFilter === 'ELIGIBLE') return s.isEligible;
      if (statusFilter === 'SHORTAGE') return s.status === 'SHORTAGE';
      if (statusFilter === 'CRITICAL') return s.status === 'CRITICAL';
      return true;
    })
    .sort((a, b) => {
      if (sortField === 'percentage') {
        return sortAsc
          ? a.overallPresentPercentage - b.overallPresentPercentage
          : b.overallPresentPercentage - a.overallPresentPercentage;
      }
      if (sortField === 'name') {
        return sortAsc
          ? a.student.name.localeCompare(b.student.name)
          : b.student.name.localeCompare(a.student.name);
      }
      // roll
      return sortAsc
        ? a.student.rollNo.localeCompare(b.student.rollNo)
        : b.student.rollNo.localeCompare(a.student.rollNo);
    });

  const handleSort = (field: 'roll' | 'percentage' | 'name') => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleHover = (e: React.MouseEvent, studentId: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoverPos({
      x: Math.min(window.innerWidth - 340, rect.right + 10),
      y: Math.max(10, rect.top - 20),
    });
    setHoveredStudentId(studentId);
  };

  const hoveredStudentStats = allStats.find((s) => s.student.id === hoveredStudentId);

  return (
    <div id="overall-attendance-section" className="space-y-6">
      {/* 1. Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Class Average Attendance */}
        <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E5E5E1] shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-medium text-[#73736C] uppercase tracking-wider">
              Class Average
            </span>
            <div className="p-2 rounded-lg bg-[#F4F4F0] text-[#121212] border border-[#E5E5E1]">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-serif font-bold text-[#121212]">
              {classAveragePercentage}%
            </span>
            <span className={`text-xs font-mono font-semibold ${
              classAveragePercentage >= requiredPercentage ? 'text-[#255C3E]' : 'text-[#8A5B18]'
            }`}>
              {classAveragePercentage >= requiredPercentage ? 'Passed Target' : 'Below Target'}
            </span>
          </div>
          <div className="w-full bg-[#E5E5E1] h-2 rounded-full mt-3 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                classAveragePercentage >= requiredPercentage ? 'bg-[#255C3E]' : 'bg-[#C0852B]'
              }`}
              style={{ width: `${Math.min(100, classAveragePercentage)}%` }}
            />
          </div>
        </div>

        {/* Eligible / Pass Count */}
        <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E5E5E1] shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-medium text-[#73736C] uppercase tracking-wider">
              Eligible (&ge;{requiredPercentage}%)
            </span>
            <div className="p-2 rounded-lg bg-[#E8F0EA] text-[#1E4D32] border border-[#C8DEC0]">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-serif font-bold text-[#1E4D32]">
              {passedStudents}
            </span>
            <span className="text-xs text-[#73736C]">
              / {totalStudents} students ({totalStudents > 0 ? Math.round((passedStudents / totalStudents) * 100) : 0}%)
            </span>
          </div>
          <p className="text-xs text-[#73736C] mt-2">
            Cleared for exams &amp; hall tickets
          </p>
        </div>

        {/* Shortage Count */}
        <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E5E5E1] shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-medium text-[#73736C] uppercase tracking-wider">
              Attendance Shortage
            </span>
            <div className="p-2 rounded-lg bg-[#FDF6EA] text-[#8A5B18] border border-[#EBD7B0]">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-serif font-bold text-[#8A5B18]">
              {shortageStudents}
            </span>
            <span className="text-xs text-[#73736C]">
              borderline ({requiredPercentage - 15}% - {requiredPercentage}%)
            </span>
          </div>
          <p className="text-xs text-[#73736C] mt-2">
            Requires attending upcoming lectures
          </p>
        </div>

        {/* Critical Shortage Count */}
        <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E5E5E1] shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-medium text-[#73736C] uppercase tracking-wider">
              Critical / Debarred
            </span>
            <div className="p-2 rounded-lg bg-[#FDF2F2] text-[#9E3636] border border-[#F0CDCD]">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-serif font-bold text-[#9E3636]">
              {criticalStudents}
            </span>
            <span className="text-xs text-[#73736C]">
              (&lt;{requiredPercentage - 15}%)
            </span>
          </div>
          <p className="text-xs text-[#73736C] mt-2">
            Severe attendance default
          </p>
        </div>
      </div>

      {/* 2. 5-Subject Comparative Health Cards */}
      <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E5E5E1] shadow-none">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#121212]" />
            <h3 className="font-serif font-bold text-[#121212] text-sm">
              5-Subject Performance Comparison
            </h3>
          </div>
          <span className="text-xs text-[#73736C]">
            Click any subject to open its attendance register
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {subjects.map((sub, idx) => {
            // calculate subject average
            let subTotalPresent = 0;
            let subTotalWorking = 0;
            let subShortageCount = 0;

            allStats.forEach((s) => {
              const stat = s.subjectBreakdown[sub.id];
              if (stat) {
                subTotalPresent += stat.presentCount;
                subTotalWorking += stat.effectiveWorkingDays;
                if (!stat.isEligible) subShortageCount += 1;
              }
            });

            const subAvg = subTotalWorking > 0
              ? Math.round((subTotalPresent / subTotalWorking) * 1000) / 10
              : 0;

            return (
              <button
                key={sub.id}
                onClick={() => onSelectSubject(sub.id)}
                className="text-left p-3.5 rounded-xl border border-[#E5E5E1] hover:border-[#121212] hover:bg-[#F9F9F6] transition-all cursor-pointer group shadow-none"
              >
                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-[#F4F4F0] text-[#4A4A46] border border-[#E5E5E1]">
                    {sub.code || `SUB-${idx + 1}`}
                  </span>
                  <span className={`text-xs font-mono font-bold ${
                    subAvg >= requiredPercentage ? 'text-[#1E4D32]' : 'text-[#9E3636]'
                  }`}>
                    {subAvg}%
                  </span>
                </div>

                <h4 className="font-serif font-bold text-[#121212] text-xs mt-2 group-hover:text-[#000000] transition-colors line-clamp-1">
                  {sub.name}
                </h4>
                
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#73736C]">
                  <span>{sub.workingDays} W.D.</span>
                  {subShortageCount > 0 ? (
                    <span className="text-[#8A5B18] font-medium bg-[#FDF6EA] border border-[#EBD7B0] px-1.5 py-0.5 rounded text-[10px]">
                      {subShortageCount} shortage
                    </span>
                  ) : (
                    <span className="text-[#1E4D32] font-medium bg-[#E8F0EA] border border-[#C8DEC0] px-1.5 py-0.5 rounded text-[10px]">
                      All Clear
                    </span>
                  )}
                </div>

                {/* Progress bar */}
                <div className="w-full bg-[#E5E5E1] h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      subAvg >= requiredPercentage ? 'bg-[#255C3E]' : 'bg-[#9E3636]'
                    }`}
                    style={{ width: `${Math.min(100, subAvg)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Consolidated Master Attendance Register (All 5 Subjects) */}
      <div className="bg-[#FFFFFF] rounded-xl border border-[#E5E5E1] shadow-none overflow-hidden">
        <div className="p-4 border-b border-[#E5E5E1] bg-[#F9F9F6] flex flex-col md:flex-row md:items-center justify-between gap-3.5">
          <div>
            <h3 className="font-serif font-bold text-[#121212] text-sm flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#121212]" />
              Master Attendance Register (All 5 Subjects)
            </h3>
            <p className="text-xs text-[#73736C] mt-0.5">
              Comprehensive student attendance evaluation against {requiredPercentage}% mandatory threshold &bull; Click any student row to view full analysis
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter Tabs */}
            <div className="flex items-center gap-1 bg-[#FFFFFF] border border-[#E5E5E1] rounded-lg p-0.5 text-xs overflow-x-auto">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-2 py-1 rounded-md font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  statusFilter === 'ALL' ? 'bg-[#1A1A18] text-[#FDFDFB]' : 'text-[#4A4A46] hover:bg-[#F4F4F0]'
                }`}
              >
                All ({allStats.length})
              </button>
              <button
                onClick={() => setStatusFilter('ELIGIBLE')}
                className={`px-2 py-1 rounded-md font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  statusFilter === 'ELIGIBLE' ? 'bg-[#255C3E] text-white' : 'text-[#255C3E] hover:bg-[#E8F0EA]'
                }`}
              >
                Pass ({passedStudents})
              </button>
              <button
                onClick={() => setStatusFilter('SHORTAGE')}
                className={`px-2 py-1 rounded-md font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  statusFilter === 'SHORTAGE' ? 'bg-[#C0852B] text-white' : 'text-[#8A5B18] hover:bg-[#FDF6EA]'
                }`}
              >
                Shortage ({shortageStudents})
              </button>
              <button
                onClick={() => setStatusFilter('CRITICAL')}
                className={`px-2 py-1 rounded-md font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  statusFilter === 'CRITICAL' ? 'bg-[#9E3636] text-white' : 'text-[#9E3636] hover:bg-[#FDF2F2]'
                }`}
              >
                Critical ({criticalStudents})
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#888880]" />
              <input
                type="text"
                placeholder="Search register..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-1 text-xs bg-[#FFFFFF] border border-[#D5D5CF] focus:border-[#121212] rounded-lg w-40 sm:w-48 focus:outline-none focus:ring-1 focus:ring-[#121212]"
              />
            </div>
          </div>
        </div>

        {/* Master Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#F4F4F0] text-[#121212] font-semibold border-b border-[#E5E5E1]">
              <tr>
                <th
                  onClick={() => handleSort('roll')}
                  className="py-3 px-3.5 cursor-pointer hover:bg-[#EAEAE4] transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Roll No</span>
                    <ArrowUpDown className="w-3 h-3 text-[#73736C]" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('name')}
                  className="py-3 px-3.5 cursor-pointer hover:bg-[#EAEAE4] transition-colors min-w-[160px]"
                >
                  <div className="flex items-center gap-1">
                    <span>Student Name</span>
                    <ArrowUpDown className="w-3 h-3 text-[#73736C]" />
                  </div>
                </th>

                {/* 5 Subject Columns */}
                {subjects.map((sub) => (
                  <th key={sub.id} className="py-3 px-2.5 text-center min-w-[90px]">
                    <div className="font-serif font-bold text-[#121212] line-clamp-1" title={sub.name}>
                      {sub.name}
                    </div>
                    <div className="text-[10px] text-[#73736C] font-mono font-normal">
                      ({sub.workingDays} W.D.)
                    </div>
                  </th>
                ))}

                {/* Total Present / Total Working */}
                <th className="py-3 px-3 text-center bg-[#F9F9F6] min-w-[100px]">
                  Total Days
                  <div className="text-[10px] text-[#73736C] font-mono font-normal">Present / Working</div>
                </th>

                {/* Overall Attendance % */}
                <th
                  onClick={() => handleSort('percentage')}
                  className="py-3 px-3 text-center bg-[#F4F4F0] text-[#121212] cursor-pointer hover:bg-[#EAEAE4] transition-colors min-w-[100px]"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Overall %</span>
                    <ArrowUpDown className="w-3 h-3 text-[#121212]" />
                  </div>
                </th>

                {/* Status & Shortage Advisory */}
                <th className="py-3 px-3.5 text-center min-w-[120px]">
                  Status
                </th>
                <th className="py-3 px-3.5 text-center min-w-[140px] bg-[#F9F9F6]">
                  Advisory / Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E5E5E1]">
              {filteredStats.map((stat) => {
                const isPass = stat.isEligible;
                return (
                  <tr
                    key={stat.student.id}
                    onClick={() => setSelectedStudentForModal(stat)}
                    className="hover:bg-[#F9F9F6] transition-colors group cursor-pointer"
                    title="Click to view full 5-subject attendance profile"
                  >
                    <td className="py-2.5 px-3.5 font-mono font-medium text-[#4A4A46]">
                      {stat.student.rollNo}
                    </td>

                    {/* Student Name with Hover popover */}
                    <td
                      onMouseEnter={(e) => handleHover(e, stat.student.id)}
                      onMouseLeave={() => setHoveredStudentId(null)}
                      className="py-2.5 px-3.5 font-medium text-[#121212] group-hover:text-[#000000] group-hover:underline transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>{stat.student.name}</span>
                        <Info className="w-3 h-3 text-[#A0A098] group-hover:text-[#121212]" />
                      </div>
                    </td>

                    {/* 5 Subject Scores */}
                    {subjects.map((sub) => {
                      const subStat = stat.subjectBreakdown[sub.id];
                      const pct = subStat ? subStat.presentPercentage : 0;
                      const subPass = pct >= requiredPercentage;
                      return (
                        <td key={sub.id} className="py-2.5 px-2.5 text-center font-mono">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                              subPass
                                ? 'text-[#1E4D32] bg-[#E8F0EA]'
                                : pct >= requiredPercentage - 15
                                ? 'text-[#8A5B18] bg-[#FDF6EA]'
                                : 'text-[#9E3636] bg-[#FDF2F2]'
                            }`}
                            title={`${sub.name}: ${subStat?.presentCount || 0} Present / ${subStat?.effectiveWorkingDays || 0} Working Days`}
                          >
                            {pct}%
                          </span>
                        </td>
                      );
                    })}

                    {/* Total Days */}
                    <td className="py-2.5 px-3 text-center font-mono text-[#4A4A46] bg-[#F9F9F6]/50">
                      <span className="font-bold text-[#255C3E]">{stat.totalPresent}</span>
                      <span className="text-[#888880]"> / </span>
                      <span className="text-[#121212]">{stat.totalWorkingDays}</span>
                    </td>

                    {/* Overall % */}
                    <td className="py-2.5 px-3 text-center font-mono font-bold bg-[#F4F4F0]/60">
                      <span
                        className={`px-2 py-0.5 rounded text-xs ${
                          isPass
                            ? 'text-[#1E4D32] bg-[#E8F0EA]'
                            : stat.overallPresentPercentage >= requiredPercentage - 15
                            ? 'text-[#8A5B18] bg-[#FDF6EA]'
                            : 'text-[#9E3636] bg-[#FDF2F2]'
                        }`}
                      >
                        {stat.overallPresentPercentage}%
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-2.5 px-3.5 text-center">
                      {stat.status === 'ELIGIBLE' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#E8F0EA] text-[#1E4D32] border border-[#C8DEC0]">
                          <CheckCircle2 className="w-3 h-3 text-[#1E4D32]" />
                          Eligible
                        </span>
                      ) : stat.status === 'SHORTAGE' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#FDF6EA] text-[#8A5B18] border border-[#EBD7B0]">
                          <AlertTriangle className="w-3 h-3 text-[#8A5B18]" />
                          Shortage
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#FDF2F2] text-[#9E3636] border border-[#F0CDCD]">
                          <XCircle className="w-3 h-3 text-[#9E3636]" />
                          Debarred
                        </span>
                      )}
                    </td>

                    {/* Advisory */}
                    <td className="py-2.5 px-3.5 text-center text-[11px] bg-[#F9F9F6]/50">
                      {!isPass ? (
                        <span className="font-medium text-[#8A5B18] bg-[#FDF6EA] border border-[#EBD7B0] px-2 py-0.5 rounded">
                          Attend +{stat.classesNeededOverall} classes
                        </span>
                      ) : (
                        <span className="text-[#1E4D32] bg-[#E8F0EA] border border-[#C8DEC0] px-2 py-0.5 rounded font-medium">
                          {stat.safeBunksOverall} safe skips
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Floating Hover Card */}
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
            requiredPercentage={requiredPercentage}
          />
        </div>
      )}

      {/* Student Detail Modal */}
      <StudentDetailModal
        isOpen={!!selectedStudentForModal}
        studentStats={selectedStudentForModal}
        subjects={subjects}
        requiredPercentage={requiredPercentage}
        onClose={() => setSelectedStudentForModal(null)}
        onUpdateStudent={onUpdateStudent}
        onDeleteStudent={onDeleteStudent}
        onQuickMarkStudentAllDates={onQuickMarkStudentAllDates}
        onNavigateToSubject={onSelectSubject}
      />
    </div>
  );
};

