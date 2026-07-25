import React, { useState } from 'react';
import { 
  Sliders, 
  Plus, 
  Trash2, 
  Sparkles, 
  CheckCircle2, 
  Tag, 
  Search,
  ArrowRight,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { TaxRule, Transaction } from '../types';
import { TAX_CATEGORIES } from '../lib/taxCategories';

interface TaxRulesManagerProps {
  rules: TaxRule[];
  onCreateRule: (keyword: string, category: string, taxCode: string) => void;
  onDeleteRule: (ruleId: string) => void;
  onApplyRulesToStatement: () => void;
  transactionsCount: number;
}

export const TaxRulesManager: React.FC<TaxRulesManagerProps> = ({
  rules,
  onCreateRule,
  onDeleteRule,
  onApplyRulesToStatement,
  transactionsCount,
}) => {
  const [search, setSearch] = useState('');
  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(TAX_CATEGORIES[0].name);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;

    const catObj = TAX_CATEGORIES.find((c) => c.name === selectedCategory);
    const taxCode = catObj ? catObj.taxCode : 'SCH-C-18';

    onCreateRule(keyword.trim(), selectedCategory, taxCode);
    setKeyword('');
  };

  const filteredRules = rules.filter(
    (r) =>
      r.keyword.toLowerCase().includes(search.toLowerCase()) ||
      r.category.toLowerCase().includes(search.toLowerCase()) ||
      r.taxCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <Sliders className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800">Automated Tax Categorization Engine</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Configure automated vendor rules. Whenever a statement contains matching merchant text (e.g., "AWS", "Uber", "Stripe"), it will automatically assign the designated Schedule C tax code and category.
          </p>
        </div>

        <button
          onClick={onApplyRulesToStatement}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition-all shadow-md shadow-blue-200 cursor-pointer whitespace-nowrap"
        >
          <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
          <span>Apply Rules to Current Statement ({transactionsCount} items)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Create New Rule Form */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 h-fit shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Plus className="w-4 h-4 text-blue-600" />
            <h3 className="font-semibold text-slate-800 text-sm">Add Custom Keyword Rule</h3>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Vendor / Keyword Match
              </label>
              <input
                type="text"
                required
                placeholder="e.g. SLACK, GITHUB, UBER, STARBUCKS"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Case-insensitive matching string extracted from statement text.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Target IRS Tax Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
              >
                {TAX_CATEGORIES.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name} ({cat.taxCode})
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 text-xs space-y-1">
              <p className="font-semibold text-blue-700">Selected Schedule Code:</p>
              <p className="text-slate-800 font-mono">
                {TAX_CATEGORIES.find((c) => c.name === selectedCategory)?.taxCode}
              </p>
              <p className="text-[11px] text-slate-500">
                {TAX_CATEGORIES.find((c) => c.name === selectedCategory)?.description}
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs py-2.5 rounded-xl transition-colors shadow-sm shadow-blue-200 cursor-pointer"
            >
              Save Rule
            </button>
          </form>
        </div>

        {/* Right Column: Active Rules List */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-semibold text-slate-800 text-sm">Active Rules ({rules.length})</h3>
              <p className="text-xs text-slate-500">Manage pre-configured vendor keyword rules</p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search rules..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {filteredRules.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No categorization rules found matching "{search}".
              </div>
            ) : (
              filteredRules.map((rule) => (
                <div
                  key={rule.id}
                  className="bg-slate-50 hover:bg-blue-50/30 border border-slate-200/80 rounded-xl p-3.5 flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="px-2.5 py-1 bg-white text-blue-700 font-mono text-xs font-semibold rounded-md border border-slate-200 uppercase shadow-2xs">
                      {rule.keyword}
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <div>
                      <h4 className="text-xs font-semibold text-slate-800">{rule.category}</h4>
                      <span className="text-[10px] font-mono text-slate-500">IRS Code: {rule.taxCode}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-slate-400 hidden sm:inline">
                      Matched {rule.matchCount || 0} times
                    </span>
                    <button
                      onClick={() => onDeleteRule(rule.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      title="Delete rule"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
