import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  PieChart, 
  CheckCircle2, 
  AlertTriangle,
  Receipt,
  Scale
} from 'lucide-react';
import { BankStatement } from '../types';

interface AnalyticsPanelProps {
  statement: BankStatement;
}

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({ statement }) => {
  const { summary, transactions } = statement;

  const totalIncome = transactions
    .filter((t) => t.type === 'deposit')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'withdrawal')
    .reduce((sum, t) => sum + t.amount, 0);

  const netCashflow = totalIncome - totalExpense;

  const verifiedCount = transactions.filter((t) => t.status === 'verified').length;
  const flaggedCount = transactions.filter((t) => t.status === 'flagged').length;
  const unverifiedCount = transactions.filter((t) => t.status === 'unverified').length;

  const verifiedPercent = transactions.length > 0 
    ? Math.round((verifiedCount / transactions.length) * 100)
    : 100;

  // Group by Tax Category for Schedule C breakdown
  const categoryTotals: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'withdrawal')
    .forEach((t) => {
      const cat = t.category || 'Uncategorized';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + t.amount;
    });

  const sortedCategories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-4">
      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Income / Deposits */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Deposits (Income)</p>
            <h3 className="text-2xl font-light text-green-600 mt-1">
              +${totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">
              {transactions.filter((t) => t.type === 'deposit').length} deposit credits
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center border border-green-200/60">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Total Expenses / Withdrawals */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Withdrawals (Expenses)</p>
            <h3 className="text-2xl font-light text-rose-600 mt-1">
              -${totalExpense.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">
              {transactions.filter((t) => t.type === 'withdrawal').length} expense debits
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200/60">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        {/* Net Cashflow */}
        <div className="bg-slate-800 text-white rounded-2xl p-5 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs uppercase tracking-widest opacity-60 font-bold">Net Cashflow</p>
            <h3 className="text-2xl font-light mt-1">
              {netCashflow >= 0 ? '+' : ''}${netCashflow.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] opacity-70 mt-1">
              Period: {statement.statementPeriod.startDate} to {statement.statementPeriod.endDate}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center">
            <Scale className="w-5 h-5" />
          </div>
        </div>

        {/* Verification & Audit Health */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-500">OCR & Verification Accuracy</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-bold text-blue-600">{verifiedPercent}%</span>
              <span className="text-xs text-slate-400 font-medium">Verified</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] mt-1">
              <span className="text-emerald-600 font-medium">{verifiedCount} ✓</span>
              <span className="text-slate-300">•</span>
              <span className="text-amber-600 font-medium">{unverifiedCount} Review</span>
              {flaggedCount > 0 && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="text-rose-600 font-medium">{flaggedCount} Flagged</span>
                </>
              )}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Top Tax Deductible Categories breakdown bar */}
      {sortedCategories.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-blue-600" />
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Top Tax Deductible Expense Categories (Schedule C)
              </h4>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              Total Expenses: ${totalExpense.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className="space-y-3">
            {sortedCategories.map(([category, amount]) => {
              const percent = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;
              return (
                <div key={category} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 font-medium">{category}</span>
                    <span className="text-slate-500 font-mono">
                      ${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} ({percent}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(percent, 3)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
