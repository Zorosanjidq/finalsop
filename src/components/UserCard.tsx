import prisma from "@/lib/prisma";
import Image from "next/image";

const UserCard = async ({
  type,
}: {
  type: "admin" | "teacher" | "student" | "parent";
}) => {
  const modelMap: Record<typeof type, any> = {
    admin: prisma.admin,
    teacher: prisma.teacher,
    student: prisma.student,
    parent: prisma.parent,
  };

  const data = await modelMap[type].count();

  // Icon and color mapping for each user type
  const typeConfig = {
    admin: { 
      icon: "/profile.png", // Using profile icon as fallback since admin.png doesn't exist
      color: "bg-gradient-to-br from-slate-700 to-slate-900",
      bgColor: "bg-gradient-to-br from-slate-50 to-gray-100",
      borderColor: "border-slate-300",
      gradientText: "from-slate-700 to-slate-900"
    },
    teacher: { 
      icon: "/teacher.png", 
      color: "bg-gradient-to-br from-emerald-600 to-green-700",
      bgColor: "bg-gradient-to-br from-emerald-50 to-green-50", 
      borderColor: "border-emerald-300",
      gradientText: "from-emerald-600 to-green-700"
    },
    student: { 
      icon: "/student.png", 
      color: "bg-gradient-to-br from-blue-600 to-indigo-700",
      bgColor: "bg-gradient-to-br from-blue-50 to-indigo-50",
      borderColor: "border-blue-300",
      gradientText: "from-blue-600 to-indigo-700"
    },
    parent: { 
      icon: "/parent.png", 
      color: "bg-gradient-to-br from-orange-600 to-red-600",
      bgColor: "bg-gradient-to-br from-orange-50 to-red-50",
      borderColor: "border-orange-300",
      gradientText: "from-orange-600 to-red-600"
    },
  };

  const config = typeConfig[type];

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 flex-1 min-w-[160px] hover:shadow-xl transition-all duration-300 hover:scale-[1.02] relative overflow-hidden">
      {/* Subtle gradient background accent */}
      <div className={`absolute inset-0 ${config.bgColor} opacity-30`}></div>
      
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className={`w-12 h-12 ${config.color} rounded-xl flex items-center justify-center shadow-lg`}>
            <Image src={config.icon} alt={type} width={24} height={24} className="filter brightness-0 invert drop-shadow-sm" />
          </div>
          <span className="text-xs bg-white/90 backdrop-blur-sm text-gray-700 px-3 py-1 rounded-full font-medium border border-gray-200 shadow-sm">
            {new Date().getFullYear() - 1}/{new Date().getFullYear() }
          </span>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-bold bg-gradient-to-r bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(to right, var(--tw-gradient-stops))` }}>
            <span className={`bg-gradient-to-r ${config.gradientText} bg-clip-text text-transparent`}>
              {data}
            </span>
          </h1>
          <h2 className="capitalize text-sm font-semibold text-gray-800">{type}s</h2>
        </div>
      </div>
      
      {/* Bottom accent line */}
      <div className={`absolute bottom-0 left-0 right-0 h-1 ${config.color}`}></div>
    </div>
  );
};

export default UserCard;
