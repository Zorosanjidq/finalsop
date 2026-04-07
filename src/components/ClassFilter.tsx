"use client";

import { useRouter, useSearchParams } from "next/navigation";

interface ClassFilterProps {
  classes: { id: number; name: string }[];
  currentClassId?: string;
}

const ClassFilter = ({ classes, currentClassId }: ClassFilterProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleClassChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    
    if (value) {
      params.set('classId', value);
    } else {
      params.delete('classId');
    }
    
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    router.push(newUrl);
  };

  return (
    <select 
      className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-lamaPurple"
      onChange={handleClassChange}
      value={currentClassId || ""}
    >
      <option value="">All Classes</option>
      {classes.map((cls) => (
        <option key={cls.id} value={cls.id.toString()}>
          {cls.name}
        </option>
      ))}
    </select>
  );
};

export default ClassFilter;
