import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Rocket,
  Sparkles,
  Copy,
  Check,
  FileText,
  Key,
  List,
  HelpCircle,
  Lightbulb,
} from 'lucide-react';

type ToolType = 'description' | 'keywords' | 'services' | 'faq' | 'suggestions';

const toolConfig: { id: ToolType; title: string; desc: string; icon: React.ElementType }[] = [
  {
    id: 'description',
    title: 'Business Description Generator',
    desc: 'Generate a 750-character keyword-optimized Google Business Profile bio.',
    icon: FileText,
  },
  {
    id: 'keywords',
    title: 'Keyword Generator',
    desc: 'Extract high-converting localized long-tail keywords for maps ranking.',
    icon: Key,
  },
  {
    id: 'services',
    title: 'Service Description Generator',
    desc: 'Craft structured service item copy with search attributes and pricing tags.',
    icon: List,
  },
  {
    id: 'faq',
    title: 'GMB FAQ Generator',
    desc: 'Generate top 5 local customer Q&A snippets with rich keyword answers.',
    icon: HelpCircle,
  },
  {
    id: 'suggestions',
    title: 'Local SEO Suggestions',
    desc: 'Get actionable ranking tips tailored to your neighborhood competitors.',
    icon: Lightbulb,
  },
];

const mockOutputs: Record<ToolType, string> = {
  description: `Welcome to Aroma Bistro & Cafe, Springfield's premier destination for artisan coffee, gourmet breakfast, and handcrafted lunch options. Located conveniently on Evergreen Terrace, we pride ourselves on serving locally roasted espresso beans, fresh sourdough sandwiches, and vegan pastries. Whether you're looking for a cozy coffee shop with fast Wi-Fi for remote work, or seeking corporate lunch catering services, Aroma Bistro provides exceptional hospitality. Stop by today or tap our NFC stand for quick daily specials!`,

  keywords: `1. best artisan coffee shop springfield il
2. quiet breakfast place with wifi near me
3. gourmet sandwich catering springfield
4. espresso bar and fresh bakery
5. top rated brunch restaurant evergreen terrace
6. local organic coffee roasters
7. vegan friendly breakfast cafe`,

  services: `• Specialty Espresso & Pour-Over: Hand-poured single-origin Guatemalan coffee brewed fresh to order ($4.50 - $6.00).
• Artisanal Sourdough Toast & Brunch: Topped with smashed avocado, poached eggs, heirloom tomatoes, and microgreens ($12.00 - $16.00).
• Corporate Lunch & Event Catering: Customized sandwich trays, organic salad bowls, and coffee carafes delivered directly to your office ($120.00+).`,

  faq: `Q1: Do you have free Wi-Fi and power outlets for remote workers?
A1: Yes! We offer high-speed 5G Wi-Fi and seating with dedicated power outlets throughout our main dining room.

Q2: What are your peak breakfast and brunch hours?
A2: Our busiest hours are 8:00 AM - 10:30 AM on weekdays and 9:00 AM - 1:30 PM on weekends.

Q3: Do you offer gluten-free and vegan bakery options daily?
A3: Absolutely! We bake fresh gluten-free muffins and vegan sourdough pastries every morning at 6:00 AM.`,

  suggestions: `1. Geotag Interior Photos: Upload 10+ geotagged photos of your espresso bar and seating area this week.
2. Complete Holiday Hours: Update explicit closing times for upcoming state holidays to avoid penalty in search algorithms.
3. Review Velocity Signal: Encourage 3+ NFC card taps per shift to maintain fresh weekly review signals versus local competitors.`,
};

export const SeoOptimizerPage: React.FC = () => {
  const { businesses, addToast } = useApp();

  const [selectedTool, setSelectedTool] = useState<ToolType>('description');
  const [selectedBizId, setSelectedBizId] = useState<string>(businesses[0]?.id || '');
  const [contextInput, setContextInput] = useState<string>('Artisan coffee, fresh brunch, cozy atmosphere');
  const [output, setOutput] = useState<string>(mockOutputs['description']);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const currentTool = toolConfig.find((t) => t.id === selectedTool)!;

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setOutput(mockOutputs[selectedTool]);
      setIsGenerating(false);
      addToast('SEO copy generated successfully!', 'success');
    }, 1000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    addToast('Copied output to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h1 className="text-2xl font-bold text-[#202124] tracking-tight">AI GMB SEO Optimizer</h1>
        <p className="text-sm text-gray-500 mt-1">
          Generate high-ranking Google Business Profile descriptions, keywords, FAQs, and service menus.
        </p>
      </div>

      {/* Tool Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {toolConfig.map((t) => {
          const Icon = t.icon;
          const isSelected = selectedTool === t.id;

          return (
            <button
              key={t.id}
              onClick={() => {
                setSelectedTool(t.id);
                setOutput(mockOutputs[t.id]);
              }}
              className={`p-4 rounded-xl border text-left transition space-y-2 cursor-pointer ${
                isSelected
                  ? 'bg-white border-[#1A73E8] ring-2 ring-[#1A73E8]/20 shadow-sm'
                  : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-[#F1F3F4]/50'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  isSelected ? 'bg-[#1A73E8] text-white' : 'bg-[#F1F3F4] text-gray-700'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="font-bold text-[#202124] text-xs leading-snug">{t.title}</div>
            </button>
          );
        })}
      </div>

      {/* Generator Form + Output Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-[#202124]">
            <Sparkles className="w-5 h-5 text-[#1A73E8]" />
            <span>{currentTool.title}</span>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">{currentTool.desc}</p>

          <div className="space-y-3.5 text-xs pt-2 border-t">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Select Client Profile</label>
              <select
                value={selectedBizId}
                onChange={(e) => setSelectedBizId(e.target.value)}
                className="w-full bg-[#F1F3F4] text-sm p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Context / Specific Focus Points
              </label>
              <textarea
                rows={4}
                value={contextInput}
                onChange={(e) => setContextInput(e.target.value)}
                placeholder="Describe specific products, seating, local neighborhood focus..."
                className="w-full bg-[#F1F3F4] p-3 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-3 bg-[#1A73E8] hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Generating AI SEO Copy...</span>
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4" />
                  <span>Generate Content</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Output Area (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#202124] uppercase tracking-wider">
                Generated Output
              </h3>
              <button
                onClick={handleCopy}
                className="px-3 py-1.5 bg-[#F1F3F4] hover:bg-gray-200 text-[#202124] font-semibold text-xs rounded-lg transition flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-gray-600" />
                    <span>Copy to Clipboard</span>
                  </>
                )}
              </button>
            </div>

            <textarea
              rows={11}
              value={output}
              onChange={(e) => setOutput(e.target.value)}
              className="w-full p-4 bg-[#F1F3F4] text-gray-900 text-xs font-mono leading-relaxed rounded-xl border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 text-xs text-[#1A73E8] flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Directly copy & paste into your client's Google Business Profile dashboard.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
