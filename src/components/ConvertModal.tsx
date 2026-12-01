import React, { useState } from 'react';
import { X, Copy, Check, FileCode, Code, Database, Binary, Download } from 'lucide-react';
import { jsonToYaml, jsonToXml, jsonToBase64, base64ToJson } from '../utils/converters';
import { jsonToCsv } from '../utils/csvConverter';

interface ConvertModalProps {
  isOpen: boolean;
  onClose: () => void;
  jsonText: string;
  parsedData: any;
  onImportConvertedJson?: (jsonStr: string) => void;
}

type TargetFormat = 'yaml' | 'xml' | 'csv' | 'base64' | 'b64tojson';

export const ConvertModal: React.FC<ConvertModalProps> = ({
  isOpen,
  onClose,
  jsonText,
  parsedData,
  onImportConvertedJson,
}) => {
  const [format, setFormat] = useState<TargetFormat>('yaml');
  const [copied, setCopied] = useState(false);
  const [b64Input, setB64Input] = useState('');

  if (!isOpen) return null;

  let convertedOutput = '';
  let errorMsg = '';

  try {
    if (format === 'yaml') {
      convertedOutput = jsonToYaml(parsedData || {});
    } else if (format === 'xml') {
      convertedOutput = jsonToXml(parsedData || {});
    } else if (format === 'csv') {
      if (parsedData) {
        const res = jsonToCsv(parsedData);
        if (res.error) {
          errorMsg = res.error;
        } else {
          convertedOutput = res.csv;
        }
      } else {
        errorMsg = 'Valid JSON array or object is required for CSV conversion.';
      }
    } else if (format === 'base64') {
      convertedOutput = jsonToBase64(jsonText);
    } else if (format === 'b64tojson') {
      if (b64Input) {
        convertedOutput = base64ToJson(b64Input);
      } else {
        convertedOutput = '// Enter Base64 string below to decode into JSON...';
      }
    }
  } catch (err: any) {
    errorMsg = err.message || 'Conversion failed.';
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(convertedOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const extMap: Record<TargetFormat, string> = {
      yaml: 'yaml',
      xml: 'xml',
      csv: 'csv',
      base64: 'txt',
      b64tojson: 'json',
    };
    const mimeMap: Record<TargetFormat, string> = {
      yaml: 'text/yaml',
      xml: 'application/xml',
      csv: 'text/csv',
      base64: 'text/plain',
      b64tojson: 'application/json',
    };

    const blob = new Blob([convertedOutput], { type: mimeMap[format] });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `converted-jsonexa.${extMap[format]}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportDecoded = () => {
    if (format === 'b64tojson' && convertedOutput && onImportConvertedJson && !errorMsg) {
      onImportConvertedJson(convertedOutput);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-neutral-900 dark:text-neutral-100">
                Multi-Format Converter
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Convert JSON to YAML, XML, CSV, Base64 & vice versa
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Format Selector Tabs */}
        <div className="p-3 sm:p-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-950/50 flex flex-wrap gap-1.5 sm:gap-2">
          <button
            onClick={() => setFormat('yaml')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              format === 'yaml'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 hover:border-indigo-400'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>YAML</span>
          </button>

          <button
            onClick={() => setFormat('xml')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              format === 'xml'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 hover:border-indigo-400'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>XML</span>
          </button>

          <button
            onClick={() => setFormat('csv')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              format === 'csv'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 hover:border-emerald-400'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          <button
            onClick={() => setFormat('base64')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              format === 'base64'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 hover:border-indigo-400'
            }`}
          >
            <Binary className="w-3.5 h-3.5" />
            <span>Encode B64</span>
          </button>

          <button
            onClick={() => setFormat('b64tojson')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              format === 'b64tojson'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 hover:border-amber-400'
            }`}
          >
            <Binary className="w-3.5 h-3.5" />
            <span>Decode B64</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-3 flex-1">
          {format === 'b64tojson' && (
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Paste Base64 Encoded String:
              </label>
              <textarea
                value={b64Input}
                onChange={(e) => setB64Input(e.target.value)}
                placeholder="Paste encoded Base64 string here..."
                rows={3}
                className="w-full p-2.5 text-xs font-mono bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          )}

          {errorMsg ? (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-medium">
              {errorMsg}
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                  Converted Output ({format.toUpperCase()}):
                </span>
                <span className="text-[11px] text-neutral-400 font-mono">
                  {convertedOutput.length} characters
                </span>
              </div>
              <pre className="p-3.5 rounded-xl bg-neutral-900 text-neutral-100 text-xs font-mono overflow-x-auto max-h-64 border border-neutral-800 whitespace-pre-wrap break-all leading-relaxed">
                {convertedOutput || '// Output will appear here'}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50">
          {format === 'b64tojson' && (
            <button
              onClick={handleImportDecoded}
              disabled={!convertedOutput || !!errorMsg}
              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              Load into Editor
            </button>
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto sm:ml-auto justify-end">
            <button
              onClick={handleDownload}
              disabled={!convertedOutput || !!errorMsg}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>

            <button
              onClick={handleCopy}
              disabled={!convertedOutput || !!errorMsg}
              className="flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Result'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
