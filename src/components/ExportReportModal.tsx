import React from 'react';
import { X, Download, Printer, FileSpreadsheet, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { OverallStudentStats, Subject } from '../types';

interface ExportReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  allStats: OverallStudentStats[];
  requiredPercentage: number;
}

export const ExportReportModal: React.FC<ExportReportModalProps> = ({
  isOpen,
  onClose,
  subjects,
  allStats,
  requiredPercentage,
}) => {
  if (!isOpen) return null;

  const handleExportCSV = () => {
    // Construct CSV Header
    const subjectHeaders = subjects.map((s) => `"${s.name} (Present)"`).join(',');
    const subjectPctHeaders = subjects.map((s) => `"${s.name} (%)"`).join(',');
    const header = `"Roll No","Student Name",${subjectHeaders},${subjectPctHeaders},"Total Present Days","Total Working Days","Overall Attendance (%)","Status","Eligibility"`;

    // Construct CSV Rows
    const rows = allStats.map((stat) => {
      const subPresents = subjects.map((s) => stat.subjectBreakdown[s.id]?.presentCount || 0).join(',');
      const subPcts = subjects.map((s) => `${stat.subjectBreakdown[s.id]?.presentPercentage || 0}%`).join(',');
      const eligibility = stat.isEligible ? 'ELIGIBLE' : 'DEBARRED_SHORTAGE';
      
      return `"${stat.student.rollNo}","${stat.student.name}",${subPresents},${subPcts},"${stat.totalPresent}","${stat.totalWorkingDays}","${stat.overallPresentPercentage}%","${stat.status}","${eligibility}"`;
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [header, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Student_Attendance_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121212]/40 backdrop-blur-xs animate-in fade-in duration-150 font-sans">
      <div className="bg-[#FFFFFF] rounded-2xl shadow-2xl border border-[#E5E5E1] w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#E5E5E1] bg-[#F9F9F6]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#F4F4F0] text-[#121212] border border-[#E5E5E1]">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-serif font-bold text-[#121212]">
                Attendance Report &amp; Export
              </h3>
              <p className="text-xs text-[#73736C] mt-0.5">
                Download CSV spreadsheet or print institutional attendance register
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-[#1E4D32] hover:bg-[#163B26] rounded-lg shadow-none flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 text-xs font-semibold text-[#121212] bg-[#FFFFFF] border border-[#D5D5CF] hover:bg-[#F4F4F0] rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#73736C] hover:text-[#121212] hover:bg-[#EAEAE4] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Print & Preview Content */}
        <div className="p-5 overflow-y-auto flex-1 text-xs space-y-4">
          <div className="border border-[#E5E5E1] rounded-xl p-4 bg-[#F9F9F6]/50">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-[#E5E5E1]">
              <div>
                <h2 className="font-serif font-bold text-sm text-[#121212] uppercase tracking-wide">
                  Institutional Attendance Evaluation Register
                </h2>
                <p className="text-[#73736C] text-[11px] mt-0.5">
                  Mandatory Minimum Attendance Requirement: <strong className="text-[#121212] font-bold">{requiredPercentage}%</strong>
                </p>
              </div>
              <span className="text-[11px] text-[#73736C] font-mono">
                Generated: {new Date().toLocaleDateString()}
              </span>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F4F4F0] border-b border-[#E5E5E1] text-[#121212] font-serif font-semibold">
                    <th className="py-2 px-2 font-mono">Roll No</th>
                    <th className="py-2 px-2">Student Name</th>
                    {subjects.map((s) => (
                      <th key={s.id} className="py-2 px-2 text-center">
                        {s.name}
                      </th>
                    ))}
                    <th className="py-2 px-2 text-center">Total Present</th>
                    <th className="py-2 px-2 text-center">Working Days</th>
                    <th className="py-2 px-2 text-center font-mono">Overall %</th>
                    <th className="py-2 px-2 text-center">Eligibility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E1]">
                  {allStats.map((stat) => (
                    <tr key={stat.student.id} className="hover:bg-[#FFFFFF] transition-colors">
                      <td className="py-1.5 px-2 font-mono font-medium text-[#4A4A46]">{stat.student.rollNo}</td>
                      <td className="py-1.5 px-2 font-medium text-[#121212]">{stat.student.name}</td>
                      {subjects.map((s) => {
                        const subStat = stat.subjectBreakdown[s.id];
                        const pct = subStat ? subStat.presentPercentage : 0;
                        return (
                          <td key={s.id} className="py-1.5 px-2 text-center font-mono">
                            <span className={pct >= requiredPercentage ? 'text-[#1E4D32] font-medium' : 'text-[#9E3636] font-bold'}>
                              {pct}%
                            </span>
                          </td>
                        );
                      })}
                      <td className="py-1.5 px-2 text-center font-mono font-bold text-[#255C3E]">{stat.totalPresent}</td>
                      <td className="py-1.5 px-2 text-center font-mono text-[#73736C]">{stat.totalWorkingDays}</td>
                      <td className="py-1.5 px-2 text-center font-mono font-bold">
                        <span className={stat.overallPresentPercentage >= requiredPercentage ? 'text-[#1E4D32]' : 'text-[#9E3636] font-bold'}>
                          {stat.overallPresentPercentage}%
                        </span>
                      </td>
                      <td className="py-1.5 px-2 text-center">
                        {stat.isEligible ? (
                          <span className="text-[#1E4D32] font-semibold text-[10px] bg-[#E8F0EA] border border-[#C8DEC0] px-2 py-0.5 rounded-md">
                            PASSED
                          </span>
                        ) : (
                          <span className="text-[#9E3636] font-semibold text-[10px] bg-[#FDF2F2] border border-[#F0CDCD] px-2 py-0.5 rounded-md">
                            SHORTAGE
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-[#F9F9F6] border-t border-[#E5E5E1] flex items-center justify-between">
          <span className="text-xs text-[#73736C]">
            Total Students: {allStats.length} | Eligible: {allStats.filter((s) => s.isEligible).length} | Shortage: {allStats.filter((s) => !s.isEligible).length}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-[#4A4A46] hover:bg-[#EAEAE4] rounded-lg cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
