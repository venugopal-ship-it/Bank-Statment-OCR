import React, { useState, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  Image as ImageIcon, 
  CheckCircle2, 
  Loader2, 
  Sparkles, 
  AlertCircle,
  X,
  FileCheck2,
  ArrowRight,
  Building2,
  ChevronDown,
  Info
} from 'lucide-react';
import { BankStatement } from '../types';
import { BANK_FORMAT_PROFILES, getBankProfile } from '../lib/bankFormats';

interface UploadZoneProps {
  onStatementParsed: (statement: BankStatement) => void;
  onSelectSample: (statementId: string) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export const UploadZone: React.FC<UploadZoneProps> = ({
  onStatementParsed,
  onSelectSample,
  onClose,
  isModal = false,
}) => {
  const [selectedBankFormatId, setSelectedBankFormatId] = useState<string>('auto');
  const [showBankSelector, setShowBankSelector] = useState(false);
  
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parseStep, setParseStep] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeBankProfile = getBankProfile(selectedBankFormatId);

  const handleFileChange = async (file: File) => {
    setError(null);
    if (!file) return;

    const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Unsupported file type. Please upload a PDF, JPG, or PNG bank statement.');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError('File size exceeds 20MB limit. Please upload a smaller document.');
      return;
    }

    setFileName(file.name);
    setIsParsing(true);
    setParseStep(`Initializing ${activeBankProfile.shortName} format analyzer & Gemini 3.6 Flash...`);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const resultString = reader.result as string;
          const base64Data = resultString.split(',')[1];

          setParseStep(`Extracting ${activeBankProfile.shortName} tables, date formats & amounts...`);

          const response = await fetch('/api/parse-statement', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileBase64: base64Data,
              mimeType: file.type,
              filename: file.name,
              bankFormatId: selectedBankFormatId,
            }),
          });

          setParseStep('Applying tax categorization rules & verifying totals...');

          const data = await response.json();

          if (!data.success) {
            throw new Error(data.error || 'Failed to parse bank statement.');
          }

          setParseStep('Extraction complete!');
          setTimeout(() => {
            setIsParsing(false);
            onStatementParsed(data.statement);
            if (onClose) onClose();
          }, 600);
        } catch (err: any) {
          setError(err.message || 'Error parsing document.');
          setIsParsing(false);
        }
      };

      reader.onerror = () => {
        setError('Failed to read file from disk.');
        setIsParsing(false);
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      setError(err.message || 'Unexpected error occurred.');
      setIsParsing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className={`bg-white border border-slate-200 rounded-2xl p-6 text-slate-800 ${isModal ? 'max-w-2xl w-full mx-auto shadow-xl relative' : 'shadow-sm'}`}>
      
      {/* Modal Close Button */}
      {isModal && onClose && (
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Parse Bank Statement Document</h2>
          <p className="text-xs text-slate-500">
            Upload PDF, JPG, or PNG statement for instant AI OCR transaction extraction & Schedule C tax categorization
          </p>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Bank Format Selector */}
      <div className="mb-5 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
          <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-blue-600" />
            <span>Bank Document Format:</span>
          </label>
          <span className="text-[11px] text-slate-500 font-medium">
            Active Format: <strong className="text-blue-700">{activeBankProfile.name}</strong>
          </span>
        </div>

        <select
          value={selectedBankFormatId}
          onChange={(e) => setSelectedBankFormatId(e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-2xs cursor-pointer"
        >
          {BANK_FORMAT_PROFILES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — ({p.country} · Date: {p.dateFormat})
            </option>
          ))}
        </select>

        <p className="text-[11px] text-slate-500 mt-2 leading-relaxed flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
          <span>{activeBankProfile.description}</span>
        </p>
      </div>

      {/* Parsing Loading State */}
      {isParsing ? (
        <div className="py-12 px-6 border-2 border-dashed border-blue-300 rounded-2xl bg-blue-50/30 text-center flex flex-col items-center justify-center">
          <div className="relative mb-4">
            <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 animate-pulse">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
            <Sparkles className="w-5 h-5 text-blue-500 absolute -top-1 -right-1 animate-bounce" />
          </div>
          <h3 className="font-semibold text-slate-800 text-base mb-1">Parsing {fileName}</h3>
          <p className="text-xs text-blue-600 font-medium max-w-md">{parseStep}</p>
          <div className="mt-4 w-64 bg-slate-200 h-1.5 rounded-full overflow-hidden">
            <div className="bg-blue-600 h-full animate-pulse w-3/4 rounded-full" />
          </div>
        </div>
      ) : (
        <>
          {/* File Upload Drop Area */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-blue-500 bg-blue-50/50 scale-[1.01]'
                : 'border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-slate-50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileChange(e.target.files[0]);
                }
              }}
            />

            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 mx-auto flex items-center justify-center mb-3 group-hover:scale-110 transition-transform border border-blue-100">
              <Upload className="w-6 h-6" />
            </div>

            <p className="text-sm font-medium text-slate-800 mb-1">
              Drag & drop your bank statement here, or <span className="text-blue-600 font-semibold underline underline-offset-2">browse files</span>
            </p>
            <p className="text-xs text-slate-500 mb-4">
              Supports <strong className="text-slate-700">PDF, JPG, PNG</strong> up to 20MB
            </p>

            <div className="flex items-center justify-center gap-4 text-xs text-slate-500 border-t border-slate-200/80 pt-3 max-w-sm mx-auto">
              <span className="flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-slate-400" /> PDF Statements
              </span>
              <span className="flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5 text-slate-400" /> Scanned Photos/JPG
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Auto-Tax Categorized
              </span>
            </div>
          </div>

          {/* Quick Pre-loaded Sample Statements */}
          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Don't have a statement on hand? Test with pre-loaded bank statements:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onSelectSample('stmt_sample_chase_01');
                  if (onClose) onClose();
                }}
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-200 transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                    <FileCheck2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-800 group-hover:text-blue-700">Chase Business Checking</h4>
                    <p className="text-[11px] text-slate-500">16 transactions · $31.5k deposits</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectSample('stmt_sample_bofa_02');
                  if (onClose) onClose();
                }}
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-200 transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                    <FileCheck2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-800 group-hover:text-blue-700">Bank of America Commercial</h4>
                    <p className="text-[11px] text-slate-500">8 transactions · May statement</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
