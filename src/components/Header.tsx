import React from 'react';
import { 
  FileSpreadsheet, 
  UploadCloud, 
  History, 
  Sliders, 
  Download, 
  CheckCircle2, 
  Sparkles,
  Receipt,
  FileText,
  Tag
} from 'lucide-react';

interface HeaderProps {
  activeTab: 'dashboard' | 'history' | 'rules' | 'categories' | 'export';
  setActiveTab: (tab: 'dashboard' | 'history' | 'rules' | 'categories' | 'export') => void;
  onOpenUpload: () => void;
  statementCount: number;
  totalTransactions: number;
  verifiedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenUpload,
  statementCount,
  totalTransactions,
  verifiedCount,
}) => {
  const verificationRate = totalTransactions > 0 
    ? Math.round((verifiedCount / totalTransactions) * 100) 
    : 100;

  return (
    <header className="bg-white border-b border-slate-200 text-slate-800 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-200">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-semibold tracking-tight text-slate-800 leading-none">
                  OcrBank
                </h1>
                <span className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 border border-green-200 rounded-full text-xs font-medium">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  QuickBooks Sync Active
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Ticker */}
          <div className="hidden lg:flex items-center gap-5 text-xs bg-slate-50 px-4 py-2 rounded-xl border border-slate-200/80">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span className="text-slate-500">Statements:</span>
              <span className="font-semibold text-slate-800">{statementCount}</span>
            </div>
            <div className="w-px h-4 bg-slate-200" />
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-cyan-600" />
              <span className="text-slate-500">Transactions:</span>
              <span className="font-semibold text-slate-800">{totalTransactions}</span>
            </div>
            <div className="w-px h-4 bg-slate-200" />
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-slate-500">Verified:</span>
              <span className="font-semibold text-green-700">{verifiedCount} ({verificationRate}%)</span>
            </div>
          </div>

          {/* Upload Button */}
          <button
            onClick={onOpenUpload}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-xs sm:text-sm transition-all shadow-md shadow-blue-200 cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Statement</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-2 border-t border-slate-100 overflow-x-auto py-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-blue-50 text-blue-700 border border-blue-200 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-blue-600" />
            Dashboard & Review
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'history'
                ? 'bg-blue-50 text-blue-700 border border-blue-200 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <History className="w-4 h-4 text-slate-500" />
            Cloud Record Storage ({statementCount})
          </button>

          <button
            onClick={() => setActiveTab('rules')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'rules'
                ? 'bg-blue-50 text-blue-700 border border-blue-200 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Sliders className="w-4 h-4 text-slate-500" />
            Automated Tax Rules
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'categories'
                ? 'bg-blue-50 text-blue-700 border border-blue-200 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Tag className="w-4 h-4 text-slate-500" />
            Custom Categories
          </button>

          <button
            onClick={() => setActiveTab('export')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'export'
                ? 'bg-blue-50 text-blue-700 border border-blue-200 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Download className="w-4 h-4 text-slate-500" />
            QuickBooks & Xero Export
          </button>
        </div>
      </div>
    </header>
  );
};
