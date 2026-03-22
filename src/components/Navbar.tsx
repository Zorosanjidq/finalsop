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
    <div className="p-4">
      <ActionButtons />
      
      {/* SEARCH BAR AND USER */}
      <div className="flex items-center justify-between">
        <div className="hidden md:flex items-center gap-2 text-xs rounded-full ring-[1.5px] ring-gray-300 px-2">
          <Image src="/search.png" alt="" width={14} height={14} />
          <input
            type="text"
            placeholder="Search..."
            className="w-[200px] p-2 bg-transparent outline-none"
          />
        </div>
        {/* ICONS AND USER */}
        <div className="flex items-center gap-6">
         
          <Link href="/list/announcements" className="bg-white rounded-full w-7 h-7 flex items-center justify-center cursor-pointer relative hover:bg-gray-100 transition-colors">
            <Image src="/announcement.png" alt="Announcements" width={20} height={20} />
            {announcementCount > 0 && (
              <div className="absolute -top-3 -right-3 w-5 h-5 flex items-center justify-center bg-purple-500 text-white rounded-full text-xs font-bold">
                {announcementCount > 99 ? "99+" : announcementCount}
              </div>
            )}
          </Link>
          <div className="flex flex-col">
            <span className="text-xs leading-3 font-medium">
              {user?.firstName || user?.username || "User"} {user?.lastName || ""}
            </span>
            <span className="text-[10px] text-gray-500 text-right">
              {user?.publicMetadata?.role as string}
            </span>
          </div>
          <UserButton 
            appearance={{
              elements: {
                avatarBox: "w-9 h-9",
              },
            }}
            afterSignOutUrl="/sign-in"
          />
        </div>
      </div>
    </div>
  );
};

export default Navbar;
