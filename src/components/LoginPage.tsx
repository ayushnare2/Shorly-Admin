import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ArrowRight, ShieldCheck, Lock } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    const { error } = await login(email, password);
    setIsSubmitting(false);
    if (error) {
      setErrorMessage(error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F3F4] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-200 p-8 space-y-6">
        {/* Header Logo */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#1A73E8] flex items-center justify-center text-white font-black text-2xl shadow-md">
            S
          </div>
          <h1 className="text-2xl font-bold text-[#202124] tracking-tight">Shorly Admin Console</h1>
          <p className="text-xs text-gray-500 max-w-xs">
            NFC & QR AI Review Generation SaaS Management
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#F1F3F4] text-[#202124] text-sm px-3.5 py-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none transition-all"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative flex items-center">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#F1F3F4] text-[#202124] text-sm px-3.5 py-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none transition-all pr-10"
                placeholder="Password"
              />
              <Lock className="w-4 h-4 text-gray-400 absolute right-3 pointer-events-none" />
            </div>
          </div>

          {errorMessage && (
            <div className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 bg-[#1A73E8] hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow transition-all duration-150 flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>{isSubmitting ? 'Signing In…' : 'Sign In to Shorly'}</span>
            {!isSubmitting && (
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            )}
          </button>
        </form>

        {/* Security badge */}
        <div className="pt-4 border-t border-gray-100 flex items-center justify-center gap-2 text-xs text-gray-400">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Secured by Supabase Auth</span>
        </div>
      </div>
    </div>
  );
};