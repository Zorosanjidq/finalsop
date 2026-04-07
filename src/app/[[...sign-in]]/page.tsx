"use client";

import * as Clerk from "@clerk/elements/common";
import * as SignIn from "@clerk/elements/sign-in";
import { useUser, useAuth } from "@clerk/nextjs";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const LoginPage = () => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { sessionId } = useAuth();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState('');

useEffect(() => {
  if (!isLoaded || !isSignedIn) return;

  const role = (user?.publicMetadata?.role as string | undefined) || 
               (user?.unsafeMetadata?.role as string | undefined);

  console.log("Sign-in page - found role:", role);

  if (role) {
    console.log("Sign-in page - redirecting to:", `/${role}`);
    window.location.href = `/${role}`;
  } else {
    console.log("No role found for user:", user?.id);
  }
}, [isLoaded, isSignedIn, user, router]);



 
  return (
    
    <div className="h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
      {/* Enhanced animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-25 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-sky-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-1/3 left-1/4 w-80 h-80 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-pulse animation-delay-4000"></div>
        <div className="absolute bottom-1/3 right-1/4 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse animation-delay-6000"></div>
      </div>

      {/* Main login container */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 flex items-center justify-center">
        <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-700/50 p-12 w-full max-w-md relative overflow-hidden">
          {/* Subtle glassmorphism overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none"></div>
          {/* Logo and title section */}
          <div className="text-center mb-8 relative z-10">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-2xl mb-6 shadow-xl transform hover:scale-105 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/25">
              <Image src="/logo.png" alt="SAP Logo" width={48} height={48} />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
              SAP
            </h1>
            <p className="text-slate-300 text-lg font-medium">
              Student Administration Portal
            </p>
            <div className="mt-4 flex items-center justify-center">
              <div className="h-px bg-gradient-to-r from-transparent via-slate-400 to-transparent w-32"></div>
            </div>
          </div>

          {/* Sign in form */}
          <SignIn.Root>
            <SignIn.Step
              name="start"
              className="flex flex-col gap-6 relative z-10"
            >
              <div className="text-center mb-4">
                <h2 className="text-white text-xl font-semibold">Welcome Back</h2>
                <p className="text-slate-400 text-sm mt-1">Sign in to access your dashboard</p>
              </div>

              <Clerk.GlobalError className="text-sm text-red-300 bg-red-900/50 border border-red-500/30 rounded-lg p-3 backdrop-blur-sm" />
              
              <Clerk.Field name="identifier" className="flex flex-col gap-2">
                <Clerk.Label className="text-slate-300 text-sm font-medium">
                  Username
                </Clerk.Label>
                <div className="relative">
                  <Clerk.Input
                    type="text"
                    required
                    className={`w-full bg-slate-700/50 border ${isFocused === 'identifier' ? 'border-blue-400 shadow-lg shadow-blue-400/20' : 'border-slate-600/50'} text-white placeholder-slate-400 p-4 pr-12 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent backdrop-blur-sm transition-all duration-300 hover:bg-slate-700/70`}
                    placeholder="Enter your username"
                    onFocus={() => setIsFocused('identifier')}
                    onBlur={() => setIsFocused('')}
                  />
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                    <svg className={`w-5 h-5 transition-colors duration-300 ${isFocused === 'identifier' ? 'text-blue-400' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                </div>
                <Clerk.FieldError className="text-xs text-red-300 mt-1 bg-red-900/30 rounded p-2 backdrop-blur-sm" />
              </Clerk.Field>

              <Clerk.Field name="password" className="flex flex-col gap-2">
                <Clerk.Label className="text-slate-300 text-sm font-medium">
                  Password
                </Clerk.Label>
                <div className="relative">
                  <Clerk.Input
                    type={showPassword ? "text" : "password"}
                    required
                    className={`w-full bg-slate-700/50 border ${isFocused === 'password' ? 'border-blue-400 shadow-lg shadow-blue-400/20' : 'border-slate-600/50'} text-white placeholder-slate-400 p-4 pr-12 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent backdrop-blur-sm transition-all duration-300 hover:bg-slate-700/70`}
                    placeholder="Enter your password"
                    onFocus={() => setIsFocused('password')}
                    onBlur={() => setIsFocused('')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-blue-400 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-lg p-1"
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
                <Clerk.FieldError className="text-xs text-red-300 mt-1 bg-red-900/30 rounded p-2 backdrop-blur-sm" />
              </Clerk.Field>

              <SignIn.Action
                submit
                className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-slate-800 hover:shadow-xl hover:shadow-blue-500/25 relative overflow-hidden group"
              >
                <span className="relative z-10">Sign In</span>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              </SignIn.Action>

              {/* Enhanced footer elements */}
              <div className="mt-8 pt-6 border-t border-slate-700/50">
                <div className="flex items-center justify-center space-x-8 text-xs">
                  <button className="flex items-center gap-2 text-slate-400 hover:text-white transition-all duration-300 hover:underline underline-offset-4 decoration-slate-500 hover:decoration-white focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-lg px-2 py-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium">Secure Login</span>
                  </button>
                  <button className="flex items-center gap-2 text-slate-400 hover:text-white transition-all duration-300 hover:underline underline-offset-4 decoration-slate-500 hover:decoration-white focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-lg px-2 py-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium">Help</span>
                  </button>
                </div>
              </div>
            </SignIn.Step>
          </SignIn.Root>
        </div>
      </div>

      {/* Enhanced CSS for animations */}
      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50% { opacity: 0.3; transform: scale(1.05); }
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animation-delay-6000 {
          animation-delay: 6s;
        }
        
        /* Enhanced focus styles for accessibility */
        input:focus-visible {
          outline: 2px solid #60a5fa;
          outline-offset: 2px;
        }
        
        button:focus-visible {
          outline: 2px solid #60a5fa;
          outline-offset: 2px;
        }
        
        /* Smooth transitions for all interactive elements */
        * {
          transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;
          transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
