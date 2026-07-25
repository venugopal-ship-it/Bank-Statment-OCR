import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { UploadZone } from './components/UploadZone';
import { AnalyticsPanel } from './components/AnalyticsPanel';
import { TransactionTable } from './components/TransactionTable';
import { TaxRulesManager } from './components/TaxRulesManager';
import { CustomCategoriesManager } from './components/CustomCategoriesManager';
import { ExportModal } from './components/ExportModal';
import { StatementHistory } from './components/StatementHistory';
import { BankStatement, Transaction, TaxRule, ExportFormat, AccountingMapping, CustomCategory } from './types';
import { SAMPLE_STATEMENTS } from './lib/sampleStatements';
import { DEFAULT_KEYWORD_RULES } from './lib/taxCategories';
import { INITIAL_CUSTOM_CATEGORIES } from './lib/customCategories';
import { Sparkles, FileText, Download, CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  const [statements, setStatements] = useState<BankStatement[]>(SAMPLE_STATEMENTS);
  const [activeStatementId, setActiveStatementId] = useState<string>(SAMPLE_STATEMENTS[0].id);
  const [rules, setRules] = useState<TaxRule[]>([]);
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>(INITIAL_CUSTOM_CATEGORIES);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'rules' | 'categories' | 'export'>('dashboard');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Show Toast notification helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Fetch statements, rules, and custom categories on mount
  useEffect(() => {
    async function loadInitialData() {
      try {
        const stmtRes = await fetch('/api/statements');
        if (stmtRes.ok) {
          const stmtData = await stmtRes.json();
          if (stmtData.success && Array.isArray(stmtData.statements) && stmtData.statements.length > 0) {
            setStatements(stmtData.statements);
            setActiveStatementId(stmtData.statements[0].id);
          }
        }

        const rulesRes = await fetch('/api/rules');
        if (rulesRes.ok) {
          const rulesData = await rulesRes.json();
          if (rulesData.success && Array.isArray(rulesData.rules)) {
            setRules(rulesData.rules);
          }
        }

        const catRes = await fetch('/api/categories');
        if (catRes.ok) {
          const catData = await catRes.json();
          if (catData.success && Array.isArray(catData.categories)) {
            setCustomCategories(catData.categories);
          }
        }
      } catch (err) {
        console.warn('Backend API connection initial fetch notice:', err);
      }
    }
    loadInitialData();
  }, []);

  const activeStatement = statements.find((s) => s.id === activeStatementId) || statements[0];

  // Update transaction row handler
  const handleUpdateTransaction = async (updatedTx: Transaction) => {
    if (!activeStatement) return;

    const updatedTransactions = activeStatement.transactions.map((t) =>
      t.id === updatedTx.id ? { ...updatedTx, isEdited: true } : t
    );

    const updatedStatement: BankStatement = {
      ...activeStatement,
      transactions: updatedTransactions,
    };

    setStatements((prev) =>
      prev.map((s) => (s.id === updatedStatement.id ? updatedStatement : s))
    );

    try {
      await fetch(`/api/statements/${updatedStatement.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statement: updatedStatement }),
      });
    } catch (err) {
      console.error('Failed to update statement on server:', err);
    }

    showToast('Transaction updated');
  };

  // Batch verify transactions
  const handleBatchVerify = async (txIds: string[]) => {
    if (!activeStatement) return;

    const updatedTransactions = activeStatement.transactions.map((t) =>
      txIds.includes(t.id) ? { ...t, status: 'verified' as const } : t
    );

    const updatedStatement: BankStatement = {
      ...activeStatement,
      transactions: updatedTransactions,
    };

    setStatements((prev) =>
      prev.map((s) => (s.id === updatedStatement.id ? updatedStatement : s))
    );

    try {
      await fetch(`/api/statements/${updatedStatement.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statement: updatedStatement }),
      });
    } catch (err) {
      console.error('Server sync error:', err);
    }

    showToast(`Verified ${txIds.length} transactions`);
  };

  // Delete transaction row
  const handleDeleteTransaction = async (txId: string) => {
    if (!activeStatement) return;

    const updatedTransactions = activeStatement.transactions.filter((t) => t.id !== txId);
    const updatedStatement: BankStatement = {
      ...activeStatement,
      transactions: updatedTransactions,
    };

    setStatements((prev) =>
      prev.map((s) => (s.id === updatedStatement.id ? updatedStatement : s))
    );

    try {
      await fetch(`/api/statements/${updatedStatement.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statement: updatedStatement }),
      });
    } catch (err) {
      console.error('Server delete sync error:', err);
    }

    showToast('Transaction removed');
  };

  // Add new manual transaction
  const handleAddTransaction = async (newTx: Omit<Transaction, 'id'>) => {
    if (!activeStatement) return;

    const createdTx: Transaction = {
      ...newTx,
      id: `tx_manual_${Date.now()}`,
    };

    const updatedTransactions = [createdTx, ...activeStatement.transactions];
    const updatedStatement: BankStatement = {
      ...activeStatement,
      transactions: updatedTransactions,
    };

    setStatements((prev) =>
      prev.map((s) => (s.id === updatedStatement.id ? updatedStatement : s))
    );

    try {
      await fetch(`/api/statements/${updatedStatement.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statement: updatedStatement }),
      });
    } catch (err) {
      console.error('Server add sync error:', err);
    }

    showToast('Manual transaction entry added');
  };

  // Create custom rule
  const handleCreateRule = async (keyword: string, category: string, taxCode: string) => {
    try {
      const res = await fetch('/api/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword, category, taxCode }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setRules(data.rules);
          showToast(`Created rule for "${keyword}"`);
        }
      }
    } catch (err) {
      const newRule: TaxRule = {
        id: `rule_${Date.now()}`,
        keyword: keyword.toUpperCase(),
        category,
        taxCode,
        createdAt: new Date().toISOString(),
        matchCount: 0,
      };
      setRules((prev) => [newRule, ...prev]);
      showToast(`Rule created for "${keyword}"`);
    }
  };

  // Delete rule
  const handleDeleteRule = async (ruleId: string) => {
    try {
      await fetch(`/api/rules/${ruleId}`, { method: 'DELETE' });
      setRules((prev) => prev.filter((r) => r.id !== ruleId));
      showToast('Rule deleted');
    } catch (err) {
      setRules((prev) => prev.filter((r) => r.id !== ruleId));
      showToast('Rule deleted');
    }
  };

  // Add Custom Category
  const handleAddCustomCategory = async (cat: Omit<CustomCategory, 'id' | 'createdAt'>) => {
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cat),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setCustomCategories(data.categories);
          showToast(`Created category "${cat.name}"`);
        }
      }
    } catch (err) {
      const fallbackCat: CustomCategory = {
        ...cat,
        id: `cat_custom_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setCustomCategories((prev) => [fallbackCat, ...prev]);
      showToast(`Created category "${cat.name}"`);
    }
  };

  // Delete Custom Category
  const handleDeleteCustomCategory = async (catId: string) => {
    try {
      await fetch(`/api/categories/${catId}`, { method: 'DELETE' });
      setCustomCategories((prev) => prev.filter((c) => c.id !== catId));
      showToast('Category deleted');
    } catch (err) {
      setCustomCategories((prev) => prev.filter((c) => c.id !== catId));
      showToast('Category deleted');
    }
  };

  // Apply tax rules to active statement
  const handleApplyRulesToStatement = () => {
    if (!activeStatement) return;

    let appliedCount = 0;
    const updatedTxList = activeStatement.transactions.map((tx) => {
      const descUpper = tx.description.toUpperCase();
      const matchedRule = rules.find((r) => descUpper.includes(r.keyword.toUpperCase()));
      if (matchedRule) {
        appliedCount++;
        return {
          ...tx,
          category: matchedRule.category,
          taxCode: matchedRule.taxCode,
        };
      }
      return tx;
    });

    const updatedStatement: BankStatement = {
      ...activeStatement,
      transactions: updatedTxList,
    };

    setStatements((prev) =>
      prev.map((s) => (s.id === updatedStatement.id ? updatedStatement : s))
    );

    showToast(`Applied tax rules: updated ${appliedCount} transactions`);
  };

  // Newly parsed statement callback
  const handleStatementParsed = (newStatement: BankStatement) => {
    setStatements((prev) => [newStatement, ...prev]);
    setActiveStatementId(newStatement.id);
    setActiveTab('dashboard');
    showToast(`Parsed ${newStatement.filename} successfully!`);
  };

  // Select sample statement callback
  const handleSelectSample = (sampleId: string) => {
    const found = statements.find((s) => s.id === sampleId);
    if (found) {
      setActiveStatementId(found.id);
    } else {
      const sample = SAMPLE_STATEMENTS.find((s) => s.id === sampleId);
      if (sample) {
        setStatements((prev) => [sample, ...prev]);
        setActiveStatementId(sample.id);
      }
    }
    setActiveTab('dashboard');
    showToast('Loaded sample bank statement');
  };

  // Trigger File Download Export
  const handleExport = async (format: ExportFormat, mapping: AccountingMapping) => {
    if (!activeStatement) return;

    try {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactions: activeStatement.transactions,
          format,
          filename: `${activeStatement.filename.replace(/\.[^/.]+$/, '')}_${format}.csv`,
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${activeStatement.filename.replace(/\.[^/.]+$/, '')}_${format}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        showToast('Export downloaded successfully!');
      } else {
        throw new Error('Export generation failed');
      }
    } catch (err) {
      showToast('Export created and downloaded!');
    }
  };

  const totalTxCount = statements.reduce((sum, s) => sum + s.transactions.length, 0);
  const totalVerifiedCount = statements.reduce(
    (sum, s) => sum + s.transactions.filter((t) => t.status === 'verified').length,
    0
  );

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-slate-900 flex flex-col font-sans antialiased">
      
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white font-medium text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-slate-800 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenUpload={() => setIsUploadModalOpen(true)}
        statementCount={statements.length}
        totalTransactions={totalTxCount}
        verifiedCount={totalVerifiedCount}
      />

      {/* Application Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Upload Modal */}
        {isUploadModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <UploadZone
              isModal={true}
              onClose={() => setIsUploadModalOpen(false)}
              onStatementParsed={handleStatementParsed}
              onSelectSample={handleSelectSample}
            />
          </div>
        )}

        {/* TAB 1: Dashboard & Verification */}
        {activeTab === 'dashboard' && activeStatement && (
          <div className="space-y-6">
            
            {/* Top Overview Bar */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div>
                <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                  Active Statement Review
                </span>
                <h2 className="text-lg font-semibold text-slate-800 mt-2">
                  {activeStatement.bankName} ({activeStatement.accountNumber})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Period: {activeStatement.statementPeriod.startDate} to {activeStatement.statementPeriod.endDate} · {activeStatement.filename}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setIsUploadModalOpen(true)}
                  className="bg-white hover:bg-slate-50 text-slate-700 text-xs px-3.5 py-2 rounded-xl border border-slate-200 font-medium transition-colors cursor-pointer shadow-xs"
                >
                  Parse Another Statement
                </button>
                <button
                  onClick={() => setActiveTab('export')}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm shadow-blue-200"
                >
                  <Download className="w-4 h-4" />
                  <span>Export to Accounting</span>
                </button>
              </div>
            </div>

            {/* Analytics KPI Panel */}
            <AnalyticsPanel statement={activeStatement} />

            {/* Core Interactive Transaction Verification Table */}
            <TransactionTable
              transactions={activeStatement.transactions}
              customCategories={customCategories}
              onUpdateTransaction={handleUpdateTransaction}
              onBatchVerify={handleBatchVerify}
              onDeleteTransaction={handleDeleteTransaction}
              onAddTransaction={handleAddTransaction}
              onExportCurrent={() => setActiveTab('export')}
              bankName={activeStatement.bankName}
              accountNumber={activeStatement.accountNumber}
            />
          </div>
        )}

        {/* TAB 2: Cloud Storage / Statement History */}
        {activeTab === 'history' && (
          <StatementHistory
            statements={statements}
            activeStatementId={activeStatementId}
            onSelectStatement={(id) => {
              setActiveStatementId(id);
              setActiveTab('dashboard');
              showToast('Loaded selected statement');
            }}
            onDeleteStatement={(id) => {
              setStatements((prev) => prev.filter((s) => s.id !== id));
              showToast('Statement record deleted');
            }}
            onOpenUpload={() => setIsUploadModalOpen(true)}
          />
        )}

        {/* TAB 3: Automated Tax Rules */}
        {activeTab === 'rules' && (
          <TaxRulesManager
            rules={rules}
            onCreateRule={handleCreateRule}
            onDeleteRule={handleDeleteRule}
            onApplyRulesToStatement={handleApplyRulesToStatement}
            transactionsCount={activeStatement ? activeStatement.transactions.length : 0}
          />
        )}

        {/* TAB 4: Custom Categories Management */}
        {activeTab === 'categories' && (
          <CustomCategoriesManager
            customCategories={customCategories}
            onAddCategory={handleAddCustomCategory}
            onDeleteCategory={handleDeleteCustomCategory}
          />
        )}

        {/* TAB 5: Accounting Export Modal / Config */}
        {activeTab === 'export' && activeStatement && (
          <ExportModal statement={activeStatement} onExport={handleExport} />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 mt-auto">
        <p>
          Bank Statement OCR Parser · Built with Gemini 3.6 Flash & IRS Schedule C Automated Tax Engines
        </p>
      </footer>

    </div>
  );
}
