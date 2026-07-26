import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { QRCodeItem } from '../types';
import QRCode from 'qrcode';
import {
  QrCode,
  Plus,
  Download,
  Edit2,
  CheckCircle,
  XCircle,
  Search,
  ExternalLink,
  BarChart3,
  ListFilter,
  Layers,
  Save,
  X,
  Smartphone,
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const mockAnalyticsTrend = [
  { date: 'Jul 1', scans: 45, taps: 28 },
  { date: 'Jul 5', scans: 80, taps: 52 },
  { date: 'Jul 10', scans: 140, taps: 95 },
  { date: 'Jul 15', scans: 210, taps: 130 },
  { date: 'Jul 20', scans: 320, taps: 190 },
  { date: 'Jul 25', scans: 410, taps: 260 },
];

export const QRNfcPage: React.FC = () => {
  const { qrcodes, businesses, addQRCode, toggleQRCodeStatus, updateQRCodeUrl, addToast } = useApp();

  const [activeTab, setActiveTab] = useState<'manager' | 'analytics'>('manager');
  const [search, setSearch] = useState('');
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editUrlValue, setEditUrlValue] = useState('');

  // Generator form
  const [genBizId, setGenBizId] = useState<string>(businesses[0]?.id || '');
  const [genCodeType, setGenCodeType] = useState<'NFC' | 'QR' | 'Combo'>('Combo');
  const [genDestUrl, setGenDestUrl] = useState<string>('https://shorly.app/review/my-business');
  const [previewQrDataUrl, setPreviewQrDataUrl] = useState<string>('');

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Generate client-side QR preview whenever destination URL changes
  useEffect(() => {
    if (genDestUrl) {
      QRCode.toDataURL(genDestUrl, { width: 200, margin: 2 }, (err, url) => {
        if (!err && url) {
          setPreviewQrDataUrl(url);
        }
      });
    }
  }, [genDestUrl]);

  const handleGenerateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetBiz = businesses.find((b) => b.id === genBizId);
    if (!targetBiz) return;

    addQRCode({
      businessId: targetBiz.id,
      businessName: targetBiz.name,
      codeType: genCodeType,
      destinationUrl: genDestUrl,
      status: 'Enabled',
    });

    setIsGenerateOpen(false);
  };

  const handleStartEdit = (qr: QRCodeItem) => {
    setEditingId(qr.id);
    setEditUrlValue(qr.destinationUrl);
  };

  const handleSaveEdit = (id: string) => {
    updateQRCodeUrl(id, editUrlValue);
    setEditingId(null);
  };

  const downloadQR = (url: string, businessName: string, format: 'PNG' | 'SVG') => {
    QRCode.toDataURL(url, { width: 400, margin: 2 }, (err, dataUrl) => {
      if (err || !dataUrl) return;
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `${businessName.toLowerCase().replace(/\s+/g, '_')}_qr.${format.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast(`Downloaded QR Code (${format})`, 'success');
    });
  };

  const filteredQRs = qrcodes.filter(
    (q) =>
      q.businessName.toLowerCase().includes(search.toLowerCase()) ||
      q.destinationUrl.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-[#202124] tracking-tight">QR & NFC Tag Manager</h1>
          <p className="text-sm text-gray-500 mt-1">
            Program physical standees, NFC desktop cards, and track digital review tap counters.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-[#F1F3F4] p-1 rounded-lg flex items-center gap-1">
            <button
              onClick={() => setActiveTab('manager')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                activeTab === 'manager'
                  ? 'bg-white text-[#1A73E8] shadow-xs'
                  : 'text-gray-600 hover:text-[#202124]'
              }`}
            >
              Code Directory
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-white text-[#1A73E8] shadow-xs'
                  : 'text-gray-600 hover:text-[#202124]'
              }`}
            >
              Scan Trends
            </button>
          </div>

          <button
            onClick={() => setIsGenerateOpen(true)}
            className="px-4 py-2 bg-[#1A73E8] hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow transition flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Code</span>
          </button>
        </div>
      </div>

      {activeTab === 'manager' && (
        <>
          {/* Search */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="relative w-full max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by business name or URL..."
                className="w-full bg-[#F1F3F4] text-sm pl-9 pr-4 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredQRs.map((qr) => (
              <div
                key={qr.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4 flex flex-col justify-between hover:border-[#1A73E8]/40 transition"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#1A73E8]/10 text-[#1A73E8]">
                      {qr.codeType}
                    </span>
                    <h3 className="font-bold text-[#202124] text-base mt-1">{qr.businessName}</h3>
                  </div>

                  <button
                    onClick={() => toggleQRCodeStatus(qr.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition cursor-pointer ${
                      qr.status === 'Enabled'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {qr.status}
                  </button>
                </div>

                {/* Inline Edit Destination URL */}
                <div className="space-y-1 bg-[#F1F3F4] p-3 rounded-lg border text-xs">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Destination URL</div>
                  {editingId === qr.id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="url"
                        value={editUrlValue}
                        onChange={(e) => setEditUrlValue(e.target.value)}
                        className="w-full bg-white px-2 py-1 rounded text-xs border border-[#1A73E8] focus:outline-none"
                      />
                      <button
                        onClick={() => handleSaveEdit(qr.id)}
                        className="p-1.5 bg-[#1A73E8] text-white rounded hover:bg-blue-700 shrink-0"
                      >
                        <Save className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-gray-700 truncate">{qr.destinationUrl}</span>
                      <button
                        onClick={() => handleStartEdit(qr)}
                        className="text-[#1A73E8] hover:underline p-1 shrink-0"
                        title="Update link"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Stat Counters: Two separate mini-cards */}
                <div className="grid grid-cols-2 gap-2 text-center text-xs">
                  <div className="p-2.5 bg-gray-50 rounded-lg border">
                    <div className="text-lg font-black text-[#202124]">{qr.scanCount}</div>
                    <div className="text-[10px] text-gray-500 font-medium">QR Scans</div>
                  </div>
                  <div className="p-2.5 bg-gray-50 rounded-lg border">
                    <div className="text-lg font-black text-[#1A73E8]">{qr.tapCount}</div>
                    <div className="text-[10px] text-gray-500 font-medium">NFC Taps</div>
                  </div>
                </div>

                {/* Download Actions */}
                <div className="flex items-center gap-2 pt-2 border-t">
                  <button
                    onClick={() => downloadQR(qr.destinationUrl, qr.businessName, 'PNG')}
                    className="flex-1 py-1.5 bg-[#F1F3F4] hover:bg-gray-200 text-[#202124] font-semibold text-xs rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-gray-600" />
                    <span>PNG</span>
                  </button>
                  <button
                    onClick={() => downloadQR(qr.destinationUrl, qr.businessName, 'SVG')}
                    className="flex-1 py-1.5 bg-[#F1F3F4] hover:bg-gray-200 text-[#202124] font-semibold text-xs rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-gray-600" />
                    <span>SVG</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#202124]">Scan vs NFC Tap Growth Trends</h2>
              <p className="text-xs text-gray-500">
                Aggregated daily interaction volume across all registered client hardware.
              </p>
            </div>
          </div>

          <div className="h-72 w-full bg-gray-50 p-4 rounded-xl border">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockAnalyticsTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="date" stroke="#6B7280" fontSize={11} />
                <YAxis stroke="#6B7280" fontSize={11} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="scans"
                  name="QR Camera Scans"
                  stroke="#1A73E8"
                  strokeWidth={3}
                />
                <Line
                  type="monotone"
                  dataKey="taps"
                  name="NFC Chip Taps"
                  stroke="#10B981"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Generate New QR Modal */}
      {isGenerateOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-[#202124] flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[#1A73E8]" />
                <span>Generate New QR/NFC</span>
              </h3>
              <button
                onClick={() => setIsGenerateOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Select Business</label>
                <select
                  value={genBizId}
                  onChange={(e) => {
                    const bId = e.target.value;
                    setGenBizId(bId);
                    const b = businesses.find((x) => x.id === bId);
                    if (b) setGenDestUrl(b.googleReviewLink);
                  }}
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                >
                  {businesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Code Type</label>
                <select
                  value={genCodeType}
                  onChange={(e) => setGenCodeType(e.target.value as 'NFC' | 'QR' | 'Combo')}
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                >
                  <option value="Combo">Combo Kit (NFC + QR)</option>
                  <option value="NFC">NFC Smart Card Only</option>
                  <option value="QR">Acrylic Standee QR Only</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Destination URL</label>
                <input
                  type="url"
                  required
                  value={genDestUrl}
                  onChange={(e) => setGenDestUrl(e.target.value)}
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Rendered Canvas Preview */}
              <div className="flex flex-col items-center justify-center p-3 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                {previewQrDataUrl ? (
                  <img src={previewQrDataUrl} alt="QR Preview" className="w-32 h-32 rounded border" />
                ) : (
                  <div className="w-32 h-32 bg-gray-200 animate-pulse rounded" />
                )}
                <span className="text-[10px] text-gray-400 mt-1">Live Client Preview</span>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setIsGenerateOpen(false)}
                  className="px-4 py-2 bg-[#F1F3F4] text-gray-700 font-semibold rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1A73E8] text-white font-semibold rounded-lg hover:bg-blue-700 shadow"
                >
                  Save & Register Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
