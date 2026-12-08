import React, { useState } from 'react';
import { 
  CalendarDays, 
  HelpCircle, 
  AlertCircle, 
  Check, 
  Sparkles, 
  RotateCcw,
  Calculator,
  ArrowRight
} from 'lucide-react';
import { Subject } from '../types';

interface WorkingDaysBarProps {
  currentSubject: Subject;
  recordedDateCount: number;
  onUpdateWorkingDays: (subjectId: string, days: number) => void;
  requiredPercentage: number;
}

export const WorkingDaysBar: React.FC<WorkingDaysBarProps> = ({
  currentSubject,
  recordedDateCount,
  onUpdateWorkingDays,
  requiredPercentage,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(String(currentSubject.workingDays));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = () => {
    const val = parseInt(tempValue, 10);
    if (isNaN(val) || val <= 0) {
      setErrorMsg('Working days must be at least 1');
      return;
    }
    if (val > 365) {
      setErrorMsg('Working days cannot exceed 365');
      return;
    }
    setErrorMsg(null);
    onUpdateWorkingDays(currentSubject.id, val);
    setIsEditing(false);
  };

  const handleQuickSync = () => {
    onUpdateWorkingDays(currentSubject.id, Math.max(1, recordedDateCount));
    setTempValue(String(Math.max(1, recordedDateCount)));
    setIsEditing(false);
    setErrorMsg(null);
  };

  const isExceeded = recordedDateCount > currentSubject.workingDays;

  return (
    <div id="working-days-bar" className="bg-[#FFFFFF] rounded-xl border border-[#E5E5E1] p-4 mb-5 transition-all">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        {/* Left: Working Days Input & Controls */}
        <div className="flex flex-wrap items-center gap-3.5">
          <div className="flex items-center gap-3 text-[#121212]">
            <div className="p-2.5 rounded-lg bg-[#F4F4F0] text-[#121212] border border-[#E5E5E1]">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono font-medium text-[#73736C] uppercase tracking-wider">
                  Subject Working Days
                </span>
                <span className="text-xs text-[#888880]">({currentSubject.name})</span>
              </div>
              
              {isEditing ? (
                <div className="flex items-center gap-2 mt-1">
                  <input
                    id="working-days-input"
                    type="number"
                    min="1"
                    max="365"
                    value={tempValue}
                    onChange={(e) => {
                      setTempValue(e.target.value);
                      setErrorMsg(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSave();
                      if (e.key === 'Escape') setIsEditing(false);
                    }}
                    className="w-24 px-2.5 py-1 text-sm font-mono font-bold text-[#121212] bg-[#FFFFFF] border border-[#1A1A18] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1A1A18]"
                    autoFocus
                  />
                  <button
                    id="save-working-days-btn"
                    onClick={handleSave}
                    className="px-3 py-1 text-xs font-medium text-[#FDFDFB] bg-[#1A1A18] hover:bg-[#2D2D2A] rounded-md flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" /> Save
                  </button>
                  <button
                    id="cancel-working-days-btn"
                    onClick={() => {
                      setTempValue(String(currentSubject.workingDays));
                      setIsEditing(false);
                      setErrorMsg(null);
                    }}
                    className="px-2.5 py-1 text-xs font-medium text-[#4A4A46] hover:bg-[#F4F4F0] rounded-md cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 mt-0.5">
                  <span className="text-lg font-serif font-bold text-[#121212]">
                    {currentSubject.workingDays}{' '}
                    <span className="text-xs font-sans font-normal text-[#73736C]">days planned</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      id="decrement-working-days-btn"
                      onClick={() => onUpdateWorkingDays(currentSubject.id, Math.max(1, currentSubject.workingDays - 1))}
                      title="Decrease working days by 1"
                      className="w-6 h-6 flex items-center justify-center rounded bg-[#F4F4F0] hover:bg-[#EAEAE4] text-[#121212] font-mono text-xs font-bold border border-[#D5D5CF] cursor-pointer transition-colors"
                    >
                      -1
                    </button>
                    <button
                      id="increment-working-days-btn"
                      onClick={() => onUpdateWorkingDays(currentSubject.id, Math.min(365, currentSubject.workingDays + 1))}
                      title="Increase working days by 1"
                      className="w-6 h-6 flex items-center justify-center rounded bg-[#F4F4F0] hover:bg-[#EAEAE4] text-[#121212] font-mono text-xs font-bold border border-[#D5D5CF] cursor-pointer transition-colors"
                    >
                      +1
                    </button>
                    <button
                      id="edit-working-days-btn"
                      onClick={() => {
                        setTempValue(String(currentSubject.workingDays));
                        setIsEditing(true);
                      }}
                      className="text-xs text-[#121212] hover:text-[#000000] font-medium underline underline-offset-4 hover:bg-[#F4F4F0] px-1.5 py-0.5 rounded cursor-pointer transition-colors ml-1"
                    >
                      Change
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="h-8 w-px bg-[#E5E5E1] hidden sm:block" />

          {/* Recorded Sessions indicator */}
          <div className="flex items-center gap-2 bg-[#F9F9F6] px-3 py-1.5 rounded-lg border border-[#E5E5E1]">
            <span className="text-xs text-[#73736C] font-medium">Recorded Classes:</span>
            <span className="font-mono text-sm font-bold text-[#121212]">
              {recordedDateCount}
            </span>
            <span className="text-xs text-[#888880]">/ {currentSubject.workingDays}</span>
          </div>

          {/* Quick sync button if dates differ */}
          {recordedDateCount !== currentSubject.workingDays && recordedDateCount > 0 && (
            <button
              id="quick-sync-working-days-btn"
              onClick={handleQuickSync}
              title="Set working days equal to current recorded date count"
              className="text-xs font-medium text-[#4A4A46] hover:text-[#121212] bg-[#FFFFFF] border border-[#D5D5CF] hover:border-[#121212] px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3 h-3 text-[#73736C]" />
              Set to {recordedDateCount} dates
            </button>
          )}
        </div>

        {/* Right: Formula Display & Warning */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          {/* Validation Alert */}
          {isExceeded && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FDF6EA] text-[#8A5B18] border border-[#EBD7B0] rounded-lg text-xs font-medium">
              <AlertCircle className="w-4 h-4 text-[#8A5B18] shrink-0" />
              <span>
                {recordedDateCount} recorded dates exceed planned {currentSubject.workingDays} working days!
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="text-xs text-[#9E3636] font-semibold bg-[#FDF2F2] px-2.5 py-1 rounded border border-[#F0CDCD]">
              {errorMsg}
            </div>
          )}

          {/* Percentage Formula Visual Box */}
          <div className="hidden xl:flex items-center gap-2 bg-[#F9F9F6] border border-[#E5E5E1] px-3.5 py-1.5 rounded-lg text-xs text-[#4A4A46]">
            <Calculator className="w-3.5 h-3.5 text-[#73736C]" />
            <span className="font-serif italic font-medium text-[#121212]">Formula:</span>
            <div className="flex items-center gap-1.5 font-mono text-[11px]">
              <span className="font-semibold text-[#255C3E]">Present Days</span>
              <span className="text-[#888880]">/</span>
              <span className="font-semibold text-[#121212]">{currentSubject.workingDays} Working Days</span>
              <span className="text-[#888880]">&times; 100</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
