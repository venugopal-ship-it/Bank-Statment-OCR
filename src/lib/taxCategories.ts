import { TaxCategoryDefinition } from '../types';

export const TAX_CATEGORIES: TaxCategoryDefinition[] = [
  {
    name: 'Advertising & Marketing',
    taxCode: 'SCH-C-08',
    schedule: 'Schedule C',
    description: 'Online ads, sponsorships, domain names, print marketing, SEO services',
    quickbooksAccount: '6010 · Advertising & Promotion',
    xeroAccountCode: '400',
  },
  {
    name: 'Car & Truck Expenses',
    taxCode: 'SCH-C-09',
    schedule: 'Schedule C',
    description: 'Fuel, auto repairs, parking, tolls, vehicle registration',
    quickbooksAccount: '6110 · Automobile Expense',
    xeroAccountCode: '404',
  },
  {
    name: 'Commissions & Fees',
    taxCode: 'SCH-C-10',
    schedule: 'Schedule C',
    description: 'Stripe/PayPal merchant fees, sales commissions, referral fees',
    quickbooksAccount: '6180 · Merchant Service Fees',
    xeroAccountCode: '408',
  },
  {
    name: 'Contract Labor / Subcontractors',
    taxCode: 'SCH-C-11',
    schedule: 'Schedule C',
    description: 'Independent contractors, Upwork, Fiverr, freelance designers/developers',
    quickbooksAccount: '6200 · Contract Labor',
    xeroAccountCode: '412',
  },
  {
    name: 'Depletion & Depreciation',
    taxCode: 'SCH-C-12',
    schedule: 'Schedule C',
    description: 'Capital asset depreciation',
    quickbooksAccount: '6230 · Depreciation Expense',
    xeroAccountCode: '416',
  },
  {
    name: 'Insurance (Business)',
    taxCode: 'SCH-C-15',
    schedule: 'Schedule C',
    description: 'General liability, professional indemnity, cyber insurance',
    quickbooksAccount: '6330 · Insurance Expense',
    xeroAccountCode: '420',
  },
  {
    name: 'Interest Paid',
    taxCode: 'SCH-C-16',
    schedule: 'Schedule C',
    description: 'Business credit card interest, loan interest',
    quickbooksAccount: '6340 · Interest Expense',
    xeroAccountCode: '425',
  },
  {
    name: 'Legal & Professional Services',
    taxCode: 'SCH-C-17',
    schedule: 'Schedule C',
    description: 'Attorneys, accountants, CPA tax prep, bookkeeping fees',
    quickbooksAccount: '6410 · Legal & Professional Fees',
    xeroAccountCode: '429',
  },
  {
    name: 'Office Expenses & Stationaries',
    taxCode: 'SCH-C-18',
    schedule: 'Schedule C',
    description: 'Paper, printer ink, office desks, shipping supplies, USPS/FedEx',
    quickbooksAccount: '6500 · Office Supplies',
    xeroAccountCode: '433',
  },
  {
    name: 'Rent or Lease (Vehicles, Machinery)',
    taxCode: 'SCH-C-20a',
    schedule: 'Schedule C',
    description: 'Equipment rental, vehicle leasing',
    quickbooksAccount: '6710 · Equipment Rental',
    xeroAccountCode: '440',
  },
  {
    name: 'Rent or Lease (Other Business Property)',
    taxCode: 'SCH-C-20b',
    schedule: 'Schedule C',
    description: 'Office rent, WeWork, storage unit rent',
    quickbooksAccount: '6720 · Rent Expense',
    xeroAccountCode: '441',
  },
  {
    name: 'Repairs & Maintenance',
    taxCode: 'SCH-C-21',
    schedule: 'Schedule C',
    description: 'Computer repairs, office maintenance, building upkeep',
    quickbooksAccount: '6810 · Repairs & Maintenance',
    xeroAccountCode: '445',
  },
  {
    name: 'Supplies & Tools',
    taxCode: 'SCH-C-22',
    schedule: 'Schedule C',
    description: 'Hardware, cables, small tools consumed in business',
    quickbooksAccount: '6860 · Supplies',
    xeroAccountCode: '450',
  },
  {
    name: 'Taxes & Licenses',
    taxCode: 'SCH-C-23',
    schedule: 'Schedule C',
    description: 'State filing fees, business licenses, sales tax remittance',
    quickbooksAccount: '6910 · Taxes & Licenses',
    xeroAccountCode: '455',
  },
  {
    name: 'Travel & Lodging',
    taxCode: 'SCH-C-24a',
    schedule: 'Schedule C',
    description: 'Airfare, hotels, Airbnb, rideshares (Uber/Lyft), train tickets for business travel',
    quickbooksAccount: '7010 · Travel Expense',
    xeroAccountCode: '461',
  },
  {
    name: 'Meals (50% Business Deduction)',
    taxCode: 'SCH-C-24b',
    schedule: 'Schedule C',
    description: 'Client dinners, team lunches, coffee meetings, DoorDash for team',
    quickbooksAccount: '7050 · Meals & Entertainment',
    xeroAccountCode: '465',
  },
  {
    name: 'Utilities & Internet',
    taxCode: 'SCH-C-25',
    schedule: 'Schedule C',
    description: 'Electricity, gas, water, business internet (Comcast/Verizon)',
    quickbooksAccount: '7110 · Utilities',
    xeroAccountCode: '470',
  },
  {
    name: 'Software, SaaS & Cloud Computing',
    taxCode: 'SCH-C-27a',
    schedule: 'Schedule C',
    description: 'AWS, Google Cloud, GitHub, Slack, Zoom, OpenAI, Adobe Creative Cloud',
    quickbooksAccount: '6520 · Software & Apps Subscriptions',
    xeroAccountCode: '475',
  },
  {
    name: 'Telecommunications & Phone',
    taxCode: 'SCH-C-27b',
    schedule: 'Schedule C',
    description: 'AT&T, Verizon, T-Mobile, VoIP services',
    quickbooksAccount: '7150 · Telephone Expense',
    xeroAccountCode: '480',
  },
  {
    name: 'Gross Receipts / Revenue (Income)',
    taxCode: 'INC-101',
    schedule: 'General Income',
    description: 'Client payments, Stripe payouts, invoice settlements, consulting sales',
    quickbooksAccount: '4000 · Service Sales Revenue',
    xeroAccountCode: '200',
  },
  {
    name: 'Interest Income',
    taxCode: 'INC-102',
    schedule: 'General Income',
    description: 'Bank account interest earned',
    quickbooksAccount: '4200 · Interest Income',
    xeroAccountCode: '260',
  },
  {
    name: 'Owner Draw / Equity Transfer',
    taxCode: 'EQ-301',
    schedule: 'Schedule C',
    description: 'Transfer to personal account, owner distribution',
    quickbooksAccount: '3010 · Owner Drawing',
    xeroAccountCode: '800',
  },
  {
    name: 'Uncategorized Expense',
    taxCode: 'UNCAT-99',
    schedule: 'Schedule C',
    description: 'Requires user verification or rule match',
    quickbooksAccount: '9999 · Uncategorized Expense',
    xeroAccountCode: '999',
  },
];

export const DEFAULT_KEYWORD_RULES = [
  { keyword: 'AWS', category: 'Software, SaaS & Cloud Computing', taxCode: 'SCH-C-27a' },
  { keyword: 'AMAZON WEB SERVICES', category: 'Software, SaaS & Cloud Computing', taxCode: 'SCH-C-27a' },
  { keyword: 'SLACK', category: 'Software, SaaS & Cloud Computing', taxCode: 'SCH-C-27a' },
  { keyword: 'ZOOM', category: 'Software, SaaS & Cloud Computing', taxCode: 'SCH-C-27a' },
  { keyword: 'GITHUB', category: 'Software, SaaS & Cloud Computing', taxCode: 'SCH-C-27a' },
  { keyword: 'GOOGLE CLOUD', category: 'Software, SaaS & Cloud Computing', taxCode: 'SCH-C-27a' },
  { keyword: 'OPENAI', category: 'Software, SaaS & Cloud Computing', taxCode: 'SCH-C-27a' },
  { keyword: 'ADOBE', category: 'Software, SaaS & Cloud Computing', taxCode: 'SCH-C-27a' },
  { keyword: 'FIGMA', category: 'Software, SaaS & Cloud Computing', taxCode: 'SCH-C-27a' },
  { keyword: 'NOTION', category: 'Software, SaaS & Cloud Computing', taxCode: 'SCH-C-27a' },
  { keyword: 'UBER', category: 'Travel & Lodging', taxCode: 'SCH-C-24a' },
  { keyword: 'LYFT', category: 'Travel & Lodging', taxCode: 'SCH-C-24a' },
  { keyword: 'DELTA', category: 'Travel & Lodging', taxCode: 'SCH-C-24a' },
  { keyword: 'AIRBNB', category: 'Travel & Lodging', taxCode: 'SCH-C-24a' },
  { keyword: 'MARRIOTT', category: 'Travel & Lodging', taxCode: 'SCH-C-24a' },
  { keyword: 'STARBUCKS', category: 'Meals (50% Business Deduction)', taxCode: 'SCH-C-24b' },
  { keyword: 'DOORDASH', category: 'Meals (50% Business Deduction)', taxCode: 'SCH-C-24b' },
  { keyword: 'UBER EATS', category: 'Meals (50% Business Deduction)', taxCode: 'SCH-C-24b' },
  { keyword: 'SWEETGREEN', category: 'Meals (50% Business Deduction)', taxCode: 'SCH-C-24b' },
  { keyword: 'STAPLES', category: 'Office Expenses & Stationaries', taxCode: 'SCH-C-18' },
  { keyword: 'FEDEX', category: 'Office Expenses & Stationaries', taxCode: 'SCH-C-18' },
  { keyword: 'USPS', category: 'Office Expenses & Stationaries', taxCode: 'SCH-C-18' },
  { keyword: 'UPS', category: 'Office Expenses & Stationaries', taxCode: 'SCH-C-18' },
  { keyword: 'STRIPE', category: 'Gross Receipts / Revenue (Income)', taxCode: 'INC-101' },
  { keyword: 'PAYPAL INVOICE', category: 'Gross Receipts / Revenue (Income)', taxCode: 'INC-101' },
  { keyword: 'CLIENT PAYMENT', category: 'Gross Receipts / Revenue (Income)', taxCode: 'INC-101' },
  { keyword: 'ACH DEPOSIT', category: 'Gross Receipts / Revenue (Income)', taxCode: 'INC-101' },
  { keyword: 'WIRE TRANSFER IN', category: 'Gross Receipts / Revenue (Income)', taxCode: 'INC-101' },
  { keyword: 'WEWORK', category: 'Rent or Lease (Other Business Property)', taxCode: 'SCH-C-20b' },
  { keyword: 'COMCAST', category: 'Utilities & Internet', taxCode: 'SCH-C-25' },
  { keyword: 'VERIZON', category: 'Telecommunications & Phone', taxCode: 'SCH-C-27b' },
  { keyword: 'AT&T', category: 'Telecommunications & Phone', taxCode: 'SCH-C-27b' },
  { keyword: 'UPWORK', category: 'Contract Labor / Subcontractors', taxCode: 'SCH-C-11' },
  { keyword: 'FIVERR', category: 'Contract Labor / Subcontractors', taxCode: 'SCH-C-11' },
  { keyword: 'GUSTO PAYROLL', category: 'Contract Labor / Subcontractors', taxCode: 'SCH-C-11' },
];

export function autoSuggestCategory(description: string, type: 'deposit' | 'withdrawal'): { category: string; taxCode: string } {
  const upper = description.toUpperCase();
  
  if (type === 'deposit') {
    if (upper.includes('INTEREST')) {
      return { category: 'Interest Income', taxCode: 'INC-102' };
    }
    return { category: 'Gross Receipts / Revenue (Income)', taxCode: 'INC-101' };
  }

  for (const rule of DEFAULT_KEYWORD_RULES) {
    if (upper.includes(rule.keyword)) {
      return { category: rule.category, taxCode: rule.taxCode };
    }
  }

  return { category: 'Uncategorized Expense', taxCode: 'UNCAT-99' };
}
