import { auth } from "@clerk/nextjs/server";
import Image from "next/image";

const ProfilePage = async () => {
  const { userId, sessionClaims } = auth();
  
  // Get user details
  const { clerkClient } = await import("@clerk/nextjs/server");
  const user = userId ? await clerkClient.users.getUser(userId) : null;
  
  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
          {user?.imageUrl ? (
            <Image 
              src={user.imageUrl} 
              alt="Profile" 
              width={80} 
              height={80} 
              className="rounded-full"
            />
          ) : (
            <span className="text-2xl text-gray-500">
              {user?.firstName?.[0] || user?.username?.[0] || "U"}
            </span>
          )}
        </div>
        <div>
          <h1 className="text-2xl font-semibold">
            {user?.firstName} {user?.lastName}
          </h1>
          <p className="text-gray-500">{user?.username}</p>
          <p className="text-sm text-gray-400">
            Role: {user?.publicMetadata?.role as string}
          </p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h2 className="text-lg font-semibold mb-3">Personal Information</h2>
          <div className="space-y-2">
            <div>
              <span className="text-sm text-gray-500">Email:</span>
              <p className="font-medium">{user?.emailAddresses[0]?.emailAddress}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">User ID:</span>
              <p className="font-medium text-xs">{user?.id}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Member Since:</span>
              <p className="font-medium">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Unknown"}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg">
          <h2 className="text-lg font-semibold mb-3">Account Settings</h2>
          <div className="space-y-2">
            <div>
              <span className="text-sm text-gray-500">Account Type:</span>
              <p className="font-medium capitalize">{user?.publicMetadata?.role as string}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Status:</span>
              <p className="font-medium text-green-600">Active</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h2 className="text-lg font-semibold mb-2">Quick Actions</h2>
        <p className="text-sm text-gray-600">
          Use the navigation menu to manage your school data. As a {user?.publicMetadata?.role as string}, 
          you have access to specific features based on your role.
        </p>
      </div>
    </div>
  );
};

export default ProfilePage;
