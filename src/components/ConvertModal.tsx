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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
      <div className="bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4DFD5] dark:border-[#323238] bg-[#FAF8F5] dark:bg-[#222226]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FFF1F2] dark:bg-[#3B0D18] text-[#C81E3D] dark:text-[#FB7185] border border-[#FECDD3] dark:border-[#881337]">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#18181B] dark:text-[#FAFAFA]">
                Multi-Format Converter
              </h3>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                Convert JSON to YAML, XML, CSV, Base64 &amp; vice versa
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#71717A] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Format Selector Tabs */}
        <div className="p-3 sm:p-4 border-b border-[#E4DFD5] dark:border-[#323238] bg-[#F3EFE8] dark:bg-[#1E1E22] flex flex-wrap gap-1.5 sm:gap-2">
          <button
            onClick={() => setFormat('yaml')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border ${
              format === 'yaml'
                ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white border-[#C81E3D] dark:border-[#E11D48] shadow-xs'
                : 'bg-[#FFFFFF] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#DDD6CA] dark:border-[#3F3F46] hover:border-[#C81E3D] dark:hover:border-[#FB7185]'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>YAML</span>
          </button>

          <button
            onClick={() => setFormat('xml')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border ${
              format === 'xml'
                ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white border-[#C81E3D] dark:border-[#E11D48] shadow-xs'
                : 'bg-[#FFFFFF] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#DDD6CA] dark:border-[#3F3F46] hover:border-[#C81E3D] dark:hover:border-[#FB7185]'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>XML</span>
          </button>

          <button
            onClick={() => setFormat('csv')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border ${
              format === 'csv'
                ? 'bg-[#15803D] text-white border-[#15803D] shadow-xs'
                : 'bg-[#FFFFFF] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#DDD6CA] dark:border-[#3F3F46] hover:border-[#15803D] dark:hover:border-[#34D399]'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          <button
            onClick={() => setFormat('base64')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border ${
              format === 'base64'
                ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white border-[#C81E3D] dark:border-[#E11D48] shadow-xs'
                : 'bg-[#FFFFFF] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#DDD6CA] dark:border-[#3F3F46] hover:border-[#C81E3D] dark:hover:border-[#FB7185]'
            }`}
          >
            <Binary className="w-3.5 h-3.5" />
            <span>Encode B64</span>
          </button>

          <button
            onClick={() => setFormat('b64tojson')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border ${
              format === 'b64tojson'
                ? 'bg-[#D97706] text-white border-[#D97706] shadow-xs'
                : 'bg-[#FFFFFF] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#DDD6CA] dark:border-[#3F3F46] hover:border-[#D97706] dark:hover:border-[#FBBF24]'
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
              <label className="block text-xs font-semibold text-[#18181B] dark:text-[#FAFAFA] mb-1">
                Paste Base64 Encoded String:
              </label>
              <textarea
                value={b64Input}
                onChange={(e) => setB64Input(e.target.value)}
                placeholder="Paste encoded Base64 string here..."
                rows={3}
                className="w-full p-2.5 text-xs font-mono bg-[#FAF8F5] dark:bg-[#121214] text-[#18181B] dark:text-[#FAFAFA] border border-[#DDD6CA] dark:border-[#323238] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97706]"
              />
            </div>
          )}

          {errorMsg ? (
            <div className="p-3 rounded-xl bg-[#FFF1F2] dark:bg-[#3B0D18] border border-[#FECDD3] dark:border-[#881337] text-[#C81E3D] dark:text-[#FDA4AF] text-xs font-medium">
              {errorMsg}
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA]">
                  Converted Output ({format.toUpperCase()}):
                </span>
                <span className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] font-mono tabular-nums">
                  {convertedOutput.length} characters
                </span>
              </div>
              <pre className="p-3.5 rounded-xl bg-[#18181B] text-[#FAFAFA] text-xs font-mono overflow-x-auto max-h-64 border border-[#323238] whitespace-pre-wrap break-all leading-relaxed">
                {convertedOutput || '// Output will appear here'}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t border-[#E4DFD5] dark:border-[#323238] bg-[#FAF8F5] dark:bg-[#222226]">
          {format === 'b64tojson' && (
            <button
              onClick={handleImportDecoded}
              disabled={!convertedOutput || !!errorMsg}
              className="px-3.5 py-1.5 bg-[#D97706] hover:bg-[#B45309] disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              Load into Editor
            </button>
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto sm:ml-auto justify-end">
            <button
              onClick={handleDownload}
              disabled={!convertedOutput || !!errorMsg}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>

            <button
              onClick={handleCopy}
              disabled={!convertedOutput || !!errorMsg}
              className="flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs"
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
