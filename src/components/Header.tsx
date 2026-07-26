import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Bell, LogOut, Building2, Package, AlertOctagon, ExternalLink } from 'lucide-react';
import { PageId } from '../types';

export const Header: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    businesses,
    orders,
    feedbacks,
    navigate,
    logout,
    activities,
  } = useApp();

  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter search results
  const q = searchQuery.trim().toLowerCase();
  const matchedBusinesses = q
    ? businesses.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q)
      )
    : [];

  const matchedOrders = q
    ? orders.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.businessName.toLowerCase().includes(q)
      )
    : [];

  const matchedFeedbacks = q
    ? feedbacks.filter(
        (f) =>
          f.businessName.toLowerCase().includes(q) ||
          f.comment.toLowerCase().includes(q)
      )
    : [];

  const totalResults =
    matchedBusinesses.length + matchedOrders.length + matchedFeedbacks.length;

  return (
    <header className="h-16 bg-white border-b border-[#F1F3F4] px-4 md:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      {/* Search Input with Instant Dropdown */}
      <div className="relative flex-1 max-w-md" ref={searchRef}>
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchResults(true);
            }}
            onFocus={() => setShowSearchResults(true)}
            placeholder="Search businesses, orders, feedback..."
            className="w-full bg-[#F1F3F4] text-[#202124] text-sm pl-9 pr-4 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none transition-all placeholder:text-gray-400"
          />
        </div>

        {/* Global Search Results Dropdown */}
        {showSearchResults && q && (
          <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden z-50 max-h-96 overflow-y-auto">
            {totalResults === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">
                No matching businesses, orders, or feedback found.
              </div>
            ) : (
              <div className="p-2 divide-y divide-gray-100">
                {/* Businesses section */}
                {matchedBusinesses.length > 0 && (
                  <div className="py-1">
                    <div className="px-3 py-1 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      Businesses ({matchedBusinesses.length})
                    </div>
                    {matchedBusinesses.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => {
                          navigate('businesses', { businessId: b.id });
                          setShowSearchResults(false);
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-[#F1F3F4] rounded-lg flex items-center justify-between group transition"
                      >
                        <div className="flex items-center gap-2.5">
                          <Building2 className="w-4 h-4 text-[#1A73E8]" />
                          <div>
                            <div className="text-sm font-medium text-[#202124] group-hover:text-[#1A73E8]">
                              {b.name}
                            </div>
                            <div className="text-xs text-gray-500">{b.category}</div>
                          </div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#1A73E8]" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Orders section */}
                {matchedOrders.length > 0 && (
                  <div className="py-1">
                    <div className="px-3 py-1 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      Orders ({matchedOrders.length})
                    </div>
                    {matchedOrders.map((o) => (
                      <button
                        key={o.id}
                        onClick={() => {
                          navigate('orders');
                          setShowSearchResults(false);
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-[#F1F3F4] rounded-lg flex items-center justify-between group transition"
                      >
                        <div className="flex items-center gap-2.5">
                          <Package className="w-4 h-4 text-emerald-600" />
                          <div>
                            <div className="text-sm font-medium text-[#202124] group-hover:text-[#1A73E8]">
                              #{o.id} — {o.businessName}
                            </div>
                            <div className="text-xs text-gray-500">
                              {o.product} • ${o.amount}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded bg-gray-100 font-medium text-gray-600">
                          {o.paymentStatus}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Feedbacks section */}
                {matchedFeedbacks.length > 0 && (
                  <div className="py-1">
                    <div className="px-3 py-1 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      Private Feedback ({matchedFeedbacks.length})
                    </div>
                    {matchedFeedbacks.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => {
                          navigate('feedback');
                          setShowSearchResults(false);
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-[#F1F3F4] rounded-lg flex items-center justify-between group transition"
                      >
                        <div className="flex items-center gap-2.5">
                          <AlertOctagon className="w-4 h-4 text-amber-500" />
                          <div className="truncate max-w-[240px]">
                            <div className="text-sm font-medium text-[#202124]">
                              {f.businessName} ({f.rating}★)
                            </div>
                            <div className="text-xs text-gray-500 truncate">{f.comment}</div>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-amber-600">
                          {f.priority}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right side controls */}
      <div className="flex items-center gap-3">
        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-gray-600 hover:bg-[#F1F3F4] hover:text-[#202124] transition relative"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#1A73E8] ring-2 ring-white"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden z-50">
              <div className="p-3 bg-[#F1F3F4] border-b border-gray-200 flex items-center justify-between">
                <span className="text-xs font-bold text-[#202124] uppercase tracking-wider">
                  Notifications & Activity
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#1A73E8] text-white">
                  3 New
                </span>
              </div>
              <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
                {activities.slice(0, 5).map((act) => (
                  <div key={act.id} className="p-3 hover:bg-gray-50 transition text-xs space-y-1">
                    <p className="font-medium text-[#202124] leading-snug">{act.title}</p>
                    <p className="text-[10px] text-gray-400">{act.timestamp}</p>
                  </div>
                ))}
              </div>
              <div className="p-2 bg-gray-50 border-t border-gray-100 text-center">
                <button
                  onClick={() => {
                    navigate('dashboard');
                    setShowNotifications(false);
                  }}
                  className="text-xs font-semibold text-[#1A73E8] hover:underline"
                >
                  View Activity Feed on Dashboard →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-gray-200"></div>

        {/* Admin Avatar & Profile */}
        <div
          onClick={() => navigate('admin')}
          className="flex items-center gap-2.5 cursor-pointer p-1 rounded-lg hover:bg-[#F1F3F4] transition"
        >
          <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-xs ring-2 ring-[#1A73E8]/20">
            AD
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-bold text-[#202124] leading-tight">Admin User</span>
            <span className="text-[10px] text-gray-500">Super Admin</span>
          </div>
        </div>

        {/* Logout button */}
        <button
          onClick={logout}
          className="p-2 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition"
          title="Log out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
