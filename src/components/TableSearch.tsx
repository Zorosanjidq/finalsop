"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

const TableSearch = () => {
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const value = (e.currentTarget[0] as HTMLInputElement).value;
    console.log("Search submitted with value:", value);

    const params = new URLSearchParams(window.location.search);
    
    // Remove page parameter when searching
    params.delete("page");
    
    if (value.trim()) {
      params.set("search", value.trim());
    } else {
      params.delete("search");
    }
    
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    console.log("Navigating to:", newUrl);
    router.push(newUrl);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full md:w-auto flex items-center gap-2 text-xs rounded-full ring-[1.5px] ring-gray-300 px-2"
    >
      <Image src="/search.png" alt="" width={14} height={14} />
      <input
        type="text"
        placeholder="Search..."
        className="w-[200px] p-2 bg-transparent outline-none"
      />
      <button
        type="submit"
        className="hidden"
        aria-label="Search"
      />
    </form>
  );
};

export default TableSearch;
