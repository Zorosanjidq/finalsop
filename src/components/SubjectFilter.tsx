"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";

interface Subject {
  id: number;
  name: string;
}

interface SubjectFilterProps {
  subjects: Subject[];
  currentSubjectId?: string;
}

const SubjectFilter = ({ subjects, currentSubjectId }: SubjectFilterProps) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const handleSubjectSelect = (subjectId: string) => {
    const params = new URLSearchParams(window.location.search);
    
    // Remove page parameter when filtering
    params.delete("page");
    
    if (subjectId && subjectId !== "all") {
      params.set("subjectId", subjectId);
    } else {
      params.delete("subjectId");
    }
    
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    console.log("Subject filter applied:", subjectId);
    router.push(newUrl);
    setIsOpen(false);
  };

  const clearFilter = () => {
    handleSubjectSelect("all");
  };

  const selectedSubject = subjects.find(s => s.id.toString() === currentSubjectId);

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 bg-white rounded-full ring-[1.5px] ring-gray-300 px-3 py-2 text-xs hover:bg-gray-50"
        >
          <Image src="/subject.png" alt="" width={14} height={14} />
          <span className="w-[120px] text-left">
            {selectedSubject?.name || "All Subjects"}
          </span>
          <Image 
            src="/more.png" 
            alt="" 
            width={14} 
            height={14} 
            className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
        
        {isOpen && (
          <div className="absolute top-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-10 min-w-[160px]">
            <div className="py-1 max-h-60 overflow-y-auto">
              <button
                onClick={() => handleSubjectSelect("all")}
                className="w-full px-3 py-2 text-left text-xs hover:bg-gray-100 text-gray-700"
              >
                All Subjects
              </button>
              {subjects.map((subject) => (
                <button
                  key={subject.id}
                  onClick={() => handleSubjectSelect(subject.id.toString())}
                  className="w-full px-3 py-2 text-left text-xs hover:bg-gray-100 text-gray-700"
                >
                  {subject.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {currentSubjectId && currentSubjectId !== "all" && (
        <button
          onClick={clearFilter}
          className="text-xs text-red-600 hover:text-red-900 font-medium"
        >
          Clear
        </button>
      )}
    </div>
  );
};

export default SubjectFilter;
