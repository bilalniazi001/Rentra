'use client';

import React, { useRef, useState } from 'react';
import { Upload, X, CheckCircle2, AlertCircle, Image, FileText } from 'lucide-react';
import api from '@/lib/axios';

interface FileUploadProps {
  label: string;
  hint?: string;
  accept?: string;
  multiple?: boolean;
  onUpload: (urls: string[]) => void;
  existingUrls?: string[];
  endpoint?: 'image' | 'documents';
}

const FileUpload: React.FC<FileUploadProps> = ({
  label,
  hint,
  accept = 'image/*',
  multiple = false,
  onUpload,
  existingUrls = [],
  endpoint = 'image',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>(existingUrls);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      const fieldName = multiple ? 'files' : 'file';
      Array.from(files).forEach(f => formData.append(fieldName, f));

      const res = await api.post(`/uploads/${endpoint}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      let urls: string[] = [];
      if (res.data.url) {
        // Single file
        urls = [`http://localhost:5000${res.data.url}`];
      } else if (res.data.files) {
        // Multiple files
        urls = res.data.files.map((f: any) => `http://localhost:5000${f.url}`);
      }

      const newUrls = [...uploadedUrls, ...urls];
      setUploadedUrls(newUrls);
      onUpload(newUrls);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const removeFile = (index: number) => {
    const newUrls = uploadedUrls.filter((_, i) => i !== index);
    setUploadedUrls(newUrls);
    onUpload(newUrls);
  };

  const isImage = (url: string) =>
    /\.(jpg|jpeg|png|webp)$/i.test(url);

  return (
    <div className="space-y-3">
      <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">
        {label}
      </label>

      {/* Upload Area */}
      <div
        onClick={() => !uploading && inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
          dragOver
            ? 'border-rentra-orange bg-rentra-orange/5'
            : uploading
            ? 'border-slate-200 bg-slate-50 cursor-not-allowed'
            : 'border-slate-200 hover:border-rentra-orange/50 hover:bg-rentra-orange/[0.02] bg-slate-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={e => handleFiles(e.target.files)}
        />

        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-rentra-orange border-t-transparent rounded-full animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Uploading...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Upload size={20} className="text-slate-300" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Click or drag & drop
            </p>
            {hint && (
              <p className="text-[9px] text-slate-300 font-bold">{hint}</p>
            )}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-500 text-[10px] font-black uppercase tracking-widest">
          <AlertCircle size={13} /> {error}
        </div>
      )}

      {/* Uploaded Files Preview */}
      {uploadedUrls.length > 0 && (
        <div className="space-y-2">
          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
            Uploaded ({uploadedUrls.length})
          </p>
          <div className="grid grid-cols-2 gap-2">
            {uploadedUrls.map((url, i) => (
              <div key={i} className="relative group">
                {isImage(url) ? (
                  <div className="relative h-24 bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
                    <img
                      src={url}
                      alt={`Upload ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all" />
                  </div>
                ) : (
                  <div className="h-24 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-center">
                    <FileText size={24} className="text-slate-400" />
                  </div>
                )}
                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                >
                  <X size={10} />
                </button>
                {/* Success indicator */}
                <div className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center">
                  <CheckCircle2 size={10} className="text-white" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
