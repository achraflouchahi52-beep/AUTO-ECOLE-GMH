import React, { useRef, useState } from 'react';
import {
  Download,
  Eye,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { ArchiveFile, DocumentModalType } from '../types';

interface ArchiveCardProps {
  files: ArchiveFile[];
  onUploadFile: (file: Omit<ArchiveFile, 'id'>) => void;
  onDeleteFile: (id: string) => void;
  onOpenDocument: (docType: DocumentModalType) => void;
  onNotify: (msg: string) => void;
}

export const ArchiveCard: React.FC<ArchiveCardProps> = ({
  files,
  onUploadFile,
  onDeleteFile,
  onOpenDocument,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewImage, setPreviewImage] = useState<ArchiveFile | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    const isPdf =
      selected.type === 'application/pdf' || selected.name.toLowerCase().endsWith('.pdf');
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const sizeStr =
      selected.size > 1024 * 1024
        ? `${(selected.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(selected.size / 1024))} KB`;

    const reader = new FileReader();
    reader.onload = () => {
      onUploadFile({
        name: selected.name,
        timestamp,
        type: isPdf ? 'pdf' : 'image',
        url: typeof reader.result === 'string' ? reader.result : undefined,
        docKind: isPdf ? 'other' : 'photo',
        size: sizeStr,
      });
      onNotify(`تمت إضافة "${selected.name}" إلى الأرشيف`);
    };
    reader.readAsDataURL(selected);
    e.target.value = '';
  };

  const handlePreviewOrDownload = (file: ArchiveFile) => {
    if (file.docKind === 'card') {
      onOpenDocument('card');
      return;
    }
    if (file.docKind === 'contract') {
      onOpenDocument('contract');
      return;
    }
    if (file.docKind === 'completion') {
      onOpenDocument('completion');
      return;
    }
    if (file.docKind === 'success') {
      onOpenDocument('success');
      return;
    }
    if (file.type === 'image' && file.url) {
      setPreviewImage(file);
      return;
    }
    if (file.url) {
      const a = document.createElement('a');
      a.href = file.url;
      a.download = file.name;
      a.click();
      onNotify(`جاري تحميل ${file.name}`);
    } else {
      onNotify(`معاينة الملف: ${file.name}`);
    }
  };

  const handleDownloadDirect = (file: ArchiveFile) => {
    if (file.url) {
      const a = document.createElement('a');
      a.href = file.url;
      a.download = file.name;
      a.click();
      onNotify(`تم تحميل ${file.name}`);
    } else {
      handlePreviewOrDownload(file);
    }
  };

  return (
    <>
      <section className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden flex flex-col h-[380px]">
        {/* Vibrant Crimson Red Header */}
        <div className="bg-gradient-to-l from-[#b91c1c] via-[#dc2626] to-[#ef4444] px-4 py-3 flex items-center justify-between text-white shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="font-extrabold text-[15px] tracking-tight">الأرشيف</h2>
            <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-white/20 tabular-nums">
              {files.length}
            </span>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-7 h-7 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors cursor-pointer"
            title="إضافة وثيقة أو صورة إلى الأرشيف"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Archive Files List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-slate-100 px-3 py-1">
          {files.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-8 text-center">
              <FolderOpen className="w-10 h-10 mb-2 opacity-40" />
              <p className="text-sm font-bold text-slate-500">الأرشيف فارغ</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="mt-3 px-3.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
              >
                + رفع وثيقة جديدة
              </button>
            </div>
          ) : (
            files.map((file) => (
              <div
                key={file.id}
                className="py-2.5 px-1.5 flex items-center justify-between gap-2.5 hover:bg-slate-50/90 rounded-xl transition-colors"
              >
                <button
                  onClick={() => handlePreviewOrDownload(file)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-right cursor-pointer group"
                >
                  {file.type === 'image' && file.url ? (
                    <div className="w-11 h-11 rounded-xl overflow-hidden border border-slate-200 shadow-xs shrink-0 bg-slate-100">
                      <img
                        src={file.url}
                        alt={file.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                  ) : file.type === 'pdf' ? (
                    <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 flex flex-col items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                      <span className="text-[9px] font-black leading-none mt-0.5">PDF</span>
                    </div>
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div
                      className="text-[12.5px] font-bold text-slate-800 group-hover:text-blue-700 truncate transition-colors"
                      title={file.name}
                    >
                      {file.name}
                    </div>
                    <div className="text-[10.5px] font-medium text-slate-400 tabular-nums mt-0.5" dir="ltr">
                      {file.timestamp}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span
                        className={`inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-extrabold ${
                          file.type === 'pdf'
                            ? 'bg-rose-50 text-rose-600 border border-rose-100'
                            : 'bg-sky-50 text-sky-600 border border-sky-100'
                        }`}
                      >
                        {file.type === 'pdf' ? 'PDF' : 'صورة'}
                      </span>
                      {file.size && (
                        <span className="text-[10px] font-semibold text-slate-400 tabular-nums" dir="ltr">
                          {file.size}
                        </span>
                      )}
                    </div>
                  </div>
                </button>

                {/* Download / Preview & Delete */}
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleDownloadDirect(file)}
                    className="w-7 h-7 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-600 flex items-center justify-center transition-colors cursor-pointer"
                    title="معاينة / تحميل"
                  >
                    {file.docKind && file.docKind !== 'other' && file.docKind !== 'photo' ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    onClick={() => {
                      onDeleteFile(file.id);
                      onNotify(`تم حذف "${file.name}" من الأرشيف`);
                    }}
                    className="w-7 h-7 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-500 flex items-center justify-center transition-colors cursor-pointer"
                    title="حذف الملف"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Image Lightbox Preview */}
      {previewImage && previewImage.url && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="bg-white rounded-2xl overflow-hidden shadow-2xl max-w-2xl w-full border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">{previewImage.name}</div>
                <div className="text-[11px] text-slate-400 tabular-nums" dir="ltr">
                  {previewImage.timestamp}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewImage.url}
                  download={previewImage.name}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  تحميل
                </a>
                <button
                  onClick={() => setPreviewImage(null)}
                  className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-4 bg-slate-100 flex items-center justify-center max-h-[75vh] overflow-auto">
              <img
                src={previewImage.url}
                alt={previewImage.name}
                className="max-h-[65vh] rounded-xl shadow-md object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
