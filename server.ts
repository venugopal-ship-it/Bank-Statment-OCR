import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import Papa from 'papaparse';
import { SAMPLE_STATEMENTS } from './src/lib/sampleStatements';
import { DEFAULT_KEYWORD_RULES, autoSuggestCategory } from './src/lib/taxCategories';
import { BANK_FORMAT_PROFILES, getBankProfile } from './src/lib/bankFormats';
import { INITIAL_CUSTOM_CATEGORIES } from './src/lib/customCategories';

const app = express();
const PORT = 3000;

// Enable large JSON body parsing for document uploads (PDF/Images as Base64)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Ensure data directory exists for persistent storage
const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const STATEMENTS_FILE = path.join(DATA_DIR, 'statements.json');
const RULES_FILE = path.join(DATA_DIR, 'rules.json');
const CATEGORIES_FILE = path.join(DATA_DIR, 'categories.json');

// Initialize local disk cache / seed data
function loadSavedStatements() {
  try {
    if (fs.existsSync(STATEMENTS_FILE)) {
      const data = fs.readFileSync(STATEMENTS_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error loading statements.json:', err);
  }
  // Default to sample statements if file doesn't exist
  fs.writeFileSync(STATEMENTS_FILE, JSON.stringify(SAMPLE_STATEMENTS, null, 2));
  return SAMPLE_STATEMENTS;
}

function saveStatements(statements: any[]) {
  try {
    fs.writeFileSync(STATEMENTS_FILE, JSON.stringify(statements, null, 2));
  } catch (err) {
    console.error('Error writing statements.json:', err);
  }
}

function loadSavedRules() {
  try {
    if (fs.existsSync(RULES_FILE)) {
      const data = fs.readFileSync(RULES_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Error loading rules.json:', err);
  }
  // Default rules
  const initialRules = DEFAULT_KEYWORD_RULES.map((r, i) => ({
    id: `rule_${i + 1}`,
    keyword: r.keyword,
    category: r.category,
    taxCode: r.taxCode,
    createdAt: new Date().toISOString(),
    matchCount: 0,
  }));
  fs.writeFileSync(RULES_FILE, JSON.stringify(initialRules, null, 2));
  return initialRules;
}

function saveRules(rules: any[]) {
  try {
    fs.writeFileSync(RULES_FILE, JSON.stringify(rules, null, 2));
  } catch (err) {
    console.error('Error writing rules.json:', err);
  }
}

function loadSavedCategories() {
  try {
    if (fs.existsSync(CATEGORIES_FILE)) {
      const data = fs.readFileSync(CATEGORIES_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Error loading categories.json:', err);
  }
  fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(INITIAL_CUSTOM_CATEGORIES, null, 2));
  return INITIAL_CUSTOM_CATEGORIES;
}

function saveCategories(categories: any[]) {
  try {
    fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(categories, null, 2));
  } catch (err) {
    console.error('Error writing categories.json:', err);
  }
}

// In-memory persistent states
let storedStatements = loadSavedStatements();
let storedRules = loadSavedRules();
let storedCategories = loadSavedCategories();

// Initialize Gemini API client safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment variables.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// ==========================================
// API ROUTES
// ==========================================

// Health Check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// GET Statements list
app.get('/api/statements', (_req, res) => {
  res.json({ success: true, statements: storedStatements });
});

// GET Single Statement
app.get('/api/statements/:id', (req, res) => {
  const stmt = storedStatements.find((s) => s.id === req.params.id);
  if (!stmt) {
    return res.status(404).json({ success: false, error: 'Statement not found' });
  }
  res.json({ success: true, statement: stmt });
});

// POST Save/Create Statement
app.post('/api/statements', (req, res) => {
  const { statement } = req.body;
  if (!statement || !statement.id) {
    return res.status(400).json({ success: false, error: 'Invalid statement object' });
  }
  const existingIndex = storedStatements.findIndex((s) => s.id === statement.id);
  if (existingIndex >= 0) {
    storedStatements[existingIndex] = statement;
  } else {
    storedStatements.unshift(statement);
  }
  saveStatements(storedStatements);
  res.json({ success: true, statement });
});

// PUT Update Statement
app.put('/api/statements/:id', (req, res) => {
  const { statement } = req.body;
  const index = storedStatements.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Statement not found' });
  }
  storedStatements[index] = { ...storedStatements[index], ...statement };
  saveStatements(storedStatements);
  res.json({ success: true, statement: storedStatements[index] });
});

// DELETE Statement
app.delete('/api/statements/:id', (req, res) => {
  storedStatements = storedStatements.filter((s) => s.id !== req.params.id);
  saveStatements(storedStatements);
  res.json({ success: true, message: 'Statement deleted' });
});

// GET Custom Rules
app.get('/api/rules', (_req, res) => {
  res.json({ success: true, rules: storedRules });
});

// POST Create Custom Rule
app.post('/api/rules', (req, res) => {
  const { keyword, category, taxCode } = req.body;
  if (!keyword || !category) {
    return res.status(400).json({ success: false, error: 'Keyword and category are required' });
  }
  const newRule = {
    id: `rule_${Date.now()}`,
    keyword: keyword.trim().toUpperCase(),
    category,
    taxCode: taxCode || 'SCH-C-18',
    createdAt: new Date().toISOString(),
    matchCount: 0,
  };
  storedRules.unshift(newRule);
  saveRules(storedRules);
  res.json({ success: true, rule: newRule, rules: storedRules });
});

// DELETE Custom Rule
app.delete('/api/rules/:id', (req, res) => {
  storedRules = storedRules.filter((r) => r.id !== req.params.id);
  saveRules(storedRules);
  res.json({ success: true, rules: storedRules });
});

// GET Custom Categories
app.get('/api/categories', (_req, res) => {
  res.json({ success: true, categories: storedCategories });
});

// POST Create Custom Category
app.post('/api/categories', (req, res) => {
  const { name, taxCode, schedule, description, color } = req.body;
  if (!name) {
    return res.status(400).json({ success: false, error: 'Category name is required' });
  }

  const existing = storedCategories.find((c) => c.name.toLowerCase() === name.trim().toLowerCase());
  if (existing) {
    return res.status(400).json({ success: false, error: 'A category with this name already exists' });
  }

  const newCat = {
    id: `cat_custom_${Date.now()}`,
    name: name.trim(),
    taxCode: taxCode || 'SCH-C-18',
    schedule: schedule || 'Schedule C',
    description: description || 'Custom user category',
    color: color || 'blue',
    isCustom: true,
    createdAt: new Date().toISOString(),
  };

  storedCategories.unshift(newCat);
  saveCategories(storedCategories);
  res.json({ success: true, category: newCat, categories: storedCategories });
});

// DELETE Custom Category
app.delete('/api/categories/:id', (req, res) => {
  storedCategories = storedCategories.filter((c) => c.id !== req.params.id);
  saveCategories(storedCategories);
  res.json({ success: true, categories: storedCategories });
});

// POST OCR Parse Bank Statement Document using Gemini AI (gemini-3.6-flash)
app.post('/api/parse-statement', async (req, res) => {
  try {
    const { fileBase64, mimeType, filename, bankFormatId } = req.body;

    if (!fileBase64 || !mimeType) {
      return res.status(400).json({
        success: false,
        error: 'Missing file payload (fileBase64 or mimeType).',
      });
    }

    const bankProfile = getBankProfile(bankFormatId || 'auto');
    const ai = getGeminiClient();

    // System prompt instructing high-precision financial OCR extraction adapted to bank format
    const promptText = `
You are an expert financial document parser and IRS Schedule C tax CPA.
Analyze the attached bank statement document (PDF or image).
${bankProfile.id !== 'auto' ? `Target Bank Format Profile: ${bankProfile.name} (${bankProfile.parsingGuide})` : 'Identify bank name dynamically.'}

Extract all metadata, balances, and every single transaction line item accurately.

Follow these rules carefully:
1. Identify the Bank Name (e.g. JPMorgan Chase, Bank of America, Wells Fargo, Citi, Mercury, Revolut, Silicon Valley Bank, Barclays, HSBC).
2. Account Number: extract or mask (e.g. ...8492).
3. Account Type: Checking, Savings, Business Checking, or Credit Card.
4. Statement Period: Start Date (YYYY-MM-DD) and End Date (YYYY-MM-DD). Date format in original document may be ${bankProfile.dateFormat !== 'Auto' ? bankProfile.dateFormat : 'MM/DD/YYYY or DD/MM/YYYY or YYYY-MM-DD'}, convert strictly to YYYY-MM-DD.
5. Starting Balance, Ending Balance, Total Deposits (positive sum), Total Withdrawals (positive sum).
6. Extract ALL transactions in sequential order:
   - Date: YYYY-MM-DD
   - Description: Exact merchant name/transaction text from document
   - Amount: Positive floating point number
   - Type: "deposit" for incoming payments/credits, "withdrawal" for outgoing payments/debits
   - Reference/Check Number if available
   - Balance after transaction if available
   - Confidence score between 0.80 and 1.00 reflecting visual legibility
   - Automated Tax Category: assign an IRS Schedule C category or custom category.
   - Tax Code: matching tax code (e.g., 'SCH-C-27a', 'SCH-C-18', 'SCH-C-24a', 'SCH-C-24b', 'INC-101', 'UNCAT-99').

Ensure every transaction listed on the document is included. Do not hallucinate transactions.
`;

    const imageOrPdfPart = {
      inlineData: {
        mimeType,
        data: fileBase64,
      },
    };

    // Define JSON Schema for Gemini structured output
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: {
        parts: [imageOrPdfPart, { text: promptText }],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            bankName: { type: Type.STRING },
            accountNumber: { type: Type.STRING },
            accountType: { type: Type.STRING },
            statementPeriod: {
              type: Type.OBJECT,
              properties: {
                startDate: { type: Type.STRING },
                endDate: { type: Type.STRING },
              },
            },
            summary: {
              type: Type.OBJECT,
              properties: {
                startingBalance: { type: Type.NUMBER },
                endingBalance: { type: Type.NUMBER },
                totalDeposits: { type: Type.NUMBER },
                totalWithdrawals: { type: Type.NUMBER },
                transactionCount: { type: Type.NUMBER },
              },
            },
            transactions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  description: { type: Type.STRING },
                  amount: { type: Type.NUMBER },
                  type: { type: Type.STRING },
                  category: { type: Type.STRING },
                  taxCode: { type: Type.STRING },
                  confidence: { type: Type.NUMBER },
                  referenceNumber: { type: Type.STRING },
                  balanceAfter: { type: Type.NUMBER },
                },
              },
            },
          },
        },
      },
    });

    const parsedJsonText = response.text || '{}';
    const extractedData = JSON.parse(parsedJsonText);

    // Determine detected bank format ID
    let detectedFormatId = bankFormatId && bankFormatId !== 'auto' ? bankFormatId : 'auto';
    if (detectedFormatId === 'auto' && extractedData.bankName) {
      const bn = extractedData.bankName.toLowerCase();
      if (bn.includes('chase')) detectedFormatId = 'chase';
      else if (bn.includes('america') || bn.includes('bofa')) detectedFormatId = 'bofa';
      else if (bn.includes('wells')) detectedFormatId = 'wells_fargo';
      else if (bn.includes('citi')) detectedFormatId = 'citibank';
      else if (bn.includes('mercury')) detectedFormatId = 'mercury';
      else if (bn.includes('silicon') || bn.includes('svb')) detectedFormatId = 'svb';
      else if (bn.includes('barclays')) detectedFormatId = 'barclays';
      else if (bn.includes('hsbc')) detectedFormatId = 'hsbc';
      else if (bn.includes('revolut')) detectedFormatId = 'revolut';
      else if (bn.includes('capital')) detectedFormatId = 'capital_one';
      else if (bn.includes('stripe') || bn.includes('paypal')) detectedFormatId = 'stripe_paypal';
    }

    // Apply custom rules if matches exist
    const rawTxList = extractedData.transactions || [];
    const processedTxList = rawTxList.map((tx: any, idx: number) => {
      let category = tx.category || 'Uncategorized Expense';
      let taxCode = tx.taxCode || 'UNCAT-99';

      // Check user custom rules
      const descUpper = (tx.description || '').toUpperCase();
      const matchedRule = storedRules.find((r) => descUpper.includes(r.keyword.toUpperCase()));
      if (matchedRule) {
        category = matchedRule.category;
        taxCode = matchedRule.taxCode;
        matchedRule.matchCount += 1;
      } else if (!tx.category || tx.category === 'Uncategorized Expense') {
        const auto = autoSuggestCategory(tx.description || '', tx.type === 'deposit' ? 'deposit' : 'withdrawal');
        category = auto.category;
        taxCode = auto.taxCode;
      }

      return {
        id: `tx_${Date.now()}_${idx}`,
        date: tx.date || new Date().toISOString().split('T')[0],
        description: tx.description || 'Transaction',
        amount: Math.abs(tx.amount || 0),
        type: tx.type === 'deposit' ? 'deposit' : 'withdrawal',
        category,
        taxCode,
        confidence: typeof tx.confidence === 'number' ? tx.confidence : 0.95,
        referenceNumber: tx.referenceNumber || '',
        balanceAfter: typeof tx.balanceAfter === 'number' ? tx.balanceAfter : undefined,
        status: 'unverified',
        notes: '',
      };
    });

    saveRules(storedRules);

    // Build complete BankStatement object
    const newStatement = {
      id: `stmt_${Date.now()}`,
      filename: filename || 'Uploaded_Statement.pdf',
      fileType: mimeType.includes('pdf') ? 'pdf' : mimeType.includes('png') ? 'png' : 'jpg',
      fileSize: Math.round((fileBase64.length * 3) / 4),
      uploadDate: new Date().toISOString(),
      bankName: extractedData.bankName || 'Bank / Financial Institution',
      bankFormatId: detectedFormatId,
      accountNumber: extractedData.accountNumber || '...0000',
      accountType: extractedData.accountType || 'Business Checking',
      statementPeriod: extractedData.statementPeriod || {
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
      },
      summary: extractedData.summary || {
        startingBalance: 0,
        endingBalance: 0,
        totalDeposits: processedTxList.filter((t: any) => t.type === 'deposit').reduce((acc: number, t: any) => acc + t.amount, 0),
        totalWithdrawals: processedTxList.filter((t: any) => t.type === 'withdrawal').reduce((acc: number, t: any) => acc + t.amount, 0),
        transactionCount: processedTxList.length,
      },
      transactions: processedTxList,
      status: 'ready',
      previewDataUrl: mimeType.startsWith('image/') ? `data:${mimeType};base64,${fileBase64}` : undefined,
    };

    // Save to persistent file storage
    storedStatements.unshift(newStatement);
    saveStatements(storedStatements);

    return res.json({
      success: true,
      statement: newStatement,
    });
  } catch (error: any) {
    console.error('OCR Parsing Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to parse bank statement document via AI OCR.',
    });
  }
});

// POST Export CSV / QuickBooks / Xero File
app.post('/api/export', (req, res) => {
  try {
    const { transactions, format, filename } = req.body;
    if (!Array.isArray(transactions)) {
      return res.status(400).json({ success: false, error: 'Transactions array is required' });
    }

    let csvContent = '';
    const exportFileName = filename || `bank_statement_export_${Date.now()}.csv`;

    if (format === 'quickbooks_qbo' || format === 'quickbooks_csv') {
      // QuickBooks CSV standard import format: Date, Description, Amount
      const qbData = transactions.map((t: any) => ({
        Date: t.date,
        Description: t.description,
        Amount: t.type === 'withdrawal' ? -Math.abs(t.amount) : Math.abs(t.amount),
        Category: t.category,
        TaxCode: t.taxCode,
        Status: t.status,
      }));
      csvContent = Papa.unparse(qbData);
    } else if (format === 'xero_csv') {
      // Xero Bank Statement CSV: *Date, *Amount, Payee, Description, Reference, Cheque Number
      const xeroData = transactions.map((t: any) => ({
        '*Date': t.date,
        '*Amount': t.type === 'withdrawal' ? -Math.abs(t.amount) : Math.abs(t.amount),
        Payee: t.description,
        Description: t.description,
        Reference: t.referenceNumber || t.id,
        'Tax Code': t.taxCode,
        'Account Code': t.category,
      }));
      csvContent = Papa.unparse(xeroData);
    } else {
      // Standard Detailed CSV
      const stdData = transactions.map((t: any) => ({
        'Transaction ID': t.id,
        Date: t.date,
        Description: t.description,
        Amount: t.amount,
        Type: t.type,
        'Tax Category': t.category,
        'IRS Tax Code': t.taxCode,
        Status: t.status,
        Confidence: `${Math.round((t.confidence || 1) * 100)}%`,
        'Reference No': t.referenceNumber || '',
        Notes: t.notes || '',
      }));
      csvContent = Papa.unparse(stdData);
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${exportFileName}"`);
    return res.send(csvContent);
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Start Server with Vite Middleware in Dev or Static in Prod
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
