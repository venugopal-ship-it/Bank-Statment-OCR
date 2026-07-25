export type TransactionType = 'deposit' | 'withdrawal';

export type TransactionStatus = 'unverified' | 'verified' | 'flagged';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  taxCode: string;
  confidence: number; // 0.0 - 1.0
  referenceNumber?: string;
  balanceAfter?: number;
  status: TransactionStatus;
  notes?: string;
  isEdited?: boolean;
}

export interface StatementSummary {
  startingBalance: number;
  endingBalance: number;
  totalDeposits: number;
  totalWithdrawals: number;
  transactionCount: number;
}

export interface StatementPeriod {
  startDate: string;
  endDate: string;
}

export interface BankStatement {
  id: string;
  filename: string;
  fileType: 'pdf' | 'jpg' | 'png' | 'sample';
  fileSize: number;
  uploadDate: string;
  bankName: string;
  bankFormatId?: string;
  accountNumber: string;
  accountType: 'Checking' | 'Savings' | 'Credit Card' | 'Business Checking' | 'Unknown';
  statementPeriod: StatementPeriod;
  summary: StatementSummary;
  transactions: Transaction[];
  status: 'processing' | 'ready' | 'error';
  errorMessage?: string;
  previewDataUrl?: string;
}

export interface BankFormatProfile {
  id: string;
  name: string;
  shortName: string;
  country: string;
  dateFormat: string;
  description: string;
  badgeBg: string;
  badgeText: string;
  parsingGuide: string;
  logoIconName?: string;
}

export interface CustomCategory {
  id: string;
  name: string;
  taxCode: string;
  schedule?: string;
  description: string;
  color: string;
  isCustom: boolean;
  createdAt: string;
}

export interface TaxCategoryDefinition {
  name: string;
  taxCode: string;
  schedule: 'Schedule C' | 'Schedule E' | '1040' | 'Form 1120' | 'General Income';
  description: string;
  quickbooksAccount: string;
  xeroAccountCode: string;
}

export interface TaxRule {
  id: string;
  keyword: string;
  category: string;
  taxCode: string;
  createdAt: string;
  matchCount: number;
}

export type ExportFormat = 'standard_csv' | 'quickbooks_qbo' | 'quickbooks_csv' | 'xero_csv' | 'json';

export interface AccountingMapping {
  quickBooksBankAccountId: string;
  quickBooksDefaultExpenseAccount: string;
  quickBooksDefaultIncomeAccount: string;
  xeroBankAccountId: string;
  xeroDefaultExpenseCode: string;
  xeroDefaultIncomeCode: string;
}

export interface ExportOptions {
  format: ExportFormat;
  onlyVerified: boolean;
  dateFormat: 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD/MM/YYYY';
  includeNotes: boolean;
  includeConfidence: boolean;
  mapping: AccountingMapping;
}
