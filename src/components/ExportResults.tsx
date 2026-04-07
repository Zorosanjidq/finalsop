"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import Image from "next/image";

interface ExportResultsProps {
  classes?: { id: number; name: string }[];
  subjects?: { id: number; name: string }[];
  userRole: string;
}

const ExportResults = ({
  classes = [],
  subjects = [],
  userRole,
}: ExportResultsProps) => {
  const [isExporting, setIsExporting] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportData, setExportData] = useState({
    subjectId: "all",
    classId: "all",
    assessmentType: "all", // "all", "exam", "assignment"
  });

  const handleExport = async () => {
    setIsExporting(true);

    try {
      // Build query parameters
      const params = new URLSearchParams({
        subjectId: exportData.subjectId,
        classId: exportData.classId,
        assessmentType: exportData.assessmentType,
      });

      // Call the export API
      const response = await fetch(`/api/export/results?${params.toString()}`);

      if (!response.ok) {
        throw new Error("Failed to export results");
      }

      // Get the blob (Excel file)
      const blob = await response.blob();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;

      // Generate filename with filters
      const subjectName =
        exportData.subjectId === "all"
          ? "All-Subjects"
          : subjects.find((s) => s.id.toString() === exportData.subjectId)
              ?.name || "Unknown-Subject";
      const className =
        exportData.classId === "all"
          ? "All-Classes"
          : classes.find((c) => c.id.toString() === exportData.classId)?.name ||
            "Unknown-Class";
      const assessmentType =
        exportData.assessmentType === "all"
          ? "All-Results"
          : exportData.assessmentType === "exam"
            ? "Exams"
            : "Assignments";
      a.download = `Results-${assessmentType}-${subjectName}-${className}.xlsx`;

      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success("Results exported successfully!");
      setShowExportModal(false);

      // Reset form
      setExportData({
        subjectId: "all",
        classId: "all",
        assessmentType: "all",
      });
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export results. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <button
        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
        onClick={() => setShowExportModal(true)}
      >
        <Image src="/upload.png" alt="Export" width={16} height={16} />
        Export Results
      </button>

      {showExportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                Export Results
              </h2>
              <button
                onClick={() => setShowExportModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <Image src="/close.png" alt="Close" width={20} height={20} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Subject Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject
                </label>
                <select
                  value={exportData.subjectId}
                  onChange={(e) =>
                    setExportData({ ...exportData, subjectId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="all">All Subjects</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Class Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class
                </label>
                <select
                  value={exportData.classId}
                  onChange={(e) =>
                    setExportData({ ...exportData, classId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="all">All Classes</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Assessment Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assessment Type
                </label>
                <select
                  value={exportData.assessmentType}
                  onChange={(e) =>
                    setExportData({
                      ...exportData,
                      assessmentType: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="all">All Results</option>
                  <option value="exam">Exams Only</option>
                  <option value="assignment">Assignments Only</option>
                </select>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowExportModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleExport}
                  disabled={isExporting}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  {isExporting ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Exporting...
                    </span>
                  ) : (
                    "Export"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ExportResults;
