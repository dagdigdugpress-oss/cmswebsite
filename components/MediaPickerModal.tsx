"use client";

import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import type { MediaItem } from "@/lib/types";

export default function MediaPickerModal({
  open,
  media,
  onClose,
  onSelect,
  onUploaded,
}: {
  open: boolean;
  media: MediaItem[];
  onClose: () => void;
  onSelect: (path: string) => void;
  onUploaded: (item: MediaItem) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!open) return null;

  const handleFile = async (file: File) => {
    setErr(null);
    setUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const res = String(reader.result || "");
          const idx = res.indexOf(",");
          resolve(idx >= 0 ? res.slice(idx + 1) : res);
        };
        reader.onerror = () => reject(new Error("Gagal membaca file."));
        reader.readAsDataURL(file);
      });
      const res = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, base64 }),
      });
      const data = (await res.json()) as { item?: MediaItem; error?: string };
      if (!res.ok || !data.item) throw new Error(data.error || "Upload gagal.");
      onUploaded(data.item);
      onSelect(data.item.path);
      onClose();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload gagal.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900">Pilih atau Upload Foto</h3>
          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploading ? "Mengupload..." : "Upload Foto Baru"}
            </button>
            <button type="button" onClick={onClose} className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {err && <div className="px-5 py-2 bg-red-50 text-red-600 text-xs">{err}</div>}

        <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
          {media.map((m) => (
            <button
              key={m.path}
              type="button"
              onClick={() => {
                onSelect(m.path);
                onClose();
              }}
              className="group border border-slate-200 rounded-xl overflow-hidden text-left hover:border-blue-600 transition cursor-pointer bg-slate-50"
            >
              <div className="aspect-square bg-slate-100 overflow-hidden">
                <img src={m.previewUrl} alt={m.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
              </div>
              <div className="p-2 text-[11px] text-slate-700 truncate font-medium">{m.name}</div>
            </button>
          ))}
          {media.length === 0 && (
            <p className="col-span-full text-sm text-slate-500 py-8 text-center">
              Belum ada foto di Media Library. Klik &quot;Upload Foto Baru&quot; untuk menambahkan.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
