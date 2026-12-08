import React from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  TrendingUp, 
  BookOpen, 
  Calendar,
  GraduationCap
} from 'lucide-react';
import { OverallStudentStats, Subject } from '../types';

interface StudentHoverCardProps {
  stats: OverallStudentStats;
  subjects: Subject[];
  currentSubjectId?: string;
  requiredPercentage: number;
}

export const StudentHoverCard: React.FC<StudentHoverCardProps> = ({
  stats,
  subjects,
  currentSubjectId,
  requiredPercentage,
}) => {
  const currentSubStats = currentSubjectId ? stats.subjectBreakdown[currentSubjectId] : null;
  const currentSubject = subjects.find((s) => s.id === currentSubjectId);

  const getStatusBadge = (status: 'ELIGIBLE' | 'SHORTAGE' | 'CRITICAL', pct: number) => {
    if (status === 'ELIGIBLE') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-[#E8F0EA] text-[#1E4D32] border border-[#C8DEC0]">
          <CheckCircle2 className="w-3 h-3 text-[#1E4D32]" />
          Eligible ({pct}%)
        </span>
      );
    }
    if (status === 'SHORTAGE') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-[#FDF6EA] text-[#8A5B18] border border-[#EBD7B0]">
          <AlertTriangle className="w-3 h-3 text-[#8A5B18]" />
          Shortage ({pct}%)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-[#FDF2F2] text-[#9E3636] border border-[#F0CDCD]">
        <XCircle className="w-3 h-3 text-[#9E3636]" />
        Critical ({pct}%)
      </span>
    );
  };

  return (
    <div className="w-80 bg-[#FFFFFF] rounded-xl shadow-2xl border border-[#E5E5E1] p-4 text-[#121212] pointer-events-auto z-50 animate-in fade-in zoom-in-95 duration-150 font-sans">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-[#E5E5E1] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-medium px-1.5 py-0.5 rounded bg-[#F4F4F0] text-[#4A4A46] border border-[#E5E5E1]">
              {stats.student.rollNo}
            </span>
            <h4 className="font-serif font-bold text-[#121212] text-sm leading-tight">
              {stats.student.name}
            </h4>
          </div>
          <p className="text-xs text-[#73736C] mt-0.5 flex items-center gap-1">
            <GraduationCap className="w-3 h-3 text-[#888880]" />
            {stats.student.department || 'Student Register'}
          </p>
        </div>
        {getStatusBadge(stats.status, stats.overallPresentPercentage)}
      </div>

      {/* Current Subject Focus (if selected) */}
      {currentSubStats && currentSubject && (
        <div className="mt-3 p-2.5 rounded-lg bg-[#F9F9F6] border border-[#E5E5E1]">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-serif font-semibold text-[#121212] flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-[#73736C]" />
              {currentSubject.name}
            </span>
            <span className="font-mono font-bold text-[#121212]">
              {currentSubStats.presentPercentage}%
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
            <div className="bg-[#FFFFFF] p-1 rounded border border-[#E5E5E1]">
              <div className="text-[10px] text-[#73736C]">Present</div>
              <div className="font-bold text-[#255C3E] font-mono">{currentSubStats.presentCount}d</div>
            </div>
            <div className="bg-[#FFFFFF] p-1 rounded border border-[#E5E5E1]">
              <div className="text-[10px] text-[#73736C]">Absent</div>
              <div className="font-bold text-[#9E3636] font-mono">{currentSubStats.absentCount}d</div>
            </div>
            <div className="bg-[#FFFFFF] p-1 rounded border border-[#E5E5E1]">
              <div className="text-[10px] text-[#73736C]">Working Days</div>
              <div className="font-bold text-[#121212] font-mono">{currentSubStats.effectiveWorkingDays}d</div>
            </div>
          </div>

          {/* Advice */}
          <div className="mt-2 text-[11px] text-[#4A4A46] pt-1.5 border-t border-[#E5E5E1]">
            {currentSubStats.presentPercentage < requiredPercentage ? (
              <p className="text-[#8A5B18] font-medium">
                &bull; Needs <strong className="text-[#8A5B18] font-bold">{currentSubStats.classesNeededForThreshold}</strong> more consecutive classes for {requiredPercentage}%.
              </p>
            ) : (
              <p className="text-[#1E4D32]">
                &bull; Can safely miss up to <strong className="text-[#1E4D32] font-bold">{currentSubStats.safeBunksRemaining}</strong> classes while staying &ge;{requiredPercentage}%.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 5-Subject Mini Matrix Breakdown */}
      <div className="mt-3">
        <div className="flex items-center justify-between text-xs font-serif font-semibold text-[#121212] mb-1.5">
          <span>5-Subject Breakdown</span>
          <span className="text-[11px] font-sans text-[#73736C] font-normal">Target: {requiredPercentage}%</span>
        </div>
        <div className="space-y-1.5">
          {subjects.map((sub) => {
            const subStat = stats.subjectBreakdown[sub.id];
            const pct = subStat ? subStat.presentPercentage : 0;
            const isPass = pct >= requiredPercentage;
            return (
              <div key={sub.id} className="flex items-center justify-between text-xs gap-2">
                <span className="truncate max-w-[130px] text-[#4A4A46] font-medium" title={sub.name}>
                  {sub.name}
                </span>
                <div className="flex items-center gap-2 flex-1 justify-end">
                  <div className="w-16 h-1.5 bg-[#E5E5E1] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isPass ? 'bg-[#255C3E]' : pct >= requiredPercentage - 15 ? 'bg-[#C0852B]' : 'bg-[#9E3636]'
                      }`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                  <span className={`font-mono text-[11px] font-bold w-11 text-right ${
                    isPass ? 'text-[#1E4D32]' : 'text-[#9E3636]'
                  }`}>
                    {pct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Overall Summary Footer */}
      <div className="mt-3 pt-2.5 border-t border-[#E5E5E1] flex items-center justify-between text-xs bg-[#F9F9F6] -mx-4 -mb-4 p-3 rounded-b-xl">
        <div className="flex items-center gap-1.5 text-[#4A4A46]">
          <TrendingUp className="w-3.5 h-3.5 text-[#73736C]" />
          <span className="font-serif font-medium text-[#121212]">Cumulative (5 Subjects):</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[#73736C] text-[11px] font-mono">
            {stats.totalPresent}/{stats.totalWorkingDays} days
          </span>
          <span className={`font-mono font-bold ${
            stats.overallPresentPercentage >= requiredPercentage ? 'text-[#1E4D32]' : 'text-[#9E3636]'
          }`}>
            {stats.overallPresentPercentage}%
          </span>
        </div>
      </div>
    </div>
  );
};
