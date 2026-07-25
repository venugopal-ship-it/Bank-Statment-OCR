import React from 'react';
import { 
  History, 
  FileText, 
  Trash2, 
  ArrowRight, 
  UploadCloud, 
  Building, 
  Calendar, 
  CheckCircle2,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { BankStatement } from '../types';

interface StatementHistoryProps {
  statements: BankStatement[];
  activeStatementId: string;
  onSelectStatement: (id: string) => void;
  onDeleteStatement: (id: string) => void;
  onOpenUpload: () => void;
}

export const StatementHistory: React.FC<StatementHistoryProps> = ({
  statements,
  activeStatementId,
  onSelectStatement,
  onDeleteStatement,
  onOpenUpload,
}) => {
  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <History className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800">Historical Record-Keeping & Cloud Storage</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            All uploaded and parsed bank statements are stored securely in cloud history for audit trail, tax reconciliation, and future re-exports.
          </p>
        </div>

        <button
          onClick={onOpenUpload}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition-all shadow-md shadow-blue-200 cursor-pointer whitespace-nowrap"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload New Statement</span>
        </button>
      </div>

      {/* Statements List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {statements.map((stmt) => {
          const isActive = stmt.id === activeStatementId;
          const totalIncome = stmt.transactions
            .filter((t) => t.type === 'deposit')
            .reduce((sum, t) => sum + t.amount, 0);
          const totalExpense = stmt.transactions
            .filter((t) => t.type === 'withdrawal')
            .reduce((sum, t) => sum + t.amount, 0);

          return (
            <div
              key={stmt.id}
              className={`bg-white border rounded-2xl p-5 space-y-4 transition-all shadow-sm ${
                isActive
                  ? 'border-blue-500 ring-2 ring-blue-500/10'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 text-sm">{stmt.bankName}</h3>
                    <p className="text-xs text-slate-500 font-mono">
                      Acct: {stmt.accountNumber} ({stmt.accountType})
                    </p>
                  </div>
                </div>

                {isActive ? (
                  <span className="text-[10px] font-semibold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full border border-blue-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Active Review
                  </span>
                ) : (
                  <button
                    onClick={() => onDeleteStatement(stmt.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                    title="Delete record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Statement Details */}
              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <div>
                  <span className="text-slate-400 block text-[11px] font-medium">Filename:</span>
                  <span className="font-medium text-slate-700 truncate block">{stmt.filename}</span>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px] font-medium">Period:</span>
                  <span className="font-mono text-slate-600 text-[11px]">
                    {stmt.statementPeriod.startDate} to {stmt.statementPeriod.endDate}
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px] font-medium">Total Deposits:</span>
                  <span className="font-mono font-bold text-green-600">
                    +${totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px] font-medium">Total Withdrawals:</span>
                  <span className="font-mono font-bold text-rose-600">
                    -${totalExpense.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => onSelectStatement(stmt.id)}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-slate-100 text-slate-600 border border-slate-200'
                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200'
                }`}
              >
                <span>{isActive ? 'Currently Reviewing in Dashboard' : 'Open & Review Statement'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

    </div>
  );
};
