import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  CheckCircle2, 
  Edit3, 
  Plus, 
  Trash2, 
  Tag, 
  Check, 
  X, 
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  AlertTriangle,
  ChevronDown,
  Sparkles,
  RotateCcw,
  Calendar,
  DollarSign,
  FileSpreadsheet
} from 'lucide-react';
import { Transaction, TransactionStatus, TransactionType, CustomCategory } from '../types';
import { TAX_CATEGORIES } from '../lib/taxCategories';

interface TransactionTableProps {
  transactions: Transaction[];
  customCategories?: CustomCategory[];
  onUpdateTransaction: (updatedTx: Transaction) => void;
  onBatchVerify: (txIds: string[]) => void;
  onDeleteTransaction: (txId: string) => void;
  onAddTransaction: (newTx: Omit<Transaction, 'id'>) => void;
  onExportCurrent: () => void;
  bankName: string;
  accountNumber: string;
}

type SortField = 'date' | 'description' | 'category' | 'amount' | 'confidence' | 'status';
type SortOrder = 'asc' | 'desc';

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  customCategories = [],
  onUpdateTransaction,
  onBatchVerify,
  onDeleteTransaction,
  onAddTransaction,
  onExportCurrent,
  bankName,
  accountNumber,
}) => {
  // Advanced Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'unverified' | 'flagged'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'deposit' | 'withdrawal'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [minAmount, setMinAmount] = useState<string>('');
  const [maxAmount, setMaxAmount] = useState<string>('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Sort state
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Selection & Edit state
  const [selectedTxIds, setSelectedTxIds] = useState<string[]>([]);
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Transaction>>({});

  // Add new state
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newTxForm, setNewTxForm] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    amount: '',
    type: 'withdrawal' as TransactionType,
    category: 'Software, SaaS & Cloud Computing',
    taxCode: 'SCH-C-27a',
    notes: '',
  });

  // Combine default tax categories & custom categories
  const allCategoryOptions = useMemo(() => {
    const defaultList = TAX_CATEGORIES.map((c) => ({
      name: c.name,
      taxCode: c.taxCode,
      isCustom: false,
    }));
    const customList = customCategories.map((c) => ({
      name: c.name,
      taxCode: c.taxCode,
      isCustom: true,
    }));
    return [...customList, ...defaultList];
  }, [customCategories]);

  // Handle column header sorting click
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      // Search query
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        tx.description.toLowerCase().includes(query) ||
        tx.category.toLowerCase().includes(query) ||
        tx.amount.toString().includes(query) ||
        (tx.referenceNumber && tx.referenceNumber.toLowerCase().includes(query)) ||
        (tx.notes && tx.notes.toLowerCase().includes(query));

      // Status filter
      const matchesStatus = statusFilter === 'all' || tx.status === statusFilter;

      // Type filter
      const matchesType = typeFilter === 'all' || tx.type === typeFilter;

      // Category filter
      const matchesCategory = categoryFilter === 'all' || tx.category === categoryFilter;

      // Date Range filter
      const matchesFromDate = !fromDate || tx.date >= fromDate;
      const matchesToDate = !toDate || tx.date <= toDate;

      // Amount Range filter
      const parsedMin = minAmount ? parseFloat(minAmount) : null;
      const parsedMax = maxAmount ? parseFloat(maxAmount) : null;
      const matchesMinAmount = parsedMin === null || isNaN(parsedMin) || tx.amount >= parsedMin;
      const matchesMaxAmount = parsedMax === null || isNaN(parsedMax) || tx.amount <= parsedMax;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesType &&
        matchesCategory &&
        matchesFromDate &&
        matchesToDate &&
        matchesMinAmount &&
        matchesMaxAmount
      );
    });
  }, [
    transactions,
    searchQuery,
    statusFilter,
    typeFilter,
    categoryFilter,
    fromDate,
    toDate,
    minAmount,
    maxAmount,
  ]);

  // Sort filtered transactions
  const sortedTransactions = useMemo(() => {
    return [...filteredTransactions].sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (sortField === 'amount') {
        valA = a.amount;
        valB = b.amount;
      } else if (sortField === 'date') {
        valA = new Date(a.date).getTime();
        valB = new Date(b.date).getTime();
      } else if (sortField === 'confidence') {
        valA = a.confidence;
        valB = b.confidence;
      } else if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredTransactions, sortField, sortOrder]);

  // Unique categories in current transaction dataset
  const datasetCategories = useMemo(() => {
    return Array.from(new Set(transactions.map((t) => t.category))).sort();
  }, [transactions]);

  // Filter Summary Calculations
  const filteredSummary = useMemo(() => {
    let depositsSum = 0;
    let withdrawalsSum = 0;

    sortedTransactions.forEach((tx) => {
      if (tx.type === 'deposit') {
        depositsSum += tx.amount;
      } else {
        withdrawalsSum += tx.amount;
      }
    });

    return {
      count: sortedTransactions.length,
      depositsSum,
      withdrawalsSum,
      netSum: depositsSum - withdrawalsSum,
    };
  }, [sortedTransactions]);

  // Reset all filter inputs
  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setTypeFilter('all');
    setCategoryFilter('all');
    setFromDate('');
    setToDate('');
    setMinAmount('');
    setMaxAmount('');
  };

  const hasActiveFilters =
    searchQuery ||
    statusFilter !== 'all' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    fromDate ||
    toDate ||
    minAmount ||
    maxAmount;

  // Selection handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedTxIds(sortedTransactions.map((t) => t.id));
    } else {
      setSelectedTxIds([]);
    }
  };

  const handleSelectOne = (id: string) => {
    if (selectedTxIds.includes(id)) {
      setSelectedTxIds(selectedTxIds.filter((item) => item !== id));
    } else {
      setSelectedTxIds([...selectedTxIds, id]);
    }
  };

  // Inline Row Edit handlers
  const handleStartEdit = (tx: Transaction) => {
    setEditingTxId(tx.id);
    setEditForm({ ...tx });
  };

  const handleSaveEdit = () => {
    if (editingTxId && editForm) {
      onUpdateTransaction(editForm as Transaction);
      setEditingTxId(null);
      setEditForm({});
    }
  };

  const handleCancelEdit = () => {
    setEditingTxId(null);
    setEditForm({});
  };

  const handleCategoryChangeInEdit = (catName: string) => {
    const matched = allCategoryOptions.find((c) => c.name === catName);
    setEditForm((prev) => ({
      ...prev,
      category: catName,
      taxCode: matched ? matched.taxCode : 'SCH-C-18',
    }));
  };

  // Quick action toggles
  const handleToggleVerify = (tx: Transaction) => {
    const newStatus: TransactionStatus = tx.status === 'verified' ? 'unverified' : 'verified';
    onUpdateTransaction({ ...tx, status: newStatus });
  };

  const handleToggleFlag = (tx: Transaction) => {
    const newStatus: TransactionStatus = tx.status === 'flagged' ? 'unverified' : 'flagged';
    onUpdateTransaction({ ...tx, status: newStatus });
  };

  // Create manual transaction
  const handleCreateTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTxForm.description || !newTxForm.amount) return;

    const matched = allCategoryOptions.find((c) => c.name === newTxForm.category);

    onAddTransaction({
      date: newTxForm.date,
      description: newTxForm.description,
      amount: parseFloat(newTxForm.amount) || 0,
      type: newTxForm.type,
      category: newTxForm.category,
      taxCode: matched ? matched.taxCode : 'SCH-C-18',
      confidence: 1.0,
      status: 'verified',
      notes: newTxForm.notes,
    });

    setIsAddingNew(false);
    setNewTxForm({
      date: new Date().toISOString().split('T')[0],
      description: '',
      amount: '',
      type: 'withdrawal',
      category: 'Software, SaaS & Cloud Computing',
      taxCode: 'SCH-C-27a',
      notes: '',
    });
  };

  // Helper for render sort icon on column header
  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 text-slate-300 group-hover:text-slate-500 inline ml-1" />;
    }
    return sortOrder === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-blue-600 inline ml-1 font-bold" />
    ) : (
      <ArrowDown className="w-3 h-3 text-blue-600 inline ml-1 font-bold" />
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      
      {/* Table Header & Controls Bar */}
      <div className="p-6 border-b border-slate-100 space-y-4 bg-slate-50/50">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-slate-800">Transactions Review & Parser</h3>
              <span className="text-xs bg-white text-slate-600 font-mono px-2.5 py-0.5 rounded-full border border-slate-200 shadow-2xs">
                {bankName} ({accountNumber})
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Search, filter by date or amount range, categorize, and sort transactions before exporting
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {selectedTxIds.length > 0 && (
              <button
                onClick={() => {
                  onBatchVerify(selectedTxIds);
                  setSelectedTxIds([]);
                }}
                className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs px-3.5 py-2 rounded-lg font-medium transition-colors cursor-pointer shadow-sm shadow-green-100"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verify Selected ({selectedTxIds.length})</span>
              </button>
            )}

            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg font-medium border transition-colors cursor-pointer shadow-2xs ${
                showAdvancedFilters || hasActiveFilters
                  ? 'bg-blue-50 text-blue-700 border-blue-200 font-semibold'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Filter className="w-3.5 h-3.5 text-blue-600" />
              <span>{showAdvancedFilters ? 'Hide Advanced Filters' : 'Advanced Search & Filter'}</span>
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              )}
            </button>

            <button
              onClick={() => setIsAddingNew(!isAddingNew)}
              className="flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 text-xs px-3.5 py-2 rounded-lg border border-slate-200 font-medium transition-colors cursor-pointer shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5 text-blue-600" />
              <span>Add Entry</span>
            </button>

            <button
              onClick={onExportCurrent}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs px-3.5 py-2 rounded-lg font-medium transition-colors cursor-pointer shadow-sm shadow-blue-200"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Primary Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-1">
          
          {/* Keyword Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search description, reference, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-8 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-2xs"
          >
            <option value="all">All Verification Statuses</option>
            <option value="verified">Verified Only ({transactions.filter(t => t.status === 'verified').length})</option>
            <option value="unverified">Needs Review ({transactions.filter(t => t.status === 'unverified').length})</option>
            <option value="flagged">Flagged ({transactions.filter(t => t.status === 'flagged').length})</option>
          </select>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-2xs"
          >
            <option value="all">All Transaction Types</option>
            <option value="deposit">Deposits (Income / Revenue)</option>
            <option value="withdrawal">Withdrawals (Expenses)</option>
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-2xs truncate"
          >
            <option value="all">All Tax & Custom Categories</option>
            {allCategoryOptions.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.isCustom ? '★ ' : ''}{cat.name} ({cat.taxCode})
              </option>
            ))}
          </select>

        </div>

        {/* Expandable Advanced Date & Amount Filters Panel */}
        {showAdvancedFilters && (
          <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3 animate-fadeIn shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-blue-600" />
                <span>Date Range & Amount Range Filters</span>
              </h4>
              {hasActiveFilters && (
                <button
                  onClick={handleResetFilters}
                  className="text-[11px] text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset All Filters</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-400" /> From Date
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-400" /> To Date
                </label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1 flex items-center gap-1">
                  <DollarSign className="w-3 h-3 text-slate-400" /> Min Amount ($)
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1 flex items-center gap-1">
                  <DollarSign className="w-3 h-3 text-slate-400" /> Max Amount ($)
                </label>
                <input
                  type="number"
                  placeholder="99999.00"
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                />
              </div>
            </div>

            {/* Quick Filter Presets */}
            <div className="flex items-center gap-2 pt-2 border-t border-slate-100 flex-wrap text-[11px]">
              <span className="text-slate-400 font-medium">Quick Presets:</span>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter('deposit');
                  setStatusFilter('all');
                }}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md cursor-pointer transition-colors"
              >
                Deposits Only
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter('withdrawal');
                  setStatusFilter('all');
                }}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md cursor-pointer transition-colors"
              >
                Withdrawals Only
              </button>
              <button
                type="button"
                onClick={() => {
                  setMinAmount('1000');
                  setMaxAmount('');
                }}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md cursor-pointer transition-colors"
              >
                High Value (&gt;$1,000)
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('flagged');
                }}
                className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-md cursor-pointer transition-colors"
              >
                Flagged / Review Needed
              </button>
            </div>
          </div>
        )}

        {/* Filter Results Summary Banner */}
        {hasActiveFilters && (
          <div className="p-3 bg-blue-50/70 border border-blue-200/80 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span className="text-blue-900 font-medium">
                Filtered Subtotal: <strong>{filteredSummary.count}</strong> transactions
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="text-emerald-700 font-medium">
                Deposits: +${filteredSummary.depositsSum.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-slate-700 font-medium">
                Expenses: -${filteredSummary.withdrawalsSum.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <button
                onClick={handleResetFilters}
                className="text-slate-500 hover:text-slate-800 underline font-medium cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Add New Transaction Expandable Form */}
      {isAddingNew && (
        <form onSubmit={handleCreateTx} className="p-5 bg-blue-50/40 border-b border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-blue-700 uppercase tracking-wider">
              Add Manual Transaction Entry
            </h4>
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">Date</label>
              <input
                type="date"
                required
                value={newTxForm.date}
                onChange={(e) => setNewTxForm({ ...newTxForm, date: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-medium text-slate-500 mb-1">Description / Merchant</label>
              <input
                type="text"
                required
                placeholder="e.g. AWS Cloud Services"
                value={newTxForm.description}
                onChange={(e) => setNewTxForm({ ...newTxForm, description: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={newTxForm.amount}
                onChange={(e) => setNewTxForm({ ...newTxForm, amount: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">Type</label>
              <select
                value={newTxForm.type}
                onChange={(e) => setNewTxForm({ ...newTxForm, type: e.target.value as TransactionType })}
                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800"
              >
                <option value="withdrawal">Withdrawal (Expense)</option>
                <option value="deposit">Deposit (Income)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">Tax Category</label>
              <select
                value={newTxForm.category}
                onChange={(e) => {
                  const cat = e.target.value;
                  const matched = allCategoryOptions.find((c) => c.name === cat);
                  setNewTxForm({
                    ...newTxForm,
                    category: cat,
                    taxCode: matched ? matched.taxCode : 'SCH-C-18',
                  });
                }}
                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 truncate"
              >
                {allCategoryOptions.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.isCustom ? '★ ' : ''}{c.name} ({c.taxCode})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium shadow-xs cursor-pointer"
            >
              Save Transaction
            </button>
          </div>
        </form>
      )}

      {/* Transactions Data Table with Sortable Columns */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 text-slate-500 font-medium text-[10px] uppercase tracking-wider border-b border-slate-100 select-none">
              <th className="p-4 w-8">
                <input
                  type="checkbox"
                  checked={
                    sortedTransactions.length > 0 &&
                    selectedTxIds.length === sortedTransactions.length
                  }
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-slate-300 bg-white text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
              </th>

              {/* Sortable Header: Status */}
              <th
                onClick={() => handleSort('status')}
                className="p-4 cursor-pointer hover:bg-slate-100/80 group transition-colors"
              >
                Status {renderSortIcon('status')}
              </th>

              {/* Sortable Header: Date */}
              <th
                onClick={() => handleSort('date')}
                className="p-4 cursor-pointer hover:bg-slate-100/80 group transition-colors"
              >
                Date {renderSortIcon('date')}
              </th>

              {/* Sortable Header: Description */}
              <th
                onClick={() => handleSort('description')}
                className="p-4 min-w-[200px] cursor-pointer hover:bg-slate-100/80 group transition-colors"
              >
                Description {renderSortIcon('description')}
              </th>

              {/* Sortable Header: Category */}
              <th
                onClick={() => handleSort('category')}
                className="p-4 cursor-pointer hover:bg-slate-100/80 group transition-colors"
              >
                Category {renderSortIcon('category')}
              </th>

              {/* Sortable Header: Amount */}
              <th
                onClick={() => handleSort('amount')}
                className="p-4 text-right cursor-pointer hover:bg-slate-100/80 group transition-colors"
              >
                Amount {renderSortIcon('amount')}
              </th>

              {/* Sortable Header: Confidence */}
              <th
                onClick={() => handleSort('confidence')}
                className="p-4 text-center cursor-pointer hover:bg-slate-100/80 group transition-colors"
              >
                Confidence {renderSortIcon('confidence')}
              </th>

              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-slate-600 text-xs">
            {sortedTransactions.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-10 text-center text-slate-400 space-y-2">
                  <p className="font-medium text-slate-600">No transactions found matching applied filters.</p>
                  {hasActiveFilters && (
                    <button
                      onClick={handleResetFilters}
                      className="text-xs text-blue-600 hover:underline cursor-pointer"
                    >
                      Reset all filters to view all rows
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              sortedTransactions.map((tx) => {
                const isEditing = editingTxId === tx.id;
                const isSelected = selectedTxIds.includes(tx.id);

                if (isEditing) {
                  return (
                    <tr key={tx.id} className="bg-blue-50/30 border-l-4 border-l-blue-600">
                      <td className="p-3"></td>
                      <td className="p-3">
                        <select
                          value={editForm.status || 'unverified'}
                          onChange={(e) => setEditForm({ ...editForm, status: e.target.value as TransactionStatus })}
                          className="bg-white border border-slate-200 rounded px-1.5 py-1 text-xs text-slate-800"
                        >
                          <option value="verified">Verified</option>
                          <option value="unverified">Unverified</option>
                          <option value="flagged">Flagged</option>
                        </select>
                      </td>
                      <td className="p-3">
                        <input
                          type="date"
                          value={editForm.date || ''}
                          onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                          className="bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-800 w-28"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="text"
                          value={editForm.description || ''}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                          className="bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-800 w-full"
                        />
                      </td>
                      <td className="p-3">
                        <select
                          value={editForm.category || ''}
                          onChange={(e) => handleCategoryChangeInEdit(e.target.value)}
                          className="bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-800 w-full max-w-[200px]"
                        >
                          {allCategoryOptions.map((cat) => (
                            <option key={cat.name} value={cat.name}>
                              {cat.isCustom ? '★ ' : ''}{cat.name} ({cat.taxCode})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <select
                            value={editForm.type || 'withdrawal'}
                            onChange={(e) => setEditForm({ ...editForm, type: e.target.value as TransactionType })}
                            className="bg-white border border-slate-200 rounded px-1 py-1 text-xs text-slate-800"
                          >
                            <option value="withdrawal">-</option>
                            <option value="deposit">+</option>
                          </select>
                          <input
                            type="number"
                            step="0.01"
                            value={editForm.amount || 0}
                            onChange={(e) => setEditForm({ ...editForm, amount: parseFloat(e.target.value) || 0 })}
                            className="bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-800 w-24 text-right font-mono"
                          />
                        </div>
                      </td>
                      <td className="p-3 text-center text-slate-400">100%</td>
                      <td className="p-3 text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            onClick={handleSaveEdit}
                            className="p-1 bg-blue-600 hover:bg-blue-700 text-white rounded cursor-pointer"
                            title="Save"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="p-1 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded cursor-pointer"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }

                // Category style generator
                const getCategoryStyle = (catName: string) => {
                  const matchedCustom = customCategories.find((c) => c.name === catName);
                  if (matchedCustom) {
                    return 'bg-purple-50 text-purple-700 border-purple-200';
                  }

                  const lower = catName.toLowerCase();
                  if (lower.includes('software') || lower.includes('cloud') || lower.includes('technology')) {
                    return 'bg-purple-50 text-purple-700 border-purple-200/60';
                  }
                  if (lower.includes('meal') || lower.includes('dining')) {
                    return 'bg-amber-50 text-amber-700 border-amber-200/60';
                  }
                  if (lower.includes('travel') || lower.includes('vehicle') || lower.includes('car')) {
                    return 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
                  }
                  if (lower.includes('rent') || lower.includes('office') || lower.includes('utilities')) {
                    return 'bg-indigo-50 text-indigo-700 border-indigo-200/60';
                  }
                  if (lower.includes('revenue') || lower.includes('income') || lower.includes('deposit')) {
                    return 'bg-slate-100 text-slate-700 border-slate-200';
                  }
                  return 'bg-blue-50 text-blue-700 border-blue-200/60';
                };

                return (
                  <tr
                    key={tx.id}
                    className={`border-b border-slate-50 hover:bg-slate-50/60 transition-colors ${
                      isSelected ? 'bg-blue-50/20' : ''
                    } ${tx.status === 'flagged' ? 'bg-rose-50/30' : ''}`}
                  >
                    {/* Checkbox */}
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectOne(tx.id)}
                        className="rounded border-slate-300 bg-white text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>

                    {/* Status Badge */}
                    <td className="p-4">
                      <button
                        onClick={() => handleToggleVerify(tx)}
                        className="cursor-pointer"
                        title="Click to toggle verified status"
                      >
                        {tx.status === 'verified' ? (
                          <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-colors">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        ) : tx.status === 'flagged' ? (
                          <div className="w-6 h-6 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center hover:bg-rose-100 transition-colors">
                            <AlertTriangle className="w-3.5 h-3.5" />
                          </div>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">
                            Needs Review
                          </span>
                        )}
                      </button>
                    </td>

                    {/* Date */}
                    <td className="p-4 font-mono text-slate-700 font-medium whitespace-nowrap">{tx.date}</td>

                    {/* Description */}
                    <td className="p-4">
                      <div className="font-medium text-slate-800">{tx.description}</div>
                      {tx.notes && (
                        <p className="text-[11px] text-slate-400 italic mt-0.5">Note: {tx.notes}</p>
                      )}
                      {tx.referenceNumber && (
                        <span className="text-[10px] text-slate-400 font-mono">Ref: {tx.referenceNumber}</span>
                      )}
                    </td>

                    {/* Tax Category */}
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${getCategoryStyle(tx.category)}`}>
                        {tx.category}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="p-4 text-right font-mono font-medium whitespace-nowrap">
                      {tx.type === 'deposit' ? (
                        <span className="font-bold text-green-600">
                          +${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      ) : (
                        <span className="text-slate-800">
                          ${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      )}
                    </td>

                    {/* AI Confidence */}
                    <td className="p-4 text-center">
                      <span
                        className={`font-mono text-[11px] px-2 py-0.5 rounded ${
                          tx.confidence >= 0.95
                            ? 'bg-blue-50 text-blue-600 font-bold'
                            : tx.confidence >= 0.85
                            ? 'bg-amber-50 text-amber-600 font-bold'
                            : 'bg-rose-50 text-rose-600 font-bold'
                        }`}
                      >
                        {Math.round(tx.confidence * 100)}%
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-4 text-right">
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={() => handleStartEdit(tx)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                          title="Edit row details"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleToggleFlag(tx)}
                          className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                            tx.status === 'flagged'
                              ? 'text-rose-600 bg-rose-50'
                              : 'text-slate-400 hover:text-rose-600 hover:bg-slate-100'
                          }`}
                          title="Flag for review"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onDeleteTransaction(tx.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                          title="Delete transaction"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Bar */}
      <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <div className="flex gap-4 items-center">
          <div className="flex gap-2 text-xs text-slate-500">
            <span>Auto-Sync to QuickBooks/Xero:</span>
            <span className="text-slate-800 font-bold">ACTIVE</span>
          </div>
          <div className="w-px h-4 bg-slate-300"></div>
          <div className="flex gap-2 text-xs text-slate-500">
            <span>Showing:</span>
            <span className="text-slate-800 font-bold uppercase">{sortedTransactions.length} of {transactions.length} Rows</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600" /> Verified ({transactions.filter(t => t.status === 'verified').length})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> Unverified ({transactions.filter(t => t.status === 'unverified').length})
          </span>
        </div>
      </div>

    </div>
  );
};
