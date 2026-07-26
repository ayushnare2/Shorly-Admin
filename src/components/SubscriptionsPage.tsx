import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreditCard, AlertTriangle, ArrowRight, CheckCircle2, Zap, X } from 'lucide-react';

export const SubscriptionsPage: React.FC = () => {
  const {
    subscriptions,
    toggleSubscriptionStatus,
    upgradeSubscriptionPlan,
    navigate,
    addToast,
  } = useApp();

  const [upgradingSubId, setUpgradingSubId] = useState<string | null>(null);

  const dueSoonList = subscriptions.filter((s) => s.renewalsDue);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h1 className="text-2xl font-bold text-[#202124] tracking-tight">SaaS Subscriptions</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage monthly active client tiers (Starter NFC, Pro Standee, Enterprise Combo).
        </p>
      </div>

      {/* Renewal Reminders Panel (renewals within 7 days) */}
      {dueSoonList.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 p-5 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>Upcoming Renewal Reminders ({dueSoonList.length} Clients)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {dueSoonList.map((s) => (
              <div
                key={s.id}
                className="bg-white p-3 rounded-lg border border-amber-200 shadow-xs flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-[#202124]">{s.businessName}</div>
                  <div className="text-gray-500 text-[11px]">Due on {s.renewalDate}</div>
                </div>
                <button
                  onClick={() => {
                    addToast(`Sent renewal notification to ${s.businessName}`, 'success');
                  }}
                  className="px-2.5 py-1 bg-amber-100 text-amber-900 font-bold rounded hover:bg-amber-200 transition text-[11px] cursor-pointer"
                >
                  Send Reminder
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Subscriptions Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#F1F3F4] border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Business</th>
                <th className="py-3 px-4">Active Plan</th>
                <th className="py-3 px-4">Price / mo</th>
                <th className="py-3 px-4">Subscription Status</th>
                <th className="py-3 px-4">Renewal Date</th>
                <th className="py-3 px-4">Payment History</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {subscriptions.map((sub) => {
                let statusBadge = (
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    Active
                  </span>
                );
                if (sub.status === 'Trial') {
                  statusBadge = (
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                      Trial
                    </span>
                  );
                } else if (sub.status === 'Expired') {
                  statusBadge = (
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">
                      Expired
                    </span>
                  );
                }

                return (
                  <tr key={sub.id} className="hover:bg-[#F1F3F4]/50 transition">
                    <td className="py-3.5 px-4 font-bold text-[#202124]">{sub.businessName}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#1A73E8]">{sub.planName}</td>
                    <td className="py-3.5 px-4 font-bold text-[#202124]">
                      ${sub.monthlyPrice.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4">{statusBadge}</td>
                    <td className="py-3.5 px-4 text-gray-600">
                      {sub.renewalDate}
                      {sub.renewalsDue && (
                        <span className="ml-1.5 text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                          Due Soon
                        </span>
                      )}
                    </td>

                    {/* Simple Link to Payments Page */}
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => navigate('payments', { businessId: sub.businessId })}
                        className="text-[#1A73E8] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>View in Payments</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => setUpgradingSubId(sub.id)}
                        className="px-2.5 py-1 bg-[#1A73E8] hover:bg-blue-700 text-white font-semibold rounded text-xs transition inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Zap className="w-3 h-3" />
                        <span>Upgrade</span>
                      </button>

                      <button
                        onClick={() => toggleSubscriptionStatus(sub.id)}
                        className={`px-2.5 py-1 font-semibold rounded text-xs transition cursor-pointer ${
                          sub.status === 'Active'
                            ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {sub.status === 'Active' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upgrade Plan Modal */}
      {upgradingSubId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-[#202124]">Upgrade Client Plan Tier</h3>
              <button
                onClick={() => setUpgradingSubId(null)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => {
                  upgradeSubscriptionPlan(upgradingSubId, 'Starter NFC');
                  setUpgradingSubId(null);
                }}
                className="w-full p-3 bg-gray-50 hover:bg-[#1A73E8]/10 hover:border-[#1A73E8] rounded-xl border text-left flex items-center justify-between transition cursor-pointer"
              >
                <div>
                  <div className="font-bold text-[#202124] text-sm">Starter NFC ($49/mo)</div>
                  <div className="text-xs text-gray-500">1 NFC Desktop Card + Basic Review Link</div>
                </div>
                <Zap className="w-4 h-4 text-[#1A73E8]" />
              </button>

              <button
                onClick={() => {
                  upgradeSubscriptionPlan(upgradingSubId, 'Pro Standee');
                  setUpgradingSubId(null);
                }}
                className="w-full p-3 bg-gray-50 hover:bg-[#1A73E8]/10 hover:border-[#1A73E8] rounded-xl border text-left flex items-center justify-between transition cursor-pointer"
              >
                <div>
                  <div className="font-bold text-[#202124] text-sm">Pro Standee ($99/mo)</div>
                  <div className="text-xs text-gray-500">3 Acrylic QR Standees + AI Reply Automation</div>
                </div>
                <Zap className="w-4 h-4 text-[#1A73E8]" />
              </button>

              <button
                onClick={() => {
                  upgradeSubscriptionPlan(upgradingSubId, 'Enterprise Combo');
                  setUpgradingSubId(null);
                }}
                className="w-full p-3 bg-gray-50 hover:bg-[#1A73E8]/10 hover:border-[#1A73E8] rounded-xl border text-left flex items-center justify-between transition cursor-pointer"
              >
                <div>
                  <div className="font-bold text-[#202124] text-sm">Enterprise Combo ($149/mo)</div>
                  <div className="text-xs text-gray-500">Full Hardware Kit + Unlimited AI Replies & Audits</div>
                </div>
                <Zap className="w-4 h-4 text-[#1A73E8]" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
