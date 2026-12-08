import React, { useState } from 'react';
import { X, RotateCcw, AlertTriangle, Check, RefreshCw, Trash2, Sparkles } from 'lucide-react';

interface ResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetMarksOnly: () => void;
  onFullResetBlank: () => void;
  onReloadDemoData: () => void;
}

export const ResetModal: React.FC<ResetModalProps> = ({
  isOpen,
  onClose,
  onResetMarksOnly,
  onFullResetBlank,
  onReloadDemoData,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121212]/40 backdrop-blur-xs animate-in fade-in duration-150 font-sans">
      <div className="bg-[#FFFFFF] rounded-2xl shadow-2xl border border-[#E5E5E1] w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#E5E5E1] bg-[#F9F9F6]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FDF2F2] text-[#9E3636] border border-[#F0CDCD]">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-serif font-bold text-[#121212]">
                Reset Attendance Tracker
              </h3>
              <p className="text-xs text-[#73736C] mt-0.5">
                Choose how you want to reset your attendance records
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#73736C] hover:text-[#121212] hover:bg-[#EAEAE4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options */}
        <div className="p-5 space-y-3">
          {/* Option 1: Clear Attendance Marks Only */}
          <button
            onClick={() => {
              if (confirm('Clear all attendance dates and marks? Your student roster and 5 subject names will remain intact.')) {
                onResetMarksOnly();
                onClose();
              }
            }}
            className="w-full text-left p-3.5 rounded-xl border border-[#E5E5E1] hover:border-[#121212] hover:bg-[#F9F9F6] transition-all cursor-pointer group"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-[#FDF6EA] text-[#8A5B18] border border-[#EBD7B0] shrink-0 mt-0.5">
                <RefreshCw className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-[#121212] text-xs group-hover:text-[#000000]">
                  Clear Attendance Marks Only
                </h4>
                <p className="text-xs text-[#73736C] mt-0.5">
                  Removes all recorded dates and P/A marks, while keeping your current 5 subjects and student roster.
                </p>
              </div>
            </div>
          </button>

          {/* Option 2: Full Factory Reset (Blank Canvas) */}
          <button
            onClick={() => {
              if (confirm('Perform full reset? This will erase all subjects, students, and marks to configure from scratch.')) {
                onFullResetBlank();
                onClose();
              }
            }}
            className="w-full text-left p-3.5 rounded-xl border border-[#F0CDCD] bg-[#FDF2F2]/30 hover:border-[#9E3636] hover:bg-[#FDF2F2]/60 transition-all cursor-pointer group"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-[#FDF2F2] text-[#9E3636] border border-[#F0CDCD] shrink-0 mt-0.5">
                <Trash2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-[#9E3636] text-xs group-hover:text-[#7A1F1F]">
                  Full Reset (Blank Canvas)
                </h4>
                <p className="text-xs text-[#73736C] mt-0.5">
                  Resets everything completely so you can specify your own 5 subject names and student list from scratch.
                </p>
              </div>
            </div>
          </button>

          {/* Option 3: Reload Sample Demo Data */}
          <button
            onClick={() => {
              onReloadDemoData();
              onClose();
            }}
            className="w-full text-left p-3.5 rounded-xl border border-[#E5E5E1] hover:border-[#121212] hover:bg-[#F9F9F6] transition-all cursor-pointer group"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-[#F4F4F0] text-[#121212] border border-[#E5E5E1] shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-[#121212] text-xs group-hover:text-[#000000]">
                  Load Standard Demo Class
                </h4>
                <p className="text-xs text-[#73736C] mt-0.5">
                  Restores 5 sample subjects with 10 demo students and realistic attendance history.
                </p>
              </div>
            </div>
          </button>
        </div>

        <div className="p-4 bg-[#F9F9F6] border-t border-[#E5E5E1] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-[#4A4A46] hover:bg-[#EAEAE4] rounded-lg cursor-pointer transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
