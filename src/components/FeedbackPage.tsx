import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PriorityLevel } from '../types';
import {
  AlertOctagon,
  Search,
  Download,
  Archive,
  Star,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  MessageSquare,
  Mail,
} from 'lucide-react';

export const FeedbackPage: React.FC = () => {
  const { feedbacks, businesses, archiveFeedback, addToast } = useApp();

  const [search, setSearch] = useState('');
  const [bizFilter, setBizFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('New');

  const filteredFeedbacks = feedbacks.filter((f) => {
    const matchesSearch =
      f.businessName.toLowerCase().includes(search.toLowerCase()) ||
      f.comment.toLowerCase().includes(search.toLowerCase()) ||
      f.customerName.toLowerCase().includes(search.toLowerCase());

    const matchesBiz = bizFilter === 'All' || f.businessId === bizFilter;
    const matchesPriority = priorityFilter === 'All' || f.priority === priorityFilter;
    const matchesStatus = statusFilter === 'All' || f.status === statusFilter;

    return matchesSearch && matchesBiz && matchesPriority && matchesStatus;
  });

  const exportCSV = () => {
    const headers = ['Business', 'Customer', 'Rating', 'Priority', 'Comment', 'Date', 'Status'];
    const rows = filteredFeedbacks.map((f) => [
      `"${f.businessName}"`,
      `"${f.customerName}"`,
      f.rating,
      f.priority,
      `"${f.comment.replace(/"/g, '""')}"`,
      f.date,
      f.status,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.href = encodedUri;
    link.download = `private_feedbacks_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('Feedbacks exported to CSV!', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#202124] tracking-tight">
              Private Feedback Center
            </h1>
            {/* Live Pulsing Dot */}
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-xs border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Updates</span>
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Intercept 1-3 star negative reviews before they hit Google. Intercepted directly from NFC taps.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="px-4 py-2 bg-[#F1F3F4] hover:bg-gray-200 text-[#202124] font-medium text-sm rounded-lg transition flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-gray-600" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search feedback comment or client..."
            className="w-full bg-[#F1F3F4] text-sm pl-9 pr-4 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto text-xs">
          <select
            value={bizFilter}
            onChange={(e) => setBizFilter(e.target.value)}
            className="bg-[#F1F3F4] px-3 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none font-medium"
          >
            <option value="All">All Businesses</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-[#F1F3F4] px-3 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none font-medium"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#F1F3F4] px-3 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none font-medium"
          >
            <option value="All">All Statuses</option>
            <option value="New">Status: New</option>
            <option value="Archived">Status: Archived</option>
          </select>
        </div>
      </div>

      {/* Feedback Table / List */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#F1F3F4] border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Business</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Feedback Comment</th>
                <th className="py-3 px-4">Customer Contact</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Alert Dispatches</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredFeedbacks.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-gray-500">
                    No feedback entries match your filters.
                  </td>
                </tr>
              ) : (
                filteredFeedbacks.map((f) => {
                  let priorityBadge = (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">
                      High
                    </span>
                  );
                  if (f.priority === 'Medium') {
                    priorityBadge = (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                        Medium
                      </span>
                    );
                  } else if (f.priority === 'Low') {
                    priorityBadge = (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-700">
                        Low
                      </span>
                    );
                  }

                  return (
                    <tr key={f.id} className="hover:bg-[#F1F3F4]/50 transition">
                      <td className="py-3.5 px-4 font-bold text-[#202124]">{f.businessName}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-0.5 text-amber-500 font-bold">
                          {Array.from({ length: f.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                          ))}
                          <span className="ml-1 text-xs text-gray-700">({f.rating}★)</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="text-gray-800 leading-snug">{f.comment}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-gray-800">{f.customerName}</div>
                        <div className="text-[11px] text-gray-400">{f.customerContact}</div>
                      </td>
                      <td className="py-3.5 px-4">{priorityBadge}</td>

                      {/* Dispatches column: WhatsApp + Email status icons */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1 text-[11px]" title="WhatsApp alert">
                            <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                            {f.whatsappStatus === 'sent' ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            ) : f.whatsappStatus === 'failed' ? (
                              <XCircle className="w-3.5 h-3.5 text-red-500" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 text-amber-500" />
                            )}
                          </div>

                          <div className="flex items-center gap-1 text-[11px]" title="Email alert">
                            <Mail className="w-3.5 h-3.5 text-blue-600" />
                            {f.emailStatus === 'sent' ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            ) : f.emailStatus === 'failed' ? (
                              <XCircle className="w-3.5 h-3.5 text-red-500" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 text-amber-500" />
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-gray-400 text-[11px]">{f.date}</td>
                      <td className="py-3.5 px-4 text-right">
                        {f.status === 'New' ? (
                          <button
                            onClick={() => archiveFeedback(f.id)}
                            className="px-2.5 py-1 bg-[#F1F3F4] hover:bg-gray-200 text-gray-700 font-semibold rounded text-xs transition inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Archive className="w-3.5 h-3.5" />
                            <span>Archive</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-gray-400 font-semibold italic">
                            Archived
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            </table>
          </div>
        </div>
      </div>
  );
};
