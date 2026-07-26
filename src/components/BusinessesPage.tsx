import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Business } from '../types';
import {
  Building2,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Eye,
  Edit2,
  Trash2,
  ShieldAlert,
  X,
  ExternalLink,
  QrCode,
  Star,
  Tag,
  Upload,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

const mockScansHistory = [
  { day: 'Day 1', scans: 12 },
  { day: 'Day 5', scans: 28 },
  { day: 'Day 10', scans: 45 },
  { day: 'Day 15', scans: 78 },
  { day: 'Day 20', scans: 110 },
  { day: 'Day 25', scans: 142 },
  { day: 'Day 30', scans: 185 },
];

export const BusinessesPage: React.FC = () => {
  const {
    businesses,
    selectedBusinessFilterId,
    addBusiness,
    updateBusiness,
    toggleBusinessStatus,
    deleteBusiness,
    addToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [selectedBiz, setSelectedBiz] = useState<Business | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [bizToDelete, setBizToDelete] = useState<Business | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Restaurant & Dining');
  const [formGoogleLink, setFormGoogleLink] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formLogo, setFormLogo] = useState('https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=150&auto=format&fit=crop&q=80');
  const [formBrandVoice, setFormBrandVoice] = useState<'Friendly' | 'Professional' | 'Playful' | 'Formal'>('Friendly');
  const [formServicesInput, setFormServicesInput] = useState('Coffee, Pastries, Catering');
  const [formKeywordsInput, setFormKeywordsInput] = useState('best cafe, artisan coffee, brunch');

  // New Funnel Form Fields
  const [formFunnelSlug, setFormFunnelSlug] = useState('');
  const [formBrandAccentColor, setFormBrandAccentColor] = useState('#1A73E8');
  const [formFunnelServices, setFormFunnelServices] = useState<string[]>([]);
  const [formFunnelHighlights, setFormFunnelHighlights] = useState<string[]>([]);
  const [serviceTagInput, setServiceTagInput] = useState('');
  const [highlightTagInput, setHighlightTagInput] = useState('');

  // Select business if filtered from another page
  useEffect(() => {
    if (selectedBusinessFilterId) {
      const match = businesses.find((b) => b.id === selectedBusinessFilterId);
      if (match) setSelectedBiz(match);
    }
  }, [selectedBusinessFilterId, businesses]);

  const openCreateModal = () => {
    setFormName('');
    setFormCategory('Restaurant & Dining');
    setFormGoogleLink('https://g.page/r/example/review');
    setFormEmail('');
    setFormPhone('');
    setFormAddress('');
    setFormServicesInput('General Service, Support');
    setFormKeywordsInput('local service, top rated');
    setFormBrandVoice('Friendly');
    setFormFunnelSlug('');
    setFormBrandAccentColor('#1A73E8');
    setFormFunnelServices(['Hair Styling', 'Balayage & Coloring', 'Luxury Facials']);
    setFormFunnelHighlights(['Amazing Customer Service', 'Clean & Beautiful Ambience', 'Friendly Staff']);
    setServiceTagInput('');
    setHighlightTagInput('');
    setIsCreateOpen(true);
  };

  const openEditModal = (b: Business) => {
    setSelectedBiz(b);
    setFormName(b.name);
    setFormCategory(b.category);
    setFormGoogleLink(b.googleReviewLink);
    setFormEmail(b.contactEmail);
    setFormPhone(b.contactPhone);
    setFormAddress(b.address);
    setFormLogo(b.logo);
    setFormBrandVoice(b.brandVoice);
    setFormServicesInput(b.services.join(', '));
    setFormKeywordsInput(b.keywords.join(', '));
    setFormFunnelSlug(b.funnelSlug || b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
    setFormBrandAccentColor(b.brandAccentColor || '#1A73E8');
    setFormFunnelServices(b.funnelServiceOptions || ['Hair Styling', 'Balayage & Coloring']);
    setFormFunnelHighlights(b.funnelHighlightOptions || ['Amazing Customer Service', 'Clean Ambience']);
    setServiceTagInput('');
    setHighlightTagInput('');
    setIsEditOpen(true);
  };

  const handleNameChange = (val: string) => {
    setFormName(val);
    if (isCreateOpen) {
      const generatedSlug = val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      setFormFunnelSlug(generatedSlug);
    }
  };

  const addFunnelServiceTag = () => {
    if (serviceTagInput.trim() && !formFunnelServices.includes(serviceTagInput.trim())) {
      setFormFunnelServices([...formFunnelServices, serviceTagInput.trim()]);
      setServiceTagInput('');
    }
  };

  const removeFunnelServiceTag = (tag: string) => {
    setFormFunnelServices(formFunnelServices.filter((t) => t !== tag));
  };

  const addFunnelHighlightTag = () => {
    if (highlightTagInput.trim() && !formFunnelHighlights.includes(highlightTagInput.trim())) {
      setFormFunnelHighlights([...formFunnelHighlights, highlightTagInput.trim()]);
      setHighlightTagInput('');
    }
  };

  const removeFunnelHighlightTag = (tag: string) => {
    setFormFunnelHighlights(formFunnelHighlights.filter((t) => t !== tag));
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) return;

    const services = formServicesInput.split(',').map((s) => s.trim()).filter(Boolean);
    const keywords = formKeywordsInput.split(',').map((k) => k.trim()).filter(Boolean);
    const slug = formFunnelSlug.trim() || formName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    addBusiness({
      name: formName,
      logo: formLogo,
      category: formCategory,
      googleReviewLink: formGoogleLink,
      contactEmail: formEmail,
      contactPhone: formPhone,
      address: formAddress,
      services,
      keywords,
      brandVoice: formBrandVoice,
      subscriptionStatus: 'Active',
      status: 'Active',
      health: 'Good',
      funnelSlug: slug,
      brandAccentColor: formBrandAccentColor,
      funnelServiceOptions: formFunnelServices.length > 0 ? formFunnelServices : ['Primary Service'],
      funnelHighlightOptions: formFunnelHighlights.length > 0 ? formFunnelHighlights : ['Great Customer Service'],
    });

    setIsCreateOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBiz) return;

    const services = formServicesInput.split(',').map((s) => s.trim()).filter(Boolean);
    const keywords = formKeywordsInput.split(',').map((k) => k.trim()).filter(Boolean);
    const slug = formFunnelSlug.trim() || formName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    updateBusiness(selectedBiz.id, {
      name: formName,
      category: formCategory,
      googleReviewLink: formGoogleLink,
      contactEmail: formEmail,
      contactPhone: formPhone,
      address: formAddress,
      brandVoice: formBrandVoice,
      services,
      keywords,
      funnelSlug: slug,
      brandAccentColor: formBrandAccentColor,
      funnelServiceOptions: formFunnelServices,
      funnelHighlightOptions: formFunnelHighlights,
    });

    setIsEditOpen(false);
  };

  const handleLogoUploadMock = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const previewUrl = URL.createObjectURL(file);
      setFormLogo(previewUrl);
      addToast('Logo preview updated!', 'info');
    }
  };

  const filteredBusinesses = businesses.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-[#202124] tracking-tight">Business Accounts</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage local merchant profiles, brand voices, and review generation links.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="px-4 py-2 bg-[#1A73E8] hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow transition flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Business</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search business name or category..."
            className="w-full bg-[#F1F3F4] text-sm pl-9 pr-4 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Business Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#F1F3F4] border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Business Profile</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Subscription</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4">Brand Voice</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredBusinesses.map((biz) => {
                let subBadge = (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    Active
                  </span>
                );
                if (biz.subscriptionStatus === 'Trial') {
                  subBadge = (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                      Trial
                    </span>
                  );
                } else if (biz.subscriptionStatus === 'Expired') {
                  subBadge = (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">
                      Expired
                    </span>
                  );
                }

                return (
                  <tr key={biz.id} className="hover:bg-[#F1F3F4]/50 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={biz.logo}
                          alt={biz.name}
                          className="w-8 h-8 rounded-lg object-cover border border-gray-200 shrink-0"
                        />
                        <div>
                          <div className="font-bold text-[#202124]">{biz.name}</div>
                          <div className="text-[11px] text-gray-400">{biz.contactEmail}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-700 font-medium">{biz.category}</td>
                    <td className="py-3 px-4">{subBadge}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleBusinessStatus(biz.id)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition cursor-pointer ${
                          biz.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
                        }`}
                        title="Click to toggle status"
                      >
                        {biz.status} (Toggle)
                      </button>
                    </td>
                    <td className="py-3 px-4 text-gray-600 font-semibold">{biz.brandVoice}</td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => setSelectedBiz(biz)}
                        className="p-1.5 bg-[#F1F3F4] hover:bg-gray-200 text-[#1A73E8] rounded transition inline-flex items-center"
                        title="Inspect detail funnel"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(biz)}
                        className="p-1.5 bg-[#F1F3F4] hover:bg-gray-200 text-gray-700 rounded transition inline-flex items-center"
                        title="Edit business"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setBizToDelete(biz)}
                        className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded transition inline-flex items-center"
                        title="Delete business"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Business Detail View Modal (Funnel + Mini Chart) */}
      {selectedBiz && !isEditOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-gray-200 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={selectedBiz.logo}
                  alt={selectedBiz.name}
                  className="w-10 h-10 rounded-xl object-cover border"
                />
                <div>
                  <h3 className="text-xl font-bold text-[#202124]">{selectedBiz.name}</h3>
                  <a
                    href={selectedBiz.googleReviewLink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-[#1A73E8] hover:underline flex items-center gap-1"
                  >
                    <span>Google Review Link</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
              <button
                onClick={() => setSelectedBiz(null)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Visual Funnel */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Review Generation Funnel
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-center">
                <div className="bg-blue-50 border border-blue-200 p-3.5 rounded-xl space-y-1">
                  <QrCode className="w-5 h-5 text-[#1A73E8] mx-auto" />
                  <div className="text-2xl font-black text-[#202124]">{selectedBiz.qrScans}</div>
                  <div className="text-xs font-medium text-gray-600">NFC/QR Scans</div>
                </div>

                <div className="bg-purple-50 border border-purple-200 p-3.5 rounded-xl space-y-1">
                  <Star className="w-5 h-5 text-purple-600 mx-auto" />
                  <div className="text-2xl font-black text-[#202124]">
                    {selectedBiz.reviewsGenerated}
                  </div>
                  <div className="text-xs font-medium text-gray-600">AI Reviews Drafted</div>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl space-y-1">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto" />
                  <div className="text-2xl font-black text-[#202124]">
                    {selectedBiz.googleReviewsPosted}
                  </div>
                  <div className="text-xs font-medium text-gray-600">Posted to Google</div>
                </div>
              </div>
            </div>

            {/* Analytics Chart */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                30-Day Tap & Scan Trend
              </h4>
              <div className="h-44 w-full bg-gray-50 p-2 rounded-xl border">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mockScansHistory}>
                    <XAxis dataKey="day" stroke="#9CA3AF" fontSize={10} />
                    <YAxis stroke="#9CA3AF" fontSize={10} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="scans"
                      stroke="#1A73E8"
                      fill="#1A73E8"
                      fillOpacity={0.2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Tags & Voice */}
            <div className="grid grid-cols-2 gap-4 text-xs bg-[#F1F3F4] p-3.5 rounded-xl">
              <div>
                <span className="text-gray-400 font-semibold uppercase text-[10px]">Services</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedBiz.services.map((s, idx) => (
                    <span key={idx} className="bg-white px-2 py-0.5 rounded text-gray-700 border">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-gray-400 font-semibold uppercase text-[10px]">SEO Keywords</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedBiz.keywords.map((k, idx) => (
                    <span key={idx} className="bg-white px-2 py-0.5 rounded text-gray-700 border">
                      #{k}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Business Form Modal */}
      {(isCreateOpen || isEditOpen) && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-[#202124]">
                {isCreateOpen ? 'Create Business Account' : 'Edit Business Account'}
              </h3>
              <button
                onClick={() => {
                  setIsCreateOpen(false);
                  setIsEditOpen(false);
                }}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={isCreateOpen ? handleCreateSubmit : handleEditSubmit}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Business Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Aroma Bistro & Cafe"
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Funnel Slug & Brand Accent Color */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Funnel Slug (Public URL)
                  </label>
                  <div className="flex items-center bg-white rounded-lg border border-gray-300 overflow-hidden">
                    <span className="text-[11px] text-gray-400 pl-2.5 pr-1 font-mono select-none">
                      /f/
                    </span>
                    <input
                      type="text"
                      required
                      value={formFunnelSlug}
                      onChange={(e) => setFormFunnelSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      placeholder="aroma-bistro-cafe"
                      className="w-full text-xs p-2 focus:outline-none font-medium text-gray-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Brand Accent Color (Public Funnel)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={formBrandAccentColor}
                      onChange={(e) => setFormBrandAccentColor(e.target.value)}
                      className="w-9 h-9 p-0.5 rounded-lg border border-gray-300 cursor-pointer bg-white"
                    />
                    <input
                      type="text"
                      value={formBrandAccentColor}
                      onChange={(e) => setFormBrandAccentColor(e.target.value)}
                      className="w-full bg-white text-xs p-2 rounded-lg border border-gray-300 focus:outline-none font-mono font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Tag Input for Funnel Service Options */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                <label className="block font-semibold text-gray-700">
                  Funnel Service Options (Customer Selectable)
                </label>
                <div className="flex flex-wrap gap-1.5 mb-1">
                  {formFunnelServices.map((tag, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 bg-white text-gray-800 text-[11px] font-semibold px-2.5 py-1 rounded-full border border-gray-300 shadow-2xs"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => removeFunnelServiceTag(tag)}
                        className="text-gray-400 hover:text-red-500 transition"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={serviceTagInput}
                    onChange={(e) => setServiceTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addFunnelServiceTag();
                      }
                    }}
                    placeholder="Type service option (e.g. Hair Styling) & press Enter"
                    className="flex-1 bg-white p-2 rounded-lg border border-gray-300 text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addFunnelServiceTag}
                    className="px-3 py-1.5 bg-[#1A73E8] text-white font-medium text-xs rounded-lg hover:bg-blue-700"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Tag Input for Funnel Highlight Options */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                <label className="block font-semibold text-gray-700">
                  Funnel Highlight Options ("What customers liked most")
                </label>
                <div className="flex flex-wrap gap-1.5 mb-1">
                  {formFunnelHighlights.map((tag, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 bg-white text-gray-800 text-[11px] font-semibold px-2.5 py-1 rounded-full border border-gray-300 shadow-2xs"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => removeFunnelHighlightTag(tag)}
                        className="text-gray-400 hover:text-red-500 transition"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={highlightTagInput}
                    onChange={(e) => setHighlightTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addFunnelHighlightTag();
                      }
                    }}
                    placeholder="Type highlight option (e.g. Friendly Staff) & press Enter"
                    className="flex-1 bg-white p-2 rounded-lg border border-gray-300 text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addFunnelHighlightTag}
                    className="px-3 py-1.5 bg-[#1A73E8] text-white font-medium text-xs rounded-lg hover:bg-blue-700"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Logo Upload (Mock Picker)
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={formLogo}
                    alt="Logo preview"
                    className="w-10 h-10 rounded-lg object-cover border"
                  />
                  <label className="cursor-pointer px-3 py-1.5 bg-[#F1F3F4] hover:bg-gray-200 text-gray-700 font-semibold rounded-lg flex items-center gap-1.5 border border-gray-300">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose File</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUploadMock}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                  >
                    <option value="Restaurant & Dining">Restaurant & Dining</option>
                    <option value="Healthcare & Dental">Healthcare & Dental</option>
                    <option value="Beauty & Salon">Beauty & Salon</option>
                    <option value="Legal Services">Legal Services</option>
                    <option value="Fitness & Gym">Fitness & Gym</option>
                    <option value="Auto Care">Auto Care</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Brand Voice</label>
                  <select
                    value={formBrandVoice}
                    onChange={(e) =>
                      setFormBrandVoice(
                        e.target.value as 'Friendly' | 'Professional' | 'Playful' | 'Formal'
                      )
                    }
                    className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                  >
                    <option value="Friendly">Friendly</option>
                    <option value="Professional">Professional</option>
                    <option value="Playful">Playful</option>
                    <option value="Formal">Formal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Google Review Direct Link
                </label>
                <input
                  type="url"
                  required
                  value={formGoogleLink}
                  onChange={(e) => setFormGoogleLink(e.target.value)}
                  placeholder="https://g.page/r/your-place-id/review"
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Services Offered (comma separated)
                </label>
                <input
                  type="text"
                  value={formServicesInput}
                  onChange={(e) => setFormServicesInput(e.target.value)}
                  placeholder="Coffee, Pastries, Catering"
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Keywords for AI Generation (comma separated)
                </label>
                <input
                  type="text"
                  value={formKeywordsInput}
                  onChange={(e) => setFormKeywordsInput(e.target.value)}
                  placeholder="best cafe, artisan coffee"
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setIsEditOpen(false);
                  }}
                  className="px-4 py-2 bg-[#F1F3F4] text-gray-700 font-semibold rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1A73E8] text-white font-semibold rounded-lg hover:bg-blue-700 shadow"
                >
                  {isCreateOpen ? 'Create Account' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {bizToDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-200 space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <ShieldAlert className="w-8 h-8" />
              <h3 className="text-lg font-bold">Delete Business?</h3>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Are you sure you want to delete <strong className="text-[#202124]">{bizToDelete.name}</strong>? This action will remove all linked QR codes and review metrics from local state.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                onClick={() => setBizToDelete(null)}
                className="px-4 py-2 bg-[#F1F3F4] text-gray-700 font-semibold rounded-lg hover:bg-gray-200 text-xs"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteBusiness(bizToDelete.id);
                  setBizToDelete(null);
                }}
                className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 text-xs shadow"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
