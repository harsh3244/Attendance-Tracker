import React from 'react';
import { 
  BookOpen, 
  Layers, 
  BarChart2, 
  Edit3, 
  Settings2,
  Calendar
} from 'lucide-react';
import { OverallStudentStats, Subject } from '../types';

interface SubjectSelectorProps {
  subjects: Subject[];
  activeSubjectId: string;
  isOverallView: boolean;
  allStats: OverallStudentStats[];
  requiredPercentage: number;
  onSelectSubject: (subjectId: string) => void;
  onSelectOverall: () => void;
  onOpenEditSubjects: () => void;
}

export const SubjectSelector: React.FC<SubjectSelectorProps> = ({
  subjects,
  activeSubjectId,
  isOverallView,
  allStats,
  requiredPercentage,
  onSelectSubject,
  onSelectOverall,
  onOpenEditSubjects,
}) => {
  return (
    <div id="subject-selector-bar" className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5">
      {/* Subject Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
        {subjects.map((sub, index) => {
          const isActive = !isOverallView && sub.id === activeSubjectId;
          
          // Calculate subject average percentage
          let subPresent = 0;
          let subWorking = 0;
          allStats.forEach((s) => {
            const stat = s.subjectBreakdown[sub.id];
            if (stat) {
              subPresent += stat.presentCount;
              subWorking += stat.effectiveWorkingDays;
            }
          });
          const avgPct = subWorking > 0 ? Math.round((subPresent / subWorking) * 100) : 0;

          return (
            <button
              key={sub.id}
              id={`subject-tab-${sub.id}`}
              onClick={() => onSelectSubject(sub.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-medium text-xs whitespace-nowrap cursor-pointer transition-all duration-150 ${
                isActive
                  ? 'bg-[#1A1A18] text-[#FDFDFB] border border-[#1A1A18] shadow-xs'
                  : 'bg-[#FFFFFF] text-[#4A4A46] hover:bg-[#F9F9F6] border border-[#E5E5E1] hover:text-[#121212]'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${
                isActive
                  ? 'bg-[#EAEAE4]'
                  : avgPct >= requiredPercentage
                  ? 'bg-[#255C3E]'
                  : 'bg-[#C0852B]'
              }`} />
              
              <span className="font-semibold">{sub.name}</span>
              
              <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                isActive ? 'bg-[#2D2D2A] text-[#FDFDFB]' : 'bg-[#F4F4F0] text-[#73736C]'
              }`}>
                {avgPct}%
              </span>
            </button>
          );
        })}

        {/* Overall Master View Tab */}
        <button
          id="overall-view-tab"
          onClick={onSelectOverall}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-medium text-xs whitespace-nowrap cursor-pointer transition-all duration-150 ${
            isOverallView
              ? 'bg-[#1A1A18] text-[#FDFDFB] border border-[#1A1A18] shadow-xs'
              : 'bg-[#FFFFFF] text-[#4A4A46] hover:bg-[#F9F9F6] border border-[#E5E5E1] hover:text-[#121212]'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5" />
          <span className="font-semibold">Overall &amp; Analytics</span>
        </button>
      </div>

      {/* Edit Subjects Action Button */}
      <button
        id="edit-subjects-button"
        onClick={onOpenEditSubjects}
        className="self-end sm:self-auto flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#121212] hover:bg-[#F9F9F6] bg-[#FFFFFF] border border-[#D5D5CF] hover:border-[#121212] rounded-lg cursor-pointer transition-colors"
      >
        <Edit3 className="w-3.5 h-3.5 text-[#73736C]" />
        <span>Edit 5 Subjects</span>
      </button>
    </div>
  );
};
