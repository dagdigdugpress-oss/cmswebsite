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
  Trash2,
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
  const savedRangeRef = useRef<Range | null>(null);
  const [selectedImg, setSelectedImg] = useState<HTMLImageElement | null>(null);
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

  const saveSelection = () => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (el.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
    }
  };

  const sync = () => {
    if (editorRef.current) {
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
    saveSelection();
    sync();
  };

  const insertLink = () => {
    saveSelection();
    const url = prompt("Masukkan URL link (contoh: https://dugpress.com):");
    if (!url) return;
    const el = editorRef.current;
    const sel = window.getSelection();
    if (el && sel && savedRangeRef.current) {
      el.focus();
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
    cmd("createLink", url);
  };

  const insertImageHtml = (src: string) => {
    const el = editorRef.current;
    if (!el) return;
    const fileName = src.replace(/^\/images\//, "");
    const preview = `/api/local-image/${encodeURIComponent(fileName)}`;

    const p = document.createElement("p");
    const img = document.createElement("img");
    img.src = preview;
    img.alt = fileName;
    img.style.maxWidth = "100%";
    img.style.height = "auto";
    img.style.display = "block";
    img.style.margin = "12px 0";
    p.appendChild(img);

    el.focus();
    const sel = window.getSelection();
    const range = savedRangeRef.current;

    if (range && el.contains(range.commonAncestorContainer)) {
      range.deleteContents();
      range.insertNode(p);
      // Letakkan kursor setelah gambar
      const after = document.createRange();
      after.setStartAfter(p);
      after.collapse(true);
      sel?.removeAllRanges();
      sel?.addRange(after);
      savedRangeRef.current = after.cloneRange();
    } else {
      el.appendChild(p);
    }

    img.scrollIntoView({ block: "nearest", behavior: "smooth" });
    sync();
  };

  const removeSelectedImage = () => {
    if (!selectedImg) return;
    const parent = selectedImg.parentElement;
    selectedImg.remove();
    if (parent && parent.tagName === "P" && parent.innerHTML.trim() === "") {
      parent.remove();
    }
    setSelectedImg(null);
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
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            saveSelection();
          }}
          onClick={() => {
            saveSelection();
            setPickerOpen(true);
          }}
          title="Sisipkan Gambar"
          className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <ImageIcon className="w-4 h-4" />
          Gambar
        </button>
        <button type="button" onClick={() => cmd("removeFormat")} title="Hapus Format" className="p-1.5 rounded hover:bg-slate-200 text-slate-500 cursor-pointer">
          <RemoveFormatting className="w-4 h-4" />
        </button>
        {selectedImg && (
          <button
            type="button"
            onClick={removeSelectedImage}
            className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Hapus Gambar
          </button>
        )}
      </div>

      {/* Editable Area */}
      <div
        ref={editorRef}
        contentEditable
        onInput={sync}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (selectedImg && selectedImg !== target) {
            selectedImg.style.outline = "";
          }
          if (target.tagName === "IMG") {
            const imgEl = target as HTMLImageElement;
            imgEl.style.outline = "3px solid #2563eb";
            setSelectedImg(imgEl);
          } else {
            setSelectedImg(null);
          }
          saveSelection();
        }}
        onKeyDown={(e) => {
          if (selectedImg && (e.key === "Backspace" || e.key === "Delete")) {
            e.preventDefault();
            removeSelectedImage();
          }
        }}
        onKeyUp={saveSelection}
        onMouseUp={saveSelection}
        onBlur={saveSelection}
        data-placeholder="Mulai menulis artikel Anda di sini..."
        className="min-h-[340px] max-h-[52vh] overflow-y-auto p-5 text-[15px] leading-relaxed text-slate-800 focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:my-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:my-3 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:my-2 [&_p]:my-3 [&_blockquote]:italic [&_blockquote]:pl-4 [&_blockquote]:border-l-2 [&_blockquote]:border-slate-300 [&_blockquote]:my-4 [&_blockquote]:text-slate-700 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-3 [&_a]:text-teal-700 [&_a]:underline [&_hr]:my-5 [&_hr]:border-slate-200 [&_img]:max-w-full [&_img]:h-auto [&_img]:my-3 [&_img]:block [&_img]:rounded"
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
