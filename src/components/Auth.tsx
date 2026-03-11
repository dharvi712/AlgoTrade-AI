import React, { useState } from 'react';
import { auth, googleProvider, signInWithPopup, db, doc, setDoc, getDoc, serverTimestamp } from '../firebase';
import { UserProfile } from '../types';
import { Shield, TrendingUp, LogIn, UserPlus } from 'lucide-react';

interface AuthProps {
  onAuthComplete: (profile: UserProfile) => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthComplete }) => {
  const [view, setView] = useState<'landing' | 'auth' | 'profile'>('landing');
  const [isSignUpIntent, setIsSignUpIntent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Signup form state
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    phone: '',
    govtId: ''
  });

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (userDoc.exists()) {
        onAuthComplete(userDoc.data() as UserProfile);
      } else {
        if (isSignUpIntent) {
          setView('profile');
        } else {
          setError("No account found with this Google account. Please sign up first.");
          setView('landing');
        }
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    
    const age = parseInt(formData.age);
    if (age < 18) {
      setError("You must be at least 18 years old to trade.");
      return;
    }

    setLoading(true);
    try {
      const profile: UserProfile = {
        uid: auth.currentUser.uid,
        name: formData.name,
        age: age,
        phone: formData.phone,
        govtId: formData.govtId,
        balance: 100000, // $100k paper money
        createdAt: serverTimestamp()
      };

      await setDoc(doc(db, 'users', auth.currentUser.uid), profile);
      onAuthComplete(profile);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#141414] border border-white/10 rounded-2xl p-8 shadow-2xl">
        <div className="flex items-center justify-center mb-8">
          <div className="bg-emerald-500/10 p-3 rounded-xl mr-3">
            <TrendingUp className="text-emerald-500 w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">AlgoTrade AI</h1>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        {view === 'landing' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold mb-2">Get Started</h2>
              <p className="text-gray-400 text-sm">Choose how you want to continue</p>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <button
                onClick={() => {
                  setIsSignUpIntent(false);
                  setView('auth');
                }}
                className="w-full flex items-center justify-center gap-3 bg-white text-black font-bold py-4 rounded-xl hover:bg-gray-200 transition-all transform hover:scale-[1.02]"
              >
                <LogIn className="w-5 h-5" />
                Sign In
              </button>
              
              <button
                onClick={() => {
                  setIsSignUpIntent(true);
                  setView('auth');
                }}
                className="w-full flex items-center justify-center gap-3 bg-[#1e1e1e] border border-white/10 text-white font-bold py-4 rounded-xl hover:bg-[#252525] transition-all transform hover:scale-[1.02]"
              >
                <UserPlus className="w-5 h-5" />
                Create Account
              </button>
            </div>

            <p className="text-[10px] text-center text-gray-500 px-6">
              By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        )}

        {view === 'auth' && (
          <div className="space-y-6">
            <button 
              onClick={() => setView('landing')}
              className="text-xs text-gray-500 hover:text-white transition-colors"
            >
              &larr; Back to options
            </button>
            <div className="text-center">
              <h2 className="text-xl font-semibold mb-2">
                {isSignUpIntent ? 'Create Your Account' : 'Welcome Back'}
              </h2>
              <p className="text-gray-400 text-sm">
                {isSignUpIntent ? 'Start your paper trading journey' : 'Sign in to your dashboard'}
              </p>
            </div>
            
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-white text-black font-semibold py-3 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
              Continue with Google
            </button>
          </div>
        )}

        {view === 'profile' && (
          <form onSubmit={handleSignUp} className="space-y-4">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold mb-2">Complete Your Profile</h2>
              <p className="text-gray-400 text-sm">Verification required for paper trading</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Full Name</label>
              <input
                required
                type="text"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-[#1e1e1e] border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-colors"
                placeholder="John Doe"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Age</label>
                <input
                  required
                  type="number"
                  value={formData.age}
                  onChange={e => setFormData({...formData, age: e.target.value})}
                  className="w-full bg-[#1e1e1e] border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="25"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Phone</label>
                <input
                  required
                  type="tel"
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  className="w-full bg-[#1e1e1e] border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="+1234567890"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Govt ID / Passport Number</label>
              <input
                required
                type="text"
                value={formData.govtId}
                onChange={e => setFormData({...formData, govtId: e.target.value})}
                className="w-full bg-[#1e1e1e] border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-colors"
                placeholder="ID12345678"
              />
            </div>

            <div className="flex items-start gap-3 p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/20 mb-6">
              <Shield className="text-emerald-500 w-5 h-5 shrink-0 mt-0.5" />
              <p className="text-[10px] text-gray-400 leading-relaxed">
                By clicking "Complete Setup", you verify that you are at least 18 years old and the information provided is accurate for paper trading purposes.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 text-black font-bold py-3 rounded-xl hover:bg-emerald-400 transition-colors disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Complete Setup'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
