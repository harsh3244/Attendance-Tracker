import React, { useState } from 'react';
import { X, UserPlus, Users, AlertCircle, Plus, Trash2, ListPlus } from 'lucide-react';
import { Student } from '../types';

interface AddStudentModalProps {
  isOpen: boolean;
  students: Student[];
  onClose: () => void;
  onAddSingleStudent: (student: Omit<Student, 'id'>) => void;
  onBulkAddStudents: (students: Omit<Student, 'id'>[]) => void;
  onDeleteStudent: (studentId: string) => void;
}

export const AddStudentModal: React.FC<AddStudentModalProps> = ({
  isOpen,
  students,
  onClose,
  onAddSingleStudent,
  onBulkAddStudents,
  onDeleteStudent,
}) => {
  const [tab, setTab] = useState<'single' | 'bulk' | 'list'>('single');
  
  // Single mode state
  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [error, setError] = useState<string | null>(null);

  // Bulk mode state
  const [bulkText, setBulkText] = useState('');

  if (!isOpen) return null;

  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Student name is required');
      return;
    }
    const finalRoll = rollNo.trim() || `STU-${String(students.length + 1).padStart(2, '0')}`;
    
    // Check duplicate roll
    if (students.some((s) => s.rollNo.toLowerCase() === finalRoll.toLowerCase())) {
      setError(`Roll number "${finalRoll}" is already assigned.`);
      return;
    }

    onAddSingleStudent({
      name: name.trim(),
      rollNo: finalRoll,
      department: department.trim() || undefined,
    });

    setName('');
    setRollNo('');
    setError(null);
    onClose();
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkText.trim()) {
      setError('Please enter at least one student name');
      return;
    }

    const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    const newStudents: Omit<Student, 'id'>[] = [];

    lines.forEach((line, index) => {
      // Check if line is "RollNo, Name" or just "Name"
      const parts = line.split(',').map((p) => p.trim());
      let sRoll = '';
      let sName = '';

      if (parts.length >= 2) {
        sRoll = parts[0];
        sName = parts.slice(1).join(', ');
      } else {
        sRoll = `STU-${String(students.length + index + 1).padStart(2, '0')}`;
        sName = line;
      }

      if (sName) {
        newStudents.push({
          name: sName,
          rollNo: sRoll,
          department: department || undefined,
        });
      }
    });

    if (newStudents.length === 0) {
      setError('No valid student entries found');
      return;
    }

    onBulkAddStudents(newStudents);
    setBulkText('');
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121212]/40 backdrop-blur-xs animate-in fade-in duration-150 font-sans">
      <div className="bg-[#FFFFFF] rounded-2xl shadow-2xl border border-[#E5E5E1] w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#E5E5E1] bg-[#F9F9F6]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#F4F4F0] text-[#121212] border border-[#E5E5E1]">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-serif font-bold text-[#121212]">
                Student Register Manager
              </h3>
              <p className="text-xs text-[#73736C] mt-0.5">
                Add, bulk import, or manage student enrollments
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

        {/* Tab switcher */}
        <div className="flex items-center border-b border-[#E5E5E1] px-5 pt-3 bg-[#FFFFFF] gap-4 text-xs font-semibold">
          <button
            onClick={() => { setTab('single'); setError(null); }}
            className={`pb-2.5 border-b-2 cursor-pointer transition-colors ${
              tab === 'single'
                ? 'border-[#121212] text-[#121212] font-bold'
                : 'border-transparent text-[#73736C] hover:text-[#121212]'
            }`}
          >
            + Single Student
          </button>
          <button
            onClick={() => { setTab('bulk'); setError(null); }}
            className={`pb-2.5 border-b-2 cursor-pointer transition-colors ${
              tab === 'bulk'
                ? 'border-[#121212] text-[#121212] font-bold'
                : 'border-transparent text-[#73736C] hover:text-[#121212]'
            }`}
          >
            + Bulk Import List
          </button>
          <button
            onClick={() => { setTab('list'); setError(null); }}
            className={`pb-2.5 border-b-2 cursor-pointer transition-colors ${
              tab === 'list'
                ? 'border-[#121212] text-[#121212] font-bold'
                : 'border-transparent text-[#73736C] hover:text-[#121212]'
            }`}
          >
            Current Students ({students.length})
          </button>
        </div>

        {/* Content */}
        <div className="p-5 max-h-[65vh] overflow-y-auto">
          {error && (
            <div className="p-3 mb-3 rounded-lg bg-[#FDF2F2] border border-[#F0CDCD] text-[#9E3636] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {tab === 'single' && (
            <form onSubmit={handleSingleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-serif font-semibold text-[#121212] mb-1">
                  Student Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rachel Adams"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#D5D5CF] rounded-lg text-[#121212] focus:border-[#121212] focus:ring-1 focus:ring-[#121212] focus:outline-none"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-serif font-semibold text-[#121212] mb-1">
                    Roll / Reg. No.
                  </label>
                  <input
                    type="text"
                    placeholder={`e.g. CS-${String(students.length + 1).padStart(2, '0')}`}
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#FFFFFF] border border-[#D5D5CF] rounded-lg text-[#121212] focus:border-[#121212] focus:ring-1 focus:ring-[#121212] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-serif font-semibold text-[#121212] mb-1">
                    Department / Class
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Computer Science"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#D5D5CF] rounded-lg text-[#121212] focus:border-[#121212] focus:ring-1 focus:ring-[#121212] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 text-xs font-medium text-[#4A4A46] hover:bg-[#F4F4F0] rounded-lg cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#121212] hover:bg-[#2A2A26] rounded-lg shadow-none flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add to Register</span>
                </button>
              </div>
            </form>
          )}

          {tab === 'bulk' && (
            <form onSubmit={handleBulkSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-serif font-semibold text-[#121212] mb-1">
                  Paste Student Names (one per line)
                </label>
                <p className="text-[11px] text-[#73736C] mb-2">
                  Format: <code className="bg-[#F4F4F0] px-1 py-0.5 rounded font-mono border border-[#E5E5E1]">RollNo, Student Name</code> or simply <code className="bg-[#F4F4F0] px-1 py-0.5 rounded font-mono border border-[#E5E5E1]">Student Name</code> (Roll numbers will auto-generate)
                </p>
                <textarea
                  rows={6}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={`CS-11, James Miller\nCS-12, Emily Watson\nCS-13, Robert Chen\nChloe Bennett`}
                  className="w-full p-2.5 text-xs font-mono bg-[#FFFFFF] border border-[#D5D5CF] rounded-lg focus:border-[#121212] focus:ring-1 focus:ring-[#121212] focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 text-xs font-medium text-[#4A4A46] hover:bg-[#F4F4F0] rounded-lg cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#121212] hover:bg-[#2A2A26] rounded-lg shadow-none flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ListPlus className="w-3.5 h-3.5" />
                  <span>Import Students</span>
                </button>
              </div>
            </form>
          )}

          {tab === 'list' && (
            <div className="space-y-2">
              <p className="text-xs text-[#73736C] mb-2">
                Total {students.length} students currently in register
              </p>
              <div className="divide-y divide-[#E5E5E1] max-h-60 overflow-y-auto">
                {students.map((s) => (
                  <div key={s.id} className="py-2 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-medium px-1.5 py-0.5 rounded bg-[#F4F4F0] text-[#4A4A46] border border-[#E5E5E1]">
                        {s.rollNo}
                      </span>
                      <span className="font-medium text-[#121212]">{s.name}</span>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm(`Remove ${s.name} from register? Their attendance records will be removed.`)) {
                          onDeleteStudent(s.id);
                        }
                      }}
                      className="p-1 rounded text-[#73736C] hover:text-[#9E3636] hover:bg-[#FDF2F2] cursor-pointer transition-colors"
                      title="Remove student"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
