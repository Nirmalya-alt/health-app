import React from 'react';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { motion } from 'motion/react';
import { LogIn, LogOut, Heart } from 'lucide-react';
import { toast } from 'sonner';

export default function Auth() {
  const login = () => {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider).catch((err) => {
      console.error("Login Error:", err);
      toast.error("Failed to sign in. Please check your browser's popup settings.");
    });
  };

  const logout = () => signOut(auth);

  if (auth.currentUser) {
    return (
      <div className="flex items-center gap-4">
        <div className="hidden md:block text-right">
          <p className="text-sm font-bold text-gray-900">{auth.currentUser.displayName}</p>
          <p className="text-xs text-gray-500">{auth.currentUser.email}</p>
        </div>
        <button
          onClick={logout}
          className="p-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-2xl transition-all"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center"
    >
      <div className="p-6 bg-red-50 rounded-full mb-8 animate-pulse">
        <Heart className="w-16 h-16 text-red-500" />
      </div>
      <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">HeartPulse AI</h1>
      <p className="text-gray-500 max-w-md mb-10 leading-relaxed">
        Securely monitor your heart health using advanced machine learning and personalized AI insights.
      </p>
      <button
        onClick={login}
        className="flex items-center gap-3 bg-white border-2 border-gray-100 hover:border-gray-200 text-gray-700 font-bold px-8 py-4 rounded-3xl shadow-xl shadow-gray-100 transition-all active:scale-95"
      >
        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" referrerPolicy="no-referrer" />
        Sign in with Google
      </button>
    </motion.div>
  );
}
