import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PageId } from '../types';
import {
  LayoutDashboard,
  Package,
  Building2,
  QrCode,
  Star,
  AlertOctagon,
  Bot,
  Rocket,
  Brain,
  CreditCard,
  CircleDollarSign,
  User,
  ChevronLeft,
  ChevronRight,
  Zap,
} from 'lucide-react';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'businesses', label: 'Businesses', icon: Building2 },
  { id: 'qr-nfc', label: 'QR & NFC', icon: QrCode },
  { id: 'review-funnel', label: 'Review Funnel', icon: Star },
  { id: 'feedback', label: 'Feedback', icon: AlertOctagon },
  { id: 'reputation', label: 'Reputation Automation', icon: Bot, badge: 'PRO' },
  { id: 'seo-optimizer', label: 'SEO Optimizer', icon: Rocket },
  { id: 'gmb-audit', label: 'GMB Audit', icon: Brain },
  { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
  { id: 'payments', label: 'Payments', icon: CircleDollarSign },
  { id: 'admin', label: 'Admin', icon: User },
];

export const Sidebar: React.FC = () => {
  const { activePage, navigate } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`relative bg-white border-r border-[#F1F3F4] flex flex-col transition-all duration-300 z-20 shrink-0 select-none ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#F1F3F4]">
        {!collapsed && (
          <div
            onClick={() => navigate('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-[#1A73E8] flex items-center justify-center text-white font-bold text-lg shadow-sm">
              S
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg text-[#202124] tracking-tight group-hover:text-[#1A73E8] transition">
                Shorly
              </span>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 -mt-1">
                AI Review SaaS
              </span>
            </div>
          </div>
        )}
        {collapsed && (
          <div
            onClick={() => navigate('dashboard')}
            className="w-8 h-8 rounded-lg bg-[#1A73E8] flex items-center justify-center text-white font-bold text-lg mx-auto cursor-pointer"
          >
            S
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-[#202124] hover:bg-[#F1F3F4] transition hidden md:flex"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 py-3 px-2 overflow-y-auto space-y-1 custom-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#1A73E8]/10 text-[#1A73E8] font-semibold'
                  : 'text-gray-600 hover:bg-[#F1F3F4] hover:text-[#202124]'
              }`}
            >
              <Icon
                className={`w-5 h-5 shrink-0 ${
                  isActive ? 'text-[#1A73E8]' : 'text-gray-500'
                }`}
              />
              {!collapsed && (
                <span className="truncate flex-1 text-left">{item.label}</span>
              )}
              {!collapsed && item.badge && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#1A73E8] text-white shrink-0">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Quick Upgrade Callout if collapsed=false */}
      {!collapsed && (
        <div className="p-3 m-2 rounded-xl bg-[#F1F3F4] border border-gray-200 text-xs text-[#202124] space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-[#1A73E8]">
            <Zap className="w-4 h-4 fill-[#1A73E8]" />
            <span>Shorly AI Engine</span>
          </div>
          <p className="text-gray-500 text-[11px] leading-relaxed">
            Auto-generate Google reviews & auto-reply with brand voice matching.
          </p>
        </div>
      )}
    </aside>
  );
};
