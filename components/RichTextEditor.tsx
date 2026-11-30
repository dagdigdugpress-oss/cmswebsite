"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react";
import type { MediaItem } from "@/lib/types";
import MediaPickerModal from "./MediaPickerModal";

export default function RichTextEditor({
  value,
  onChange,
  media,
  onUploaded,
}: {
  value: string;
  onChange: (html: string) => void;
  media: MediaItem[];
  onUploaded: (item: MediaItem) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Sinkronkan isi awal saat modal dibuka (ubah /images/ -> /api/local-image/ untuk preview di CMS)
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const rawHtml = value
      ? value.includes("<")
        ? value
        : `<p>${value.replace(/\n\n+/g, "</p><p>").replace(/\n/g, "<br/>")}</p>`
      : "";
    const forEditor = rawHtml.replace(/src="\/images\/([^"]+)"/g, (_, name: string) => {
      return `src="/api/local-image/${encodeURIComponent(name)}"`;
    });
    if (el.innerHTML !== forEditor) {
      el.innerHTML = forEditor;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sync = () => {
    if (editorRef.current) {
      // Kembalikan /api/local-image/xxx menjadi /images/xxx saat disimpan ke website utama
      const normalized = editorRef.current.innerHTML.replace(
        /src="\/api\/local-image\/([^"]+)"/g,
        (_, name: string) => `src="/images/${decodeURIComponent(name)}"`,
      );
      onChange(normalized);
    }
  };

  const cmd = (command: string, val?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, val);
    sync();
  };

  const insertLink = () => {
    const url = prompt("Masukkan URL link (contoh: https://dugpress.com):");
    if (!url) return;
    cmd("createLink", url);
  };

  const insertImageHtml = (src: string) => {
    editorRef.current?.focus();
    const fileName = src.replace(/^\/images\//, "");
    const preview = `/api/local-image/${encodeURIComponent(fileName)}`;
    document.execCommand(
      "insertHTML",
      false,
      `<p><img src="${preview}" alt="" style="max-width:100%;height:auto;" /></p>`,
    );
    sync();
  };

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
      <div className="px-4 py-2.5 border-b border-slate-200 font-bold text-sm text-slate-900">
        Konten Artikel
      </div>

      {/* Toolbar */}
      <div className="px-3 py-2 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center gap-1">
        <button type="button" onClick={() => cmd("undo")} title="Undo" className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          <Undo2 className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => cmd("redo")} title="Redo" className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          <Redo2 className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-slate-300 mx-1" />

        <button type="button" onClick={() => cmd("formatBlock", "H1")} className="px-2 py-1 text-xs font-bold rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          H1
        </button>
        <button type="button" onClick={() => cmd("formatBlock", "H2")} className="px-2 py-1 text-xs font-bold rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          H2
        </button>
        <button type="button" onClick={() => cmd("formatBlock", "H3")} className="px-2 py-1 text-xs font-bold rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          H3
        </button>
        <button type="button" onClick={() => cmd("formatBlock", "P")} className="px-2 py-1 text-xs font-medium rounded hover:bg-slate-200 text-slate-600 cursor-pointer">
          P
        </button>

        <span className="w-px h-5 bg-slate-300 mx-1" />

        <button type="button" onClick={() => cmd("bold")} title="Bold" className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          <Bold className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => cmd("italic")} title="Italic" className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          <Italic className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => cmd("underline")} title="Underline" className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          <Underline className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => cmd("strikeThrough")} title="Coret" className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          <Strikethrough className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-slate-300 mx-1" />

        <button type="button" onClick={() => cmd("insertUnorderedList")} title="Bullet List" className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          <List className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => cmd("insertOrderedList")} title="Numbered List" className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          <ListOrdered className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => cmd("formatBlock", "BLOCKQUOTE")} title="Kutipan / Lirik" className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          <Quote className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => cmd("insertHorizontalRule")} title="Garis Pemisah" className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          <Minus className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-slate-300 mx-1" />

        <button type="button" onClick={insertLink} title="Tambah Link" className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer">
          <Link2 className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => setPickerOpen(true)} title="Sisipkan Gambar" className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
          <ImageIcon className="w-4 h-4" />
          Gambar
        </button>
        <button type="button" onClick={() => cmd("removeFormat")} title="Hapus Format" className="p-1.5 rounded hover:bg-slate-200 text-slate-500 cursor-pointer">
          <RemoveFormatting className="w-4 h-4" />
        </button>
      </div>

      {/* Editable Area */}
      <div
        ref={editorRef}
        contentEditable
        onInput={sync}
        data-placeholder="Mulai menulis artikel Anda di sini..."
        className="min-h-[340px] max-h-[52vh] overflow-y-auto p-5 text-[15px] leading-relaxed text-slate-800 focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:my-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:my-3 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:my-2 [&_p]:my-3 [&_blockquote]:italic [&_blockquote]:pl-4 [&_blockquote]:border-l-2 [&_blockquote]:border-slate-300 [&_blockquote]:my-4 [&_blockquote]:text-slate-700 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-3 [&_a]:text-teal-700 [&_a]:underline [&_hr]:my-5 [&_hr]:border-slate-200"
      />

      <MediaPickerModal
        open={pickerOpen}
        media={media}
        onClose={() => setPickerOpen(false)}
        onSelect={insertImageHtml}
        onUploaded={onUploaded}
      />
    </div>
  );
}
