import React, { useState } from 'react';
import { Tag, Plus, Trash2, Check, AlertCircle, Info, Layers } from 'lucide-react';
import { CustomCategory } from '../types';
import { TAX_CATEGORIES } from '../lib/taxCategories';

interface CustomCategoriesManagerProps {
  customCategories: CustomCategory[];
  onAddCategory: (cat: Omit<CustomCategory, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
}

export const CustomCategoriesManager: React.FC<CustomCategoriesManagerProps> = ({
  customCategories,
  onAddCategory,
  onDeleteCategory,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [taxCode, setTaxCode] = useState('SCH-C-18');
  const [schedule, setSchedule] = useState('Schedule C');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('purple');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onAddCategory({
        name: name.trim(),
        taxCode: taxCode.trim() || 'SCH-C-18',
        schedule: schedule.trim() || 'Schedule C',
        description: description.trim() || 'User custom tax category',
        color,
        isCustom: true,
      });

      setName('');
      setDescription('');
      setIsAdding(false);
    } catch (err: any) {
      setError(err.message || 'Failed to create category');
    } finally {
      setIsSubmitting(false);
    }
  };

  const colorsList = [
    { name: 'purple', bg: 'bg-purple-100 text-purple-700 border-purple-200' },
    { name: 'blue', bg: 'bg-blue-100 text-blue-700 border-blue-200' },
    { name: 'emerald', bg: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    { name: 'amber', bg: 'bg-amber-100 text-amber-700 border-amber-200' },
    { name: 'indigo', bg: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
    { name: 'rose', bg: 'bg-rose-100 text-rose-700 border-rose-200' },
    { name: 'cyan', bg: 'bg-cyan-100 text-cyan-700 border-cyan-200' },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
            <Tag className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-800">Custom Categories Engine</h3>
            <p className="text-xs text-slate-500">
              Define custom business categories to supplement or override standard IRS Schedule C categories
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium px-4 py-2 rounded-xl transition-colors shadow-sm shadow-purple-200 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      {/* Add New Category Form */}
      {isAdding && (
        <form onSubmit={handleSubmit} className="p-5 rounded-2xl bg-purple-50/40 border border-purple-200 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-purple-800 uppercase tracking-wider">
              Create Custom Category
            </h4>
            <span className="text-[11px] text-purple-600 font-medium">Applies to OCR & Keyword Auto-Categorization</span>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. SaaS & AI Tools"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">IRS Tax Line / Code</label>
              <input
                type="text"
                placeholder="e.g. SCH-C-27a"
                value={taxCode}
                onChange={(e) => setTaxCode(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Color Tag Badge</label>
              <div className="flex items-center gap-1.5 pt-1">
                {colorsList.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColor(c.name)}
                    className={`w-6 h-6 rounded-full border cursor-pointer flex items-center justify-center transition-all ${c.bg} ${
                      color === c.name ? 'ring-2 ring-purple-600 ring-offset-1 scale-110' : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    {color === c.name && <Check className="w-3 h-3 text-slate-800" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2 md:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">Description / Tax Purpose Notes</label>
              <input
                type="text"
                placeholder="e.g. Developer subscriptions, cloud servers, AI API credits"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-medium shadow-sm cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Create Custom Category'}
            </button>
          </div>
        </form>
      )}

      {/* User Custom Categories List */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <Layers className="w-3.5 h-3.5" />
          <span>Active User-Defined Categories ({customCategories.length})</span>
        </h4>

        {customCategories.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs">
            No custom categories defined yet. Click "New Category" above to create custom category labels.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {customCategories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 flex items-start justify-between gap-3 hover:border-purple-200 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-slate-800">{cat.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-100 text-purple-700">
                      {cat.taxCode}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{cat.description}</p>
                </div>

                <button
                  onClick={() => onDeleteCategory(cat.id)}
                  className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer transition-colors"
                  title="Delete Category"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pre-built Default Standard Schedule C Reference Accordion */}
      <div className="border-t border-slate-100 pt-5 space-y-3">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Standard IRS Schedule C Categories Included ({TAX_CATEGORIES.length})
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
          {TAX_CATEGORIES.map((c) => (
            <div key={c.name} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/60 text-xs flex items-center justify-between">
              <span className="text-slate-700 font-medium truncate max-w-[170px]" title={c.name}>
                {c.name}
              </span>
              <span className="text-[10px] font-mono text-slate-400 font-semibold">{c.taxCode}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
