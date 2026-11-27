import React, { useRef, useState } from 'react';
import { Eye, FileText, Lock, ShieldCheck, UploadCloud, X } from 'lucide-react';
import { useAarohan } from '../../../context/AarohanContext';
import { CustomerDocument } from '../../../types/fintech';
import { StatusTag } from '../../ui/StatusTag';

export const DocumentsScreen: React.FC = () => {
  const { documents, uploadDocument } = useAarohan();
  const [targetDocId, setTargetDocId] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<CustomerDocument | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const requestedDocs = documents.filter((d) => d.status === 'Requested' || d.status === 'Re-upload Required');
  const uploadedDocs = documents.filter((d) => d.status === 'Uploaded' || d.status === 'Verified');

  const triggerUpload = (docId: string) => {
    setTargetDocId(docId);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !targetDocId) return;
    const isImage = file.type.startsWith('image/');
    const objectUrl = URL.createObjectURL(file);
    uploadDocument(targetDocId, file.name, isImage ? 'image' : 'pdf', objectUrl);
    e.target.value = '';
    setTargetDocId(null);
  };

  return (
    <div className="bg-[#F6F8FC] min-h-full pb-8 relative">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="sticky top-0 z-20 bg-white border-b border-[#E2E8F0] px-4 h-[52px] flex items-center justify-between">
        <h1 className="text-base font-bold text-[#0B2454]">Document Vault</h1>
        <span className="text-[11px] font-medium text-[#16A36A] flex items-center gap-1">
          <Lock className="w-3.5 h-3.5" />
          <span>Encrypted</span>
        </span>
      </div>

      <div className="p-4 space-y-5">
        {/* Privacy Notice */}
        <div className="bg-[#EAF2FF] border border-[#C5DAFF] rounded-2xl p-3.5 flex items-start gap-2.5 text-[11px] text-[#0B2454]">
          <ShieldCheck className="w-4 h-4 text-[#145CE5] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Uploaded KYC and income files are shared exclusively with your selected authorized lender partner upon verification.
          </p>
        </div>

        {/* Requested Documents */}
        <div className="space-y-2.5">
          <h2 className="text-xs font-bold text-[#0B2454] tracking-wide">
            Requested Documents ({requestedDocs.length})
          </h2>
          {requestedDocs.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 text-xs text-[#718096]">
              No pending document requests right now.
            </div>
          ) : (
            requestedDocs.map((doc) => (
              <div
                key={doc.id}
                className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#0B2454]">{doc.name}</p>
                    <p className="text-[11px] text-[#718096] mt-0.5 tabular-nums">
                      {doc.applicationId} · {doc.category}
                    </p>
                  </div>
                  <StatusTag status={doc.status} />
                </div>
                {doc.remarks && (
                  <p className="text-[11px] text-[#475569]">{doc.remarks}</p>
                )}
                <button
                  type="button"
                  onClick={() => triggerUpload(doc.id)}
                  className="w-full min-h-[42px] rounded-xl bg-[#145CE5] hover:bg-[#0F49B8] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload PDF or Image</span>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Uploaded & Verified Documents */}
        <div className="space-y-2.5">
          <h2 className="text-xs font-bold text-[#0B2454] tracking-wide">
            Uploaded Documents ({uploadedDocs.length})
          </h2>
          {uploadedDocs.map((doc) => (
            <div
              key={doc.id}
              className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#EAF2FF] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4 text-[#145CE5]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0B2454] truncate">{doc.name}</p>
                  <p className="text-[11px] text-[#718096] truncate mt-0.5">
                    {doc.fileName} · {doc.uploadedAt}
                  </p>
                  <div className="mt-1.5">
                    <StatusTag status={doc.status} />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPreviewDoc(doc)}
                aria-label={`Preview ${doc.name}`}
                className="min-w-[40px] min-h-[40px] rounded-xl border border-[#E2E8F0] flex items-center justify-center text-[#145CE5] hover:bg-[#EAF2FF] shrink-0 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Preview Modal */}
      {previewDoc && (
        <div className="absolute inset-0 z-30 bg-[#0B2454]/60 flex items-center justify-center p-4">
          <div className="w-full bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-xl">
            <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0B2454] truncate">{previewDoc.name}</p>
                <p className="text-[10px] text-[#718096] truncate">{previewDoc.fileName}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#718096] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-[#F8FAFC] flex flex-col items-center justify-center min-h-[240px]">
              {previewDoc.previewUrl && previewDoc.fileType === 'image' ? (
                <img
                  src={previewDoc.previewUrl}
                  alt={previewDoc.name}
                  className="max-h-56 rounded-xl border border-[#E2E8F0] object-contain"
                />
              ) : (
                <div className="w-full p-5 bg-white border border-[#E2E8F0] rounded-xl text-center space-y-2">
                  <FileText className="w-10 h-10 text-[#145CE5] mx-auto" />
                  <p className="text-xs font-bold text-[#0B2454]">{previewDoc.fileName}</p>
                  <p className="text-[11px] text-[#718096]">
                    PDF Document Preview · Status: {previewDoc.status}
                  </p>
                  {previewDoc.verifiedBy && (
                    <p className="text-[11px] text-[#16A36A] font-medium">
                      Verified by {previewDoc.verifiedBy}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
