import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CircleDollarSign,
  Download,
  Filter,
  Search,
  FileCode,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';

export const PaymentsPage: React.FC = () => {
  const { payments, webhookLogs, businesses, selectedBusinessFilterId, addToast } = useApp();

  const [activeTab, setActiveTab] = useState<'transactions' | 'webhooks'>('transactions');
  const [search, setSearch] = useState('');
  const [bizFilter, setBizFilter] = useState<string>(selectedBusinessFilterId || 'All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const filteredPayments = payments.filter((p) => {
    const matchesSearch =
      p.businessName.toLowerCase().includes(search.toLowerCase()) ||
      p.transactionRef.toLowerCase().includes(search.toLowerCase());

    const matchesBiz = bizFilter === 'All' || p.businessId === bizFilter;
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;

    return matchesSearch && matchesBiz && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-[#202124] tracking-tight">Payments & Webhooks</h1>
          <p className="text-sm text-gray-500 mt-1">
            Audit gateway charges, Razorpay transaction payloads, and webhook event logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-[#F1F3F4] p-1 rounded-lg flex items-center gap-1">
            <button
              onClick={() => setActiveTab('transactions')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                activeTab === 'transactions'
                  ? 'bg-white text-[#1A73E8] shadow-xs'
                  : 'text-gray-600 hover:text-[#202124]'
              }`}
            >
              Transactions
            </button>
            <button
              onClick={() => setActiveTab('webhooks')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                activeTab === 'webhooks'
                  ? 'bg-white text-[#1A73E8] shadow-xs'
                  : 'text-gray-600 hover:text-[#202124]'
              }`}
            >
              Webhook Logs
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'transactions' && (
        <>
          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search transaction ID or business..."
                className="w-full bg-[#F1F3F4] text-sm pl-9 pr-4 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2.5 w-full md:w-auto text-xs">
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
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-[#F1F3F4] px-3 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none font-medium"
              >
                <option value="All">All Statuses</option>
                <option value="Success">Success</option>
                <option value="Failed">Failed</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>
          </div>

          {/* Full Transaction Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#F1F3F4] border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Date & Time</th>
                    <th className="py-3 px-4">Business</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Payment Gateway</th>
                    <th className="py-3 px-4">Transaction Ref</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredPayments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-gray-500">
                        No transaction entries found.
                      </td>
                    </tr>
                  ) : (
                    filteredPayments.map((p) => {
                      let statusBadge = (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Success ✓
                        </span>
                      );
                      if (p.status === 'Failed') {
                        statusBadge = (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">
                            Failed ✗
                          </span>
                        );
                      } else if (p.status === 'Refunded') {
                        statusBadge = (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-700">
                            Refunded
                          </span>
                        );
                      }

                      return (
                        <tr key={p.id} className="hover:bg-[#F1F3F4]/50 transition">
                          <td className="py-3.5 px-4 text-gray-500 font-mono text-[11px]">
                            {p.date}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-[#202124]">{p.businessName}</td>
                          <td className="py-3.5 px-4 font-black text-[#202124]">
                            ${p.amount.toFixed(2)} USD
                          </td>

                          {/* Gateway Badge (Razorpay Static) */}
                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#02042B] text-white font-bold text-[10px]">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#1A73E8]"></span>
                              <span>{p.gateway}</span>
                            </span>
                          </td>

                          <td className="py-3.5 px-4 font-mono text-[11px] text-gray-600">
                            {p.transactionRef}
                          </td>
                          <td className="py-3.5 px-4">{statusBadge}</td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() =>
                                addToast(`Downloaded receipt for ${p.transactionRef}`, 'success')
                              }
                              className="px-2.5 py-1 bg-[#F1F3F4] hover:bg-gray-200 text-[#202124] font-semibold rounded text-xs transition inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5 text-gray-600" />
                              <span>Receipt</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Webhook Logs Tab */}
      {activeTab === 'webhooks' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#202124] flex items-center gap-2">
                <FileCode className="w-5 h-5 text-[#1A73E8]" />
                <span>Simulated Gateway Webhook Event Logs</span>
              </h2>
              <p className="text-xs text-gray-500">
                Audits raw events received from Razorpay servers.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#F1F3F4] border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Event Type</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Payload Summary</th>
                  <th className="py-3 px-4 text-right">Gateway Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {webhookLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F1F3F4]/50 transition font-mono">
                    <td className="py-3.5 px-4 font-bold text-[#1A73E8]">{log.eventType}</td>
                    <td className="py-3.5 px-4 text-gray-500">{log.timestamp}</td>
                    <td className="py-3.5 px-4 text-gray-800 font-sans text-xs">
                      {log.payloadSummary}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {log.status === 'Success' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          200 OK
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">
                          500 ERR
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
