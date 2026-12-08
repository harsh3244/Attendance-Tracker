import React, { useState } from 'react';
import { 
  GraduationCap, 
  Settings, 
  RotateCcw, 
  FileDown, 
  UserPlus, 
  Sliders, 
  ShieldCheck, 
  Sparkles,
  BookOpenCheck
} from 'lucide-react';
import { AppSettings, OverallStudentStats, Subject } from '../types';

interface NavbarHeaderProps {
  settings: AppSettings;
  subjects: Subject[];
  allStats: OverallStudentStats[];
  onUpdateRequiredPercentage: (pct: number) => void;
  onOpenAddStudent: () => void;
  onOpenEditSubjects: () => void;
  onOpenResetModal: () => void;
  onOpenExportModal: () => void;
}

export const NavbarHeader: React.FC<NavbarHeaderProps> = ({
  settings,
  subjects,
  allStats,
  onUpdateRequiredPercentage,
  onOpenAddStudent,
  onOpenEditSubjects,
  onOpenResetModal,
  onOpenExportModal,
}) => {
  const [isEditingThreshold, setIsEditingThreshold] = useState(false);

  const eligibleCount = allStats.filter((s) => s.isEligible).length;
  const totalStudents = allStats.length;

  return (
    <header className="bg-[#FDFDFB] border-b border-[#E5E5E1] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Brand & Class Info */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#1A1A18] text-[#FDFDFB] flex items-center justify-center shrink-0">
              <BookOpenCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-serif text-lg sm:text-xl font-semibold text-[#121212] tracking-tight">
                  Student Attendance Tracker
                </h1>
                <span className="hidden sm:inline-block text-[10px] font-mono font-medium uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F4F4F0] text-[#4A4A46] border border-[#E5E5E1]">
                  5-Subject Register
                </span>
              </div>
              <p className="text-xs text-[#73736C] flex items-center gap-2 mt-0.5">
                <span>5 Subjects</span>
                <span className="text-[#A0A098]">&bull;</span>
                <span>{totalStudents} Enrolled Students</span>
                <span className="text-[#A0A098]">&bull;</span>
                <span className="text-[#255C3E] font-medium">{eligibleCount} Passed Target (&ge;{settings.requiredPercentage}%)</span>
              </p>
            </div>
          </div>

          {/* Controls: Threshold Picker, Roster, Export, Reset */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Mandatory Attendance Threshold Selector */}
            <div className="relative">
              <button
                id="threshold-selector-btn"
                onClick={() => setIsEditingThreshold(!isEditingThreshold)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4F4F0] hover:bg-[#EAEAE4] text-[#121212] border border-[#D5D5CF] text-xs font-medium cursor-pointer transition-colors"
                title="Change mandatory required attendance threshold"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#4A4A46]" />
                <span className="text-[#73736C]">Target:</span>
                <span className="font-mono font-bold text-[#121212]">{settings.requiredPercentage}%</span>
                <Sliders className="w-3 h-3 text-[#73736C]" />
              </button>

              {/* Dropdown to change required % */}
              {isEditingThreshold && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsEditingThreshold(false)}
                  />
                  <div className="absolute right-0 mt-2 w-64 bg-[#FFFFFF] rounded-xl shadow-2xl border border-[#E5E5E1] p-4 z-50 animate-in fade-in zoom-in-95 font-sans">
                    <div className="flex items-center justify-between pb-2.5 border-b border-[#E5E5E1] mb-3">
                      <span className="text-xs font-serif font-semibold text-[#121212]">
                        Required Attendance
                      </span>
                      <span className="text-xs font-mono font-bold text-[#121212] bg-[#F4F4F0] px-2 py-0.5 rounded border border-[#E5E5E1]">
                        {settings.requiredPercentage}%
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-[11px] text-[#73736C] mb-1">
                          <span>50%</span>
                          <span>{settings.requiredPercentage}% Target</span>
                          <span>95%</span>
                        </div>
                        <input
                          type="range"
                          min="50"
                          max="95"
                          step="1"
                          value={settings.requiredPercentage}
                          onChange={(e) => onUpdateRequiredPercentage(parseInt(e.target.value, 10))}
                          className="w-full accent-[#1A1A18] cursor-pointer"
                        />
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-mono font-medium text-[#888880] block mb-1.5">
                          Standard Presets
                        </span>
                        <div className="grid grid-cols-5 gap-1 text-[11px] text-center font-mono font-medium">
                          {[60, 65, 70, 75, 80, 85].map((pct) => (
                            <button
                              key={pct}
                              onClick={() => {
                                onUpdateRequiredPercentage(pct);
                                setIsEditingThreshold(false);
                              }}
                              className={`py-1 rounded-md cursor-pointer transition-colors ${
                                settings.requiredPercentage === pct
                                  ? 'bg-[#1A1A18] text-[#FDFDFB]'
                                  : 'bg-[#F4F4F0] text-[#4A4A46] hover:bg-[#EAEAE4]'
                              }`}
                            >
                              {pct}%
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Manage Roster */}
            <button
              id="header-roster-btn"
              onClick={onOpenAddStudent}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#F9F9F6] text-[#121212] border border-[#D5D5CF] hover:border-[#121212] text-xs font-medium cursor-pointer transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#73736C]" />
              <span className="hidden sm:inline">Roster</span>
            </button>

            {/* Export Report */}
            <button
              id="header-export-btn"
              onClick={onOpenExportModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#F9F9F6] text-[#121212] border border-[#D5D5CF] hover:border-[#121212] text-xs font-medium cursor-pointer transition-colors"
            >
              <FileDown className="w-3.5 h-3.5 text-[#73736C]" />
              <span>Export / Print</span>
            </button>

            {/* Reset Modal Trigger */}
            <button
              id="header-reset-btn"
              onClick={onOpenResetModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FDF2F2] hover:bg-[#FBE5E5] text-[#9E3636] border border-[#F0CDCD] text-xs font-medium cursor-pointer transition-colors"
              title="Reset attendance records"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#9E3636]" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
