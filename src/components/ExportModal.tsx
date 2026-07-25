import React, { useState } from 'react';
import { 
  Download, 
  FileSpreadsheet, 
  CheckCircle2, 
  Settings, 
  FileCode2, 
  Sparkles,
  ArrowRight,
  Database,
  Building,
  Check
} from 'lucide-react';
import { BankStatement, ExportFormat, AccountingMapping } from '../types';

interface ExportModalProps {
  statement: BankStatement;
  onExport: (format: ExportFormat, mapping: AccountingMapping) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ statement, onExport }) => {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('quickbooks_csv');
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [mapping, setMapping] = useState<AccountingMapping>({
    quickBooksBankAccountId: '1000 · Business Checking',
    quickBooksDefaultExpenseAccount: '6000 · Operating Expenses',
    quickBooksDefaultIncomeAccount: '4000 · Service Revenue',
    xeroBankAccountId: '090 · Business Bank Account',
    xeroDefaultExpenseCode: '400 · Advertising & Marketing',
    xeroDefaultIncomeCode: '200 · Sales Revenue',
  });

  const exportTransactions = onlyVerified
    ? statement.transactions.filter((t) => t.status === 'verified')
    : statement.transactions;

  const handleTriggerExport = () => {
    onExport(selectedFormat, mapping);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Download className="w-5 h-5 text-blue-600" />
            Bookkeeping & Accounting Export Engine
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Export extracted statement entries directly into formats tailored for QuickBooks, Xero, or custom CSV
          </p>
        </div>

        <span className="text-xs bg-blue-50 text-blue-700 font-medium px-3 py-1.5 rounded-full border border-blue-200">
          Ready to Export: {exportTransactions.length} Transactions
        </span>
      </div>

      {/* Format Selector Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        
        {/* QuickBooks Option */}
        <button
          type="button"
          onClick={() => setSelectedFormat('quickbooks_csv')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            selectedFormat === 'quickbooks_csv' || selectedFormat === 'quickbooks_qbo'
              ? 'bg-blue-50/80 border-blue-500 text-slate-900 shadow-xs'
              : 'bg-slate-50 border-slate-200 hover:bg-slate-100/80 text-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
              QB
            </div>
            {selectedFormat === 'quickbooks_csv' && (
              <CheckCircle2 className="w-5 h-5 text-blue-600" />
            )}
          </div>
          <h3 className="font-semibold text-sm text-slate-800">QuickBooks Import (QBO / CSV)</h3>
          <p className="text-xs text-slate-500 mt-1">
            Pre-formatted 3-column & 5-column CSV layouts compatible with QuickBooks Online Bank Feeds.
          </p>
        </button>

        {/* Xero Option */}
        <button
          type="button"
          onClick={() => setSelectedFormat('xero_csv')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            selectedFormat === 'xero_csv'
              ? 'bg-blue-50/80 border-blue-500 text-slate-900 shadow-xs'
              : 'bg-slate-50 border-slate-200 hover:bg-slate-100/80 text-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold text-xs">
              XERO
            </div>
            {selectedFormat === 'xero_csv' && (
              <CheckCircle2 className="w-5 h-5 text-blue-600" />
            )}
          </div>
          <h3 className="font-semibold text-sm text-slate-800">Xero Bank Statement CSV</h3>
          <p className="text-xs text-slate-500 mt-1">
            Includes mandatory Xero headers (*Date, *Amount, Payee, Description, Reference, Tax Code).
          </p>
        </button>

        {/* Standard Detailed CSV */}
        <button
          type="button"
          onClick={() => setSelectedFormat('standard_csv')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            selectedFormat === 'standard_csv'
              ? 'bg-blue-50/80 border-blue-500 text-slate-900 shadow-xs'
              : 'bg-slate-50 border-slate-200 hover:bg-slate-100/80 text-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            {selectedFormat === 'standard_csv' && (
              <CheckCircle2 className="w-5 h-5 text-blue-600" />
            )}
          </div>
          <h3 className="font-semibold text-sm text-slate-800">Full Detailed CPA CSV</h3>
          <p className="text-xs text-slate-500 mt-1">
            Complete raw export with confidence ratings, Schedule C codes, and custom CPA audit notes.
          </p>
        </button>

      </div>

      {/* Accounting Chart of Accounts Mapping Form */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-blue-600" />
          <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wider">
            Accounting Chart of Accounts Mapping Config
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block text-slate-600 mb-1 font-medium">QuickBooks Bank Account Name</label>
            <input
              type="text"
              value={mapping.quickBooksBankAccountId}
              onChange={(e) => setMapping({ ...mapping, quickBooksBankAccountId: e.target.value })}
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-slate-800"
            />
          </div>

          <div>
            <label className="block text-slate-600 mb-1 font-medium">Xero Bank Account Code</label>
            <input
              type="text"
              value={mapping.xeroBankAccountId}
              onChange={(e) => setMapping({ ...mapping, xeroBankAccountId: e.target.value })}
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-slate-800"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <input
            type="checkbox"
            id="onlyVerifiedCheck"
            checked={onlyVerified}
            onChange={(e) => setOnlyVerified(e.target.checked)}
            className="rounded border-slate-300 bg-white text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="onlyVerifiedCheck" className="text-xs text-slate-700 font-medium cursor-pointer">
            Export ONLY verified transactions (skip unverified/flagged rows)
          </label>
        </div>
      </div>

      {/* Sample Export Preview Box */}
      <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 font-mono text-xs text-slate-200 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800 pb-2">
          <span>Export File Header Preview ({selectedFormat})</span>
          <span className="text-blue-400">{statement.filename.replace(/\.[^/.]+$/, '')}_export.csv</span>
        </div>

        <div className="overflow-x-auto text-[11px] text-blue-300 whitespace-pre">
          {selectedFormat === 'xero_csv' && (
            `*Date,*Amount,Payee,Description,Reference,Tax Code\n` +
            exportTransactions.slice(0, 3).map((t) => `${t.date},${t.type === 'withdrawal' ? -t.amount : t.amount},"${t.description}","${t.description}",${t.referenceNumber || t.id},${t.taxCode}`).join('\n')
          )}

          {(selectedFormat === 'quickbooks_csv' || selectedFormat === 'quickbooks_qbo') && (
            `Date,Description,Amount,Category,TaxCode\n` +
            exportTransactions.slice(0, 3).map((t) => `${t.date},"${t.description}",${t.type === 'withdrawal' ? -t.amount : t.amount},"${t.category}",${t.taxCode}`).join('\n')
          )}

          {selectedFormat === 'standard_csv' && (
            `Transaction ID,Date,Description,Amount,Type,Tax Category,IRS Tax Code,Status\n` +
            exportTransactions.slice(0, 3).map((t) => `${t.id},${t.date},"${t.description}",${t.amount},${t.type},"${t.category}",${t.taxCode},${t.status}`).join('\n')
          )}
        </div>
      </div>

      {/* Trigger Download Button */}
      <button
        onClick={handleTriggerExport}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm py-3 rounded-xl transition-all shadow-md shadow-blue-200 flex items-center justify-center gap-2 cursor-pointer"
      >
        <Download className="w-5 h-5" />
        <span>Generate & Download {selectedFormat.toUpperCase().replace('_', ' ')} File</span>
      </button>

    </div>
  );
};
