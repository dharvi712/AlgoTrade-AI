/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { auth, onAuthStateChanged, db, doc, getDoc } from './firebase';
import { UserProfile } from './types';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { Loader2, TrendingUp, ArrowRight } from 'lucide-react';

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserProfile(userDoc.data() as UserProfile);
            setShowSplash(false); // Skip splash if already logged in
          }
        } catch (err) {
          console.error("Error fetching user profile:", err);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (showSplash && !userProfile) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-6 text-center">
        <div className="mb-8 animate-bounce">
          <div className="bg-blue-500/10 p-6 rounded-3xl border border-blue-500/20">
            <TrendingUp className="text-blue-500 w-16 h-16" />
          </div>
        </div>
        
        <h1 className="text-5xl font-black mb-6 tracking-tighter bg-gradient-to-r from-blue-400 via-blue-500 to-indigo-600 bg-clip-text text-transparent">
          AlgoTrade AI
        </h1>
        
        <div className="max-w-md space-y-4 mb-12">
          <p className="text-xl text-gray-300 font-medium">
            Master the markets with AI-driven precision.
          </p>
          <p className="text-gray-500 leading-relaxed">
            Experience real-time paper trading powered by Gemini AI. Get instant market predictions, execute automated trades, and track your portfolio with professional-grade tools.
          </p>
        </div>

        <button
          onClick={() => setShowSplash(false)}
          className="group relative px-8 py-4 bg-blue-600 rounded-2xl font-bold text-white overflow-hidden transition-all hover:scale-105 active:scale-95"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          <span className="relative flex items-center gap-2">
            Get Started <ArrowRight className="w-5 h-5" />
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {userProfile ? (
        <Dashboard user={userProfile} />
      ) : (
        <Auth onAuthComplete={setUserProfile} />
      )}
    </div>
  );
}
