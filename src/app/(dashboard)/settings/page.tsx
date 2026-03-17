import { auth } from "@clerk/nextjs/server";
import Image from "next/image";

const SettingsPage = async () => {
  const { userId, sessionClaims } = auth();
  
  // Get user details
  const { clerkClient } = await import("@clerk/nextjs/server");
  const user = userId ? await clerkClient.users.getUser(userId) : null;
  
  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      <h1 className="text-2xl font-semibold mb-6">Settings</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h2 className="text-lg font-semibold mb-3">Account Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-500">Email Address</label>
              <p className="font-medium">{user?.emailAddresses[0]?.emailAddress}</p>
              <button className="text-sm text-blue-600 hover:underline mt-1">
                Change Email
              </button>
            </div>
            
            <div>
              <label className="text-sm text-gray-500">Password</label>
              <p className="font-medium">••••••••</p>
              <button className="text-sm text-blue-600 hover:underline mt-1">
                Change Password
              </button>
            </div>
            
            <div>
              <label className="text-sm text-gray-500">Two-Factor Authentication</label>
              <p className="font-medium text-gray-400">Not Enabled</p>
              <button className="text-sm text-blue-600 hover:underline mt-1">
                Enable 2FA
              </button>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg">
          <h2 className="text-lg font-semibold mb-3">Profile Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-500">Display Name</label>
              <p className="font-medium">{user?.firstName} {user?.lastName}</p>
              <button className="text-sm text-blue-600 hover:underline mt-1">
                Edit Name
              </button>
            </div>
            
            <div>
              <label className="text-sm text-gray-500">Username</label>
              <p className="font-medium">{user?.username}</p>
              <button className="text-sm text-blue-600 hover:underline mt-1">
                Edit Username
              </button>
            </div>
            
            <div>
              <label className="text-sm text-gray-500">Profile Picture</label>
              <div className="flex items-center gap-3 mt-2">
                {user?.imageUrl ? (
                  <Image 
                    src={user.imageUrl} 
                    alt="Profile" 
                    width={40} 
                    height={40} 
                    className="rounded-full"
                  />
                ) : (
                  <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                    <span className="text-sm text-gray-600">
                      {user?.firstName?.[0] || user?.username?.[0] || "U"}
                    </span>
                  </div>
                )}
                <button className="text-sm text-blue-600 hover:underline">
                  Change Picture
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg">
          <h2 className="text-lg font-semibold mb-3">System Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-500">Language</label>
              <select className="w-full p-2 border rounded-md">
                <option>English</option>
                <option>Spanish</option>
                <option>French</option>
              </select>
            </div>
            
            <div>
              <label className="text-sm text-gray-500">Timezone</label>
              <select className="w-full p-2 border rounded-md">
                <option>UTC-05:00 (Eastern Time)</option>
                <option>UTC-06:00 (Central Time)</option>
                <option>UTC-07:00 (Mountain Time)</option>
                <option>UTC-08:00 (Pacific Time)</option>
              </select>
            </div>
            
            <div>
              <label className="text-sm text-gray-500">Email Notifications</label>
              <div className="space-y-2 mt-2">
                <label className="flex items-center gap-2">
                  <input type="checkbox" defaultChecked />
                  <span className="text-sm">Announcements</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" defaultChecked />
                  <span className="text-sm">Assignments</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" />
                  <span className="text-sm">System Updates</span>
                </label>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg">
          <h2 className="text-lg font-semibold mb-3">Privacy & Security</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-500">Profile Visibility</label>
              <select className="w-full p-2 border rounded-md">
                <option>Public</option>
                <option>School Only</option>
                <option>Private</option>
              </select>
            </div>
            
            <div>
              <label className="text-sm text-gray-500">Data Export</label>
              <button className="text-sm text-blue-600 hover:underline mt-1">
                Download My Data
              </button>
            </div>
            
            <div>
              <label className="text-sm text-gray-500">Account Deletion</label>
              <button className="text-sm text-red-600 hover:underline mt-1">
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-6 flex justify-end gap-4">
        <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
          Cancel
        </button>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default SettingsPage;
