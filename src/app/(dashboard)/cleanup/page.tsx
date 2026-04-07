"use client";

import { useState } from "react";
import { cleanupOldStudents } from "@/lib/actions";
import { toast } from "react-toastify";

export default function CleanupPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleCleanup = async () => {
    if (
      !confirm(
        "Are you sure you want to delete all old students and their related records? This action cannot be undone.",
      )
    ) {
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const result = await cleanupOldStudents();
      setResult(result);

      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Database Cleanup</h1>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Clean Up Old Students</h2>
        <p className="text-gray-600 mb-4">
          This will delete all old student records (those with username-based
          IDs like &quot;student10&quot;) and their related records (attendance,
          results, assignments, etc.). This is useful for fixing the student
          editing issue.
        </p>

        <button
          onClick={handleCleanup}
          disabled={isLoading}
          className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Cleaning up..." : "Clean Up Old Students"}
        </button>
      </div>

      {result && (
        <div
          className={`bg-white rounded-lg shadow-md p-6 ${
            result.success ? "border-green-500" : "border-red-500"
          } border-2`}
        >
          <h3
            className={`text-lg font-semibold mb-4 ${
              result.success ? "text-green-700" : "text-red-700"
            }`}
          >
            {result.success ? "✅ Cleanup Successful" : "❌ Cleanup Failed"}
          </h3>

          <p className="mb-4">{result.message}</p>

          {result.details && (
            <div className="bg-gray-50 rounded p-4">
              <h4 className="font-semibold mb-2">Details:</h4>
              <ul className="space-y-1">
                <li>
                  • Attendance records deleted: {result.details.attendance}
                </li>
                <li>• Result records deleted: {result.details.results}</li>
                <li>• Student records deleted: {result.details.students}</li>
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6">
        <h3 className="font-semibold text-yellow-800 mb-2">
          ⚠️ Important Notes:
        </h3>
        <ul className="text-yellow-700 space-y-1 text-sm">
          <li>• This action cannot be undone</li>
          <li>• All old student data will be permanently deleted</li>
          <li>
            • You&apos;ll need to recreate students using the &quot;Add
            Student&quot; form
          </li>
          <li>
            • New students will have proper IDs and editing will work correctly
          </li>
        </ul>
      </div>
    </div>
  );
}
