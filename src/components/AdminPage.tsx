import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, ShieldCheck, Key, Lock, CreditCard, LogOut, CheckCircle, Zap } from 'lucide-react';

export const AdminPage: React.FC = () => {
  const { logout, addToast } = useApp();

  const [isRazorpayConnected, setIsRazorpayConnected] = useState(true);
  const [isGoogleConnected, setIsGoogleConnected] = useState(true);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h1 className="text-2xl font-bold text-[#202124] tracking-tight">Super Admin Console</h1>
        <p className="text-sm text-gray-500 mt-1">
          Shorly SaaS global platform configuration & integration status controls.
        </p>
      </div>

      {/* Admin Profile Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between pb-4 border-b">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-base ring-4 ring-[#1A73E8]/20">
              AD
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#202124]">Admin User</h2>
              <p className="text-xs text-gray-500">techcineswork@gmail.com</p>
            </div>
          </div>

          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-full border border-emerald-200 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Super Admin</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 bg-[#F1F3F4] rounded-lg">
            <span className="text-gray-400 font-bold uppercase text-[10px]">Access Role</span>
            <p className="font-bold text-[#202124] text-sm mt-0.5">Global SaaS Administrator</p>
          </div>

          <div className="p-3 bg-[#F1F3F4] rounded-lg">
            <span className="text-gray-400 font-bold uppercase text-[10px]">Environment</span>
            <p className="font-bold text-[#202124] text-sm mt-0.5">Cloud Run Production Preview</p>
          </div>
        </div>
      </div>

      {/* External Service Integration Placeholders */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-bold text-[#202124] flex items-center gap-2">
          <Key className="w-5 h-5 text-[#1A73E8]" />
          <span>External Service Integrations</span>
        </h2>

        <div className="space-y-3 text-xs">
          {/* Razorpay Placeholder */}
          <div className="p-4 bg-gray-50 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#02042B] text-white flex items-center justify-center font-bold text-xs">
                RZP
              </div>
              <div>
                <div className="font-bold text-[#202124] text-sm">Razorpay Payment Gateway</div>
                <p className="text-gray-500 text-xs">Handles automated client recurring billing.</p>
              </div>
            </div>

            <button
              onClick={() => {
                setIsRazorpayConnected(!isRazorpayConnected);
                addToast(
                  !isRazorpayConnected
                    ? 'Connected Razorpay Gateway (Mock Mode)'
                    : 'Disconnected Razorpay Gateway',
                  'info'
                );
              }}
              className={`px-4 py-2 rounded-lg font-bold transition cursor-pointer self-start sm:self-auto ${
                isRazorpayConnected
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-[#1A73E8] text-white hover:bg-blue-700 shadow'
              }`}
            >
              {isRazorpayConnected ? 'Connected ✓' : 'Connect Razorpay'}
            </button>
          </div>

          {/* Google Business Profile API Placeholder */}
          <div className="p-4 bg-gray-50 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#1A73E8] text-white flex items-center justify-center font-bold text-xs">
                G
              </div>
              <div>
                <div className="font-bold text-[#202124] text-sm">Google Business Profile API</div>
                <p className="text-gray-500 text-xs">Syncs review replies & location metadata.</p>
              </div>
            </div>

            <button
              onClick={() => {
                setIsGoogleConnected(!isGoogleConnected);
                addToast(
                  !isGoogleConnected
                    ? 'Connected Google Business API'
                    : 'Disconnected Google Business API',
                  'info'
                );
              }}
              className={`px-4 py-2 rounded-lg font-bold transition cursor-pointer self-start sm:self-auto ${
                isGoogleConnected
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-[#1A73E8] text-white hover:bg-blue-700 shadow'
              }`}
            >
              {isGoogleConnected ? 'Connected ✓' : 'Connect Google API'}
            </button>
          </div>
        </div>
      </div>

      {/* Logout Action */}
      <div className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
        <div>
          <h3 className="font-bold text-[#202124] text-sm">Sign Out of Session</h3>
          <p className="text-xs text-gray-500">End your current admin dashboard session.</p>
        </div>

        <button
          onClick={logout}
          className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs rounded-lg transition flex items-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );
};
