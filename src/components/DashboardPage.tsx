import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Building2,
  Package,
  CreditCard,
  Star,
  AlertOctagon,
  Plus,
  ArrowRight,
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from 'recharts';

const miniRevenueData = [
  { day: 'Mon', revenue: 420 },
  { day: 'Tue', revenue: 680 },
  { day: 'Wed', revenue: 950 },
  { day: 'Thu', revenue: 810 },
  { day: 'Fri', revenue: 1240 },
  { day: 'Sat', revenue: 1420 },
  { day: 'Sun', revenue: 1680 },
];

export const DashboardPage: React.FC = () => {
  const {
    businesses,
    orders,
    subscriptions,
    feedbacks,
    activities,
    navigate,
  } = useApp();

  // Computations for stat cards
  const activeBusinessesCount = businesses.filter((b) => b.status === 'Active').length;
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter((o) => o.shippingStatus === 'Processing' || o.paymentStatus === 'Pending').length;
  const activeSubsCount = subscriptions.filter((s) => s.status === 'Active').length;
  const renewalsDueCount = subscriptions.filter((s) => s.renewalsDue).length;

  const totalReviewsGen = businesses.reduce((sum, b) => sum + b.reviewsGenerated, 0);
  const unresolvedFeedbackCount = feedbacks.filter((f) => f.status === 'New').length;

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-[#202124] tracking-tight">
            Shorly SaaS Overview
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Real-time analytics for NFC review cards, standees, and AI review campaigns.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('businesses')}
            className="px-4 py-2 bg-[#1A73E8] hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow transition flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Onboard Business</span>
          </button>
          <button
            onClick={() => navigate('orders')}
            className="px-4 py-2 bg-[#F1F3F4] hover:bg-gray-200 text-[#202124] font-medium text-sm rounded-lg transition flex items-center gap-2 cursor-pointer"
          >
            <Package className="w-4 h-4 text-gray-600" />
            <span>Create Order</span>
          </button>
        </div>
      </div>

      {/* Top Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Stat 1: Revenue with mini trend chart */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <span>Total Revenue</span>
            <span className="text-emerald-600 font-bold">+18.4%</span>
          </div>
          <div className="text-2xl font-black text-[#202124] tracking-tight">$4,890</div>
          <div className="h-10 w-full mt-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={miniRevenueData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1A73E8" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#1A73E8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Tooltip
                  content={({ payload }) => {
                    if (payload && payload.length) {
                      return (
                        <div className="bg-[#202124] text-white text-[10px] px-2 py-1 rounded shadow">
                          ${payload[0].value}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#1A73E8"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stat 2: Active Businesses */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <span>Active Businesses</span>
            <Building2 className="w-4 h-4 text-[#1A73E8]" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#202124] tracking-tight">
              {activeBusinessesCount}
            </div>
            <p className="text-[11px] text-gray-400 mt-1">out of {businesses.length} total profiles</p>
          </div>
        </div>

        {/* Stat 3: Orders (Total + Pending) */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <span>Orders</span>
            <Package className="w-4 h-4 text-emerald-600" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#202124] tracking-tight">
              {totalOrdersCount} <span className="text-xs font-normal text-gray-500">Total</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-amber-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
              <span>{pendingOrdersCount} Pending Shipping</span>
            </div>
          </div>
        </div>

        {/* Stat 4: Subscriptions (Active + Renewals Due combined) */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <span>Subscriptions</span>
            <CreditCard className="w-4 h-4 text-purple-600" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#202124] tracking-tight">
              {activeSubsCount} <span className="text-xs font-normal text-gray-500">Active</span>
            </div>
            <div className="mt-1 flex items-center gap-1 text-xs text-red-600 font-medium">
              <span>{renewalsDueCount} Renewals Due Soon</span>
            </div>
          </div>
        </div>

        {/* Stat 5: AI Reviews Generated */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <span>AI Reviews</span>
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#202124] tracking-tight">
              {totalReviewsGen.toLocaleString()}
            </div>
            <p className="text-[11px] text-gray-400 mt-1">Generated across clients</p>
          </div>
        </div>

        {/* Stat 6: Private Feedback (Unresolved) */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <span>Private Feedback</span>
            <AlertOctagon className="w-4 h-4 text-red-500" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#202124] tracking-tight">
              {unresolvedFeedbackCount}
            </div>
            <p className="text-[11px] text-amber-600 font-medium mt-1">Unresolved (1-3 stars)</p>
          </div>
        </div>
      </div>

      {/* Main Section Grid: Business Health + Quick Actions / Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Business Health Snapshot (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#202124]">Business Health Snapshot</h2>
              <p className="text-xs text-gray-500">
                Client profile health & SEO ranking scores based on review frequency.
              </p>
            </div>
            <button
              onClick={() => navigate('businesses')}
              className="text-xs font-bold text-[#1A73E8] hover:underline flex items-center gap-1"
            >
              <span>View All Businesses</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-400 uppercase tracking-wider font-semibold">
                  <th className="py-2.5 px-3">Business</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Health Score</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {businesses.map((biz) => {
                  let healthBadge = (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[11px] border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" /> Good ({biz.healthScore}%)
                    </span>
                  );
                  if (biz.health === 'Warning') {
                    healthBadge = (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold text-[11px] border border-amber-200">
                        <AlertTriangle className="w-3 h-3" /> Warning ({biz.healthScore}%)
                      </span>
                    );
                  } else if (biz.health === 'At Risk') {
                    healthBadge = (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-700 font-bold text-[11px] border border-red-200">
                        <XCircle className="w-3 h-3" /> At Risk ({biz.healthScore}%)
                      </span>
                    );
                  }

                  return (
                    <tr key={biz.id} className="hover:bg-[#F1F3F4]/50 transition">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={biz.logo}
                            alt={biz.name}
                            className="w-7 h-7 rounded-lg object-cover border border-gray-200"
                          />
                          <span className="font-semibold text-[#202124]">{biz.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-gray-500">{biz.category}</td>
                      <td className="py-3 px-3">{healthBadge}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            biz.status === 'Active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {biz.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => navigate('businesses', { businessId: biz.id })}
                          className="text-[#1A73E8] font-bold hover:underline"
                        >
                          Inspect →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Quick Actions + Recent Activity Feed */}
        <div className="space-y-6">
          {/* Quick Actions Panel */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
            <h2 className="text-base font-bold text-[#202124]">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => navigate('businesses')}
                className="p-3 bg-[#F1F3F4] hover:bg-[#1A73E8] hover:text-white text-[#202124] rounded-lg text-left transition group font-medium text-xs flex flex-col justify-between gap-2 border border-transparent cursor-pointer"
              >
                <Building2 className="w-5 h-5 text-[#1A73E8] group-hover:text-white" />
                <span>Create Business</span>
              </button>

              <button
                onClick={() => navigate('orders')}
                className="p-3 bg-[#F1F3F4] hover:bg-[#1A73E8] hover:text-white text-[#202124] rounded-lg text-left transition group font-medium text-xs flex flex-col justify-between gap-2 border border-transparent cursor-pointer"
              >
                <Package className="w-5 h-5 text-emerald-600 group-hover:text-white" />
                <span>View Orders</span>
              </button>

              <button
                onClick={() => navigate('orders')}
                className="p-3 bg-[#F1F3F4] hover:bg-[#1A73E8] hover:text-white text-[#202124] rounded-lg text-left transition group font-medium text-xs flex flex-col justify-between gap-2 border border-transparent cursor-pointer"
              >
                <Plus className="w-5 h-5 text-purple-600 group-hover:text-white" />
                <span>Create Order</span>
              </button>

              <button
                onClick={() => navigate('feedback')}
                className="p-3 bg-[#F1F3F4] hover:bg-[#1A73E8] hover:text-white text-[#202124] rounded-lg text-left transition group font-medium text-xs flex flex-col justify-between gap-2 border border-transparent cursor-pointer"
              >
                <AlertOctagon className="w-5 h-5 text-amber-500 group-hover:text-white" />
                <span>View Feedback</span>
              </button>
            </div>
          </div>

          {/* Recent Activity Feed */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#202124] flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#1A73E8]" />
                <span>Recent Activity</span>
              </h2>
            </div>
            <div className="divide-y divide-gray-100 space-y-2">
              {activities.map((act) => (
                <div key={act.id} className="pt-2 text-xs space-y-0.5">
                  <p className="font-semibold text-[#202124] leading-snug">{act.title}</p>
                  <p className="text-[10px] text-gray-400">{act.timestamp}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
