import { UserButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import Image from "next/image";
import Link from "next/link";
import prisma from "@/lib/prisma";
import ActionButtons from "./ActionButtons";

const Navbar = async () => {
  let user = null;
  let announcementCount = 0;
  
  try {
    // Get current user with proper error handling
    user = await currentUser();
    
    // Get actual announcement count
    if (user) {
      announcementCount = await prisma.announcement.count();
    }
  } catch (error) {
    console.log("Error in Navbar:", error);
    // Set defaults if user fetch fails
    user = null;
    announcementCount = 0;
  }
  
  return (
    <div className="relative">
      {/* Outer border box */}
      <div className="absolute inset-0 border-t border-b border-slate-50 bg-slate-100 shadow-md shadow-zinc-700"></div>
      
      {/* Inner content with background */}
      <div className="relative bg-gradient-to-r from-slate-50 to-gray-100 rounded-lg">
        <div className="p-2 pt-4 mb-[-15
        px]">
          <ActionButtons />
        </div>
        
        {/* SEARCH BAR AND USER */}
        <div className="flex items-center justify-between p-1">
          <div className="hidden md:flex items-center gap-2 text-xs rounded-full bg-white shadow-md border border-slate-200 px-3 py-2 hover:shadow-lg transition-shadow">
            <Image src="/search.png" alt="" width={14} height={14} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search students, teachers, classes..."
              className="w-[250px] p-2 bg-transparent outline-none text-slate-700 placeholder-slate-400"
            />
          </div>
          {/* ICONS AND USER */}
          <div className="flex items-center gap-6">
           
            <Link href="/list/announcements" className="bg-white rounded-full w-8 h-8 flex items-center justify-center cursor-pointer relative shadow-md border border-slate-200 hover:shadow-lg hover:bg-slate-50 transition-all">
              <Image src="/announcement.png" alt="Announcements" width={18} height={18} />
              {announcementCount > 0 && (
                <div className="absolute -top-2 -right-2 w-5 h-5 flex items-center justify-center bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full text-xs font-bold shadow-md">
                  {announcementCount > 99 ? "99+" : announcementCount}
                </div>
              )}
            </Link>
            <div className="flex flex-col">
              <span className="text-xs leading-3 font-medium text-slate-800">
                {user?.firstName || user?.username || "User"} {user?.lastName || ""}
              </span>
              <span className="text-[10px] text-slate-500 text-right capitalize">
                {user?.publicMetadata?.role as string}
              </span>
            </div>
            <UserButton 
              appearance={{
                elements: {
                  avatarBox: "w-9 h-9 ring-2 ring-slate-200",
                },
              }}
              afterSignOutUrl="/sign-in"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
