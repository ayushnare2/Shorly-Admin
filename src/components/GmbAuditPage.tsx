import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Brain,
  Download,
  CheckCircle2,
  XCircle,
  FileText,
  TrendingUp,
  History,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

const mockVelocityData = [
  { week: 'W1', velocity: 4 },
  { week: 'W2', velocity: 7 },
  { week: 'W3', velocity: 5 },
  { week: 'W4', velocity: 9 },
  { week: 'W5', velocity: 12 },
];

export const GmbAuditPage: React.FC = () => {
  const { businesses, addToast } = useApp();

  const [selectedBizId, setSelectedBizId] = useState<string>(businesses[0]?.id || 'biz-101');

  const report = mockAuditReports[selectedBizId] || mockAuditReports['biz-101'];
  const currentBiz = businesses.find((b) => b.id === selectedBizId) || businesses[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-[#202124] tracking-tight">AI GMB Audit Engine</h1>
          <p className="text-sm text-gray-500 mt-1">
            Automated Google Business Profile diagnostic audit, category compliance, and review velocity signals.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Business Selector */}
          <select
            value={selectedBizId}
            onChange={(e) => setSelectedBizId(e.target.value)}
            className="bg-[#F1F3F4] text-xs font-bold px-3 py-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
          >
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => addToast(`PDF Audit Report generated for ${currentBiz.name}`, 'success')}
            className="px-4 py-2.5 bg-[#1A73E8] hover:bg-blue-700 text-white font-medium text-xs rounded-lg shadow transition flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF Report</span>
          </button>
        </div>
      </div>

      {/* Scores Row: Two Circular Visual Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Health Score Gauge */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-5">
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-gray-200"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-[#1A73E8]"
                strokeDasharray={`${report.healthScore}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute text-xl font-black text-[#202124]">{report.healthScore}%</span>
          </div>
          <div>
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Profile Health Score
            </div>
            <div className="text-sm font-bold text-[#202124] mt-1">GMB Accuracy Rating</div>
            <p className="text-xs text-gray-500 mt-0.5">Based on category and service completeness.</p>
          </div>
        </div>

        {/* SEO Score Gauge */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-5">
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-gray-200"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-emerald-500"
                strokeDasharray={`${report.seoScore}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute text-xl font-black text-[#202124]">{report.seoScore}%</span>
          </div>
          <div>
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Local SEO Ranking Score
            </div>
            <div className="text-sm font-bold text-[#202124] mt-1">Maps Pack Index</div>
            <p className="text-xs text-gray-500 mt-0.5">Calculated against neighborhood competitors.</p>
          </div>
        </div>

        {/* Review Velocity Mini Chart */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500 uppercase">
            <span>Weekly Review Velocity</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="h-24 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockVelocityData}>
                <XAxis dataKey="week" stroke="#9CA3AF" fontSize={10} />
                <YAxis stroke="#9CA3AF" fontSize={10} />
                <Tooltip />
                <Bar dataKey="velocity" fill="#1A73E8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Section: Audit Checklist + Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Audit Checklist Findings */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#202124] flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#1A73E8]" />
            <span>Audit Findings Checklist</span>
          </h2>

          <div className="space-y-2.5 text-xs">
            {report.findings.map((f) => (
              <div
                key={f.id}
                className="p-3 bg-[#F1F3F4] rounded-xl flex items-center justify-between gap-3 border"
              >
                <div className="flex items-center gap-2.5">
                  {f.status === 'passed' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                  )}
                  <span className="font-semibold text-[#202124]">{f.title}</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white text-gray-600 border shrink-0">
                  {f.category}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Actionable Recommendations (Merged) */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#202124] flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            <span>Actionable SEO Recommendations</span>
          </h2>

          <div className="space-y-3 text-xs">
            {report.recommendations.map((rec) => (
              <div key={rec.id} className="p-4 bg-gray-50 rounded-xl border space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#202124] text-sm">{rec.title}</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#1A73E8] text-white">
                    {rec.actionType}
                  </span>
                </div>
                <p className="text-gray-600 leading-relaxed">{rec.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit History Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-bold text-[#202124] flex items-center gap-2">
          <History className="w-5 h-5 text-[#1A73E8]" />
          <span>Historical Audit Log</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#F1F3F4] border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Audit Date</th>
                <th className="py-3 px-4">Health Score</th>
                <th className="py-3 px-4">SEO Ranking Score</th>
                <th className="py-3 px-4 text-right">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {report.history.map((item, idx) => (
                <tr key={idx} className="hover:bg-[#F1F3F4]/50 transition">
                  <td className="py-3 px-4 font-semibold text-[#202124]">{item.date}</td>
                  <td className="py-3 px-4 font-bold text-[#1A73E8]">{item.healthScore}%</td>
                  <td className="py-3 px-4 font-bold text-emerald-600">{item.seoScore}%</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => addToast(`Downloaded archive report for ${item.date}`, 'info')}
                      className="text-[#1A73E8] font-bold hover:underline"
                    >
                      Download →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
