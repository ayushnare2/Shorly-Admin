import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Bot,
  Globe,
  CheckCircle2,
  RefreshCw,
  Send,
  Trash2,
  Edit2,
  Sparkles,
  Zap,
  Settings,
  History,
  AlertCircle,
  Save,
} from 'lucide-react';

export const ReputationAutomationPage: React.FC = () => {
  const {
    reputationReplies,
    businesses,
    publishReputationReply,
    discardReputationReply,
    retryReputationReply,
    addToast,
  } = useApp();

  const [isConnectedGMB, setIsConnectedGMB] = useState(true);
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editedText, setEditedText] = useState('');

  // Settings
  const [aiTone, setAiTone] = useState('Friendly & Empathetic');
  const [multiLanguageEnabled, setMultiLanguageEnabled] = useState(true);

  const pendingReplies = reputationReplies.filter((r) => r.status === 'Pending');
  const historyReplies = reputationReplies.filter((r) => r.status !== 'Pending');

  const handleStartEdit = (id: string, text: string) => {
    setEditingReplyId(id);
    setEditedText(text);
  };

  const handleSaveEditAndPublish = (id: string) => {
    publishReputationReply(id, editedText);
    setEditingReplyId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#202124] tracking-tight">
              AI Reputation Automation
            </h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-[#1A73E8] text-white">
              PRO FEATURE
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Auto-generate and auto-publish personalized Google review replies based on client brand voice.
          </p>
        </div>

        {/* Connect Google Business Profile Placeholder */}
        <button
          onClick={() => {
            setIsConnectedGMB(!isConnectedGMB);
            addToast(
              !isConnectedGMB
                ? 'Connected Google Business Profile!'
                : 'Disconnected Google Business Profile.',
              'info'
            );
          }}
          className={`px-4 py-2.5 rounded-lg font-semibold text-xs transition flex items-center gap-2 cursor-pointer ${
            isConnectedGMB
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
              : 'bg-[#1A73E8] text-white hover:bg-blue-700 shadow'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>
            {isConnectedGMB ? 'Connected as Aroma Bistro & Cafe ✓' : 'Connect Google Business Profile'}
          </span>
        </button>
      </div>

      {/* Usage Progress & Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500 uppercase">
            <span>Monthly AI Replies Quota</span>
            <Zap className="w-4 h-4 text-[#1A73E8]" />
          </div>
          <div className="text-2xl font-black text-[#202124]">42 / 100 Used</div>
          <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
            <div className="bg-[#1A73E8] h-full w-[42%]" />
          </div>
          <p className="text-[11px] text-gray-400">Resets on 1st of next month</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500 uppercase">
            <span>Pending Approvals</span>
            <Bot className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-[#202124]">{pendingReplies.length}</div>
          <p className="text-[11px] text-amber-600 font-medium">Ready for review & dispatch</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500 uppercase">
            <span>Auto-Response Rate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-[#202124]">98.4%</div>
          <p className="text-[11px] text-gray-400">Average response time: 4 minutes</p>
        </div>
      </div>

      {/* Main Grid: Pending Reviews + Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Reviews Needing Replies (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
          <h2 className="text-base font-bold text-[#202124] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#1A73E8]" />
            <span>Pending Reviews Requiring Reply Approval</span>
          </h2>

          {pendingReplies.length === 0 ? (
            <div className="p-8 text-center bg-gray-50 rounded-xl border text-sm text-gray-500">
              All incoming reviews have been replied to!
            </div>
          ) : (
            <div className="space-y-4">
              {pendingReplies.map((item) => (
                <div key={item.id} className="p-4 bg-[#F1F3F4] rounded-xl border space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-bold text-[#202124] text-sm">{item.businessName}</span>
                      <p className="text-xs text-gray-600 mt-0.5">
                        Customer: <strong>{item.customerName}</strong> ({item.rating}★)
                      </p>
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono">{item.date}</span>
                  </div>

                  <div className="p-3 bg-white rounded-lg border text-xs text-gray-800 italic">
                    "{item.reviewText}"
                  </div>

                  {/* AI Drafted Reply */}
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase font-bold text-[#1A73E8] flex items-center gap-1">
                      <Bot className="w-3.5 h-3.5" />
                      <span>AI Drafted Response ({aiTone})</span>
                    </div>

                    {editingReplyId === item.id ? (
                      <div className="space-y-2">
                        <textarea
                          rows={3}
                          value={editedText}
                          onChange={(e) => setEditedText(e.target.value)}
                          className="w-full bg-white p-2.5 text-xs rounded-lg border-2 border-[#1A73E8] focus:outline-none"
                        />
                        <button
                          onClick={() => handleSaveEditAndPublish(item.id)}
                          className="px-3 py-1.5 bg-[#1A73E8] text-white font-bold text-xs rounded-lg hover:bg-blue-700 flex items-center gap-1 cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save & Publish Now</span>
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-900 font-medium leading-relaxed bg-blue-50/50 p-2.5 rounded-lg border border-blue-100">
                        {item.aiDraftedReply}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  {editingReplyId !== item.id && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => publishReputationReply(item.id)}
                        className="px-3 py-1.5 bg-[#1A73E8] hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow transition flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Publish to Google</span>
                      </button>

                      <button
                        onClick={() => handleStartEdit(item.id, item.aiDraftedReply)}
                        className="px-3 py-1.5 bg-white hover:bg-gray-100 text-gray-700 font-semibold text-xs rounded-lg border transition flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-gray-500" />
                        <span>Edit Reply</span>
                      </button>

                      <button
                        onClick={() => discardReputationReply(item.id)}
                        className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-xs rounded-lg transition flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Discard</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Panel: Settings Panel */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
          <h2 className="text-base font-bold text-[#202124] flex items-center gap-2">
            <Settings className="w-5 h-5 text-gray-600" />
            <span>Automation Settings</span>
          </h2>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">AI Response Tone</label>
              <select
                value={aiTone}
                onChange={(e) => {
                  setAiTone(e.target.value);
                  addToast('AI tone preference updated.', 'info');
                }}
                className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
              >
                <option value="Friendly & Empathetic">Friendly & Empathetic</option>
                <option value="Strictly Professional">Strictly Professional</option>
                <option value="Casual & Enthusiastic">Casual & Enthusiastic</option>
                <option value="Formal & Executive">Formal & Executive</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Linked Business Brand Voice
              </label>
              <div className="p-2.5 bg-[#F1F3F4] rounded-lg text-gray-700 font-semibold border">
                Inherits from selected business profile setting
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border">
              <div>
                <div className="font-bold text-[#202124]">Multi-Language Auto Detect</div>
                <div className="text-[10px] text-gray-500">Auto-reply in customer's language</div>
              </div>

              <input
                type="checkbox"
                checked={multiLanguageEnabled}
                onChange={(e) => {
                  setMultiLanguageEnabled(e.target.checked);
                  addToast('Multi-language toggle updated.', 'info');
                }}
                className="w-4 h-4 accent-[#1A73E8] cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Reply History Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-bold text-[#202124] flex items-center gap-2">
          <History className="w-5 h-5 text-[#1A73E8]" />
          <span>Reply History & Dispatch Log</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#F1F3F4] border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Business</th>
                <th className="py-3 px-4">Customer Review</th>
                <th className="py-3 px-4">Reply Sent</th>
                <th className="py-3 px-4">Dispatch Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {historyReplies.map((r) => (
                <tr key={r.id} className="hover:bg-[#F1F3F4]/50 transition">
                  <td className="py-3.5 px-4 font-bold text-[#202124]">{r.businessName}</td>
                  <td className="py-3.5 px-4 text-gray-600 max-w-xs truncate">{r.reviewText}</td>
                  <td className="py-3.5 px-4 text-gray-800 font-medium max-w-xs truncate">
                    {r.aiDraftedReply}
                  </td>
                  <td className="py-3.5 px-4">
                    {r.status === 'Published' ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Published ✓
                      </span>
                    ) : r.status === 'Failed' ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">
                        Failed
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-600">
                        Discarded
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {r.status === 'Failed' && (
                      <button
                        onClick={() => retryReputationReply(r.id)}
                        className="px-2.5 py-1 bg-[#1A73E8] hover:bg-blue-700 text-white font-semibold rounded text-xs transition inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Retry</span>
                      </button>
                    )}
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
