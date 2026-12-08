import React, { useState } from 'react';
import { X, BookOpen, Check, AlertCircle, Save } from 'lucide-react';
import { Subject } from '../types';

interface EditSubjectsModalProps {
  isOpen: boolean;
  subjects: Subject[];
  onClose: () => void;
  onSaveSubjects: (updatedSubjects: Subject[]) => void;
}

export const EditSubjectsModal: React.FC<EditSubjectsModalProps> = ({
  isOpen,
  subjects,
  onClose,
  onSaveSubjects,
}) => {
  const [formData, setFormData] = useState<Subject[]>(subjects);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleChange = (index: number, field: keyof Subject, value: string | number) => {
    const updated = [...formData];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };
    setFormData(updated);
    setError(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    // Validation
    for (let i = 0; i < formData.length; i++) {
      if (!formData[i].name.trim()) {
        setError(`Subject ${i + 1} name cannot be empty.`);
        return;
      }
      if (formData[i].workingDays <= 0 || formData[i].workingDays > 365) {
        setError(`Subject ${i + 1} (${formData[i].name}) working days must be between 1 and 365.`);
        return;
      }
    }
    onSaveSubjects(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121212]/40 backdrop-blur-xs animate-in fade-in duration-150 font-sans">
      <div className="bg-[#FFFFFF] rounded-2xl shadow-2xl border border-[#E5E5E1] w-full max-w-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#E5E5E1] bg-[#F9F9F6]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#F4F4F0] text-[#121212] border border-[#E5E5E1]">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-serif font-bold text-[#121212]">
                Configure 5 Subjects
              </h3>
              <p className="text-xs text-[#73736C] mt-0.5">
                Set subject names, course codes, and planned working days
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

        {/* Modal Form */}
        <form onSubmit={handleSave} className="p-4 sm:p-5 space-y-3.5 max-h-[70vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-[#FDF2F2] border border-[#F0CDCD] text-[#9E3636] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-3">
            {formData.map((subject, idx) => (
              <div
                key={subject.id}
                className="p-3 rounded-xl border border-[#E5E5E1] bg-[#F9F9F6]/60 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
              >
                <div className="sm:col-span-1 flex items-center justify-center">
                  <span className="w-6 h-6 rounded-md bg-[#F4F4F0] border border-[#E5E5E1] text-[#121212] text-xs font-bold flex items-center justify-center font-mono">
                    {idx + 1}
                  </span>
                </div>

                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-serif font-semibold text-[#121212] mb-1">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    required
                    value={subject.name}
                    onChange={(e) => handleChange(idx, 'name', e.target.value)}
                    placeholder="e.g. Mathematics"
                    className="w-full px-2.5 py-1.5 text-xs bg-[#FFFFFF] border border-[#D5D5CF] rounded-lg text-[#121212] font-medium focus:border-[#121212] focus:ring-1 focus:ring-[#121212] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-serif font-semibold text-[#121212] mb-1">
                    Course Code
                  </label>
                  <input
                    type="text"
                    value={subject.code || ''}
                    onChange={(e) => handleChange(idx, 'code', e.target.value)}
                    placeholder="e.g. MATH101"
                    className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#FFFFFF] border border-[#D5D5CF] rounded-lg text-[#121212] focus:border-[#121212] focus:ring-1 focus:ring-[#121212] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-serif font-semibold text-[#121212] mb-1">
                    Working Days
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    required
                    value={subject.workingDays}
                    onChange={(e) => handleChange(idx, 'workingDays', parseInt(e.target.value, 10) || 1)}
                    className="w-full px-2.5 py-1.5 text-xs font-mono font-bold bg-[#FFFFFF] border border-[#D5D5CF] rounded-lg text-[#121212] focus:border-[#121212] focus:ring-1 focus:ring-[#121212] focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E5E5E1] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#4A4A46] hover:bg-[#F4F4F0] rounded-xl cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#121212] hover:bg-[#2A2A26] rounded-xl shadow-none flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save 5 Subjects</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
