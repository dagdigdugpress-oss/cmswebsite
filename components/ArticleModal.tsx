"use client";

import { useState } from "react";
import { Image as ImageIcon, Plus, Rocket, Save, X } from "lucide-react";
import type { MediaItem, NewsPost } from "@/lib/types";
import MediaPickerModal from "./MediaPickerModal";
import RichTextEditor from "./RichTextEditor";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function ArticleModal({
  initial,
  media,
  onUploaded,
  onClose,
  onSave,
}: {
  initial?: NewsPost;
  media: MediaItem[];
  onUploaded: (item: MediaItem) => void;
  onClose: () => void;
  onSave: (post: NewsPost, oldSlug?: string) => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [author, setAuthor] = useState(initial?.author ?? "Tim Dug Press");
  const [category, setCategory] = useState(initial?.category ?? "News");
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(", "));
  const [date, setDate] = useState(
    initial?.date ??
      new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
  );
  const [image, setImage] = useState(initial?.image ?? "/images/news-1.jpg");
  const [gallery, setGallery] = useState<string[]>(initial?.gallery ?? []);
  const [content, setContent] = useState(initial?.content ?? "");
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [galleryPickerOpen, setGalleryPickerOpen] = useState(false);

  const submitWithStatus = (targetStatus: "published" | "draft") => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      alert("Judul artikel wajib diisi.");
      return;
    }
    const cleanSlug = (slug.trim() || slugify(cleanTitle)) || `artikel-${Date.now()}`;
    const tags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    onSave(
      {
        slug: cleanSlug,
        title: cleanTitle,
        date: date.trim(),
        image: image.trim() || "/images/news-1.jpg",
        ...(gallery.length > 0 ? { gallery } : {}),
        status: targetStatus,
        author: author.trim() || "Tim Dug Press",
        category: category.trim() || "News",
        ...(tags.length > 0 ? { tags } : {}),
        content: content.trim(),
        ...(seoTitle.trim() ? { seoTitle: seoTitle.trim() } : {}),
        ...(seoDescription.trim() ? { seoDescription: seoDescription.trim() } : {}),
      },
      initial?.slug,
    );
  };

  const imgName = image.replace(/^\/images\//, "");
  const preview = media.find((m) => m.name === imgName)?.previewUrl;

  return (
    <div className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-3 sm:p-5">
      <div className="bg-slate-50 rounded-2xl w-full max-w-6xl max-h-[94vh] flex flex-col shadow-xl overflow-hidden">
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900">
            {initial ? "Edit Artikel" : "Tulis Artikel Baru"}
          </h3>
          <button type="button" onClick={onClose} className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Kolom Kiri: Judul & Rich Text Editor */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Artikel *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!initial) setSlug(slugify(e.target.value));
                  }}
                  placeholder="Contoh: TRACK TALK: Dongker – Melankolia Radikal"
                  className="w-full px-3 py-2 text-base font-bold border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Slug URL</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <RichTextEditor
              value={content}
              onChange={setContent}
              media={media}
              onUploaded={onUploaded}
            />
          </div>

          {/* Kolom Kanan: Publish, Metadata, Tag, Gambar, SEO */}
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5">
              <button
                type="button"
                onClick={() => submitWithStatus("published")}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                <Rocket className="w-4 h-4" />
                Publish Sekarang
              </button>
              <button
                type="button"
                onClick={() => submitWithStatus("draft")}
                className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Simpan sebagai Draft
              </button>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Penulis</label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Tim Dug Press"
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="News / Music"
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
                  <input
                    type="text"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tag (pisahkan koma)</label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="Zine, Event, Musik"
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700">Gambar Utama</label>
              {preview && (
                <div className="aspect-[16/10] rounded-lg overflow-hidden bg-slate-100">
                  <img src={preview} alt={title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 hover:bg-slate-50 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  Pilih
                </button>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Galeri Foto Artikel ({gallery.length})
                </label>
                <button
                  type="button"
                  onClick={() => setGalleryPickerOpen(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Foto
                </button>
              </div>
              {gallery.length === 0 ? (
                <p className="text-[11px] text-slate-400">
                  Bisa tambah 3, 4, atau lebih foto di sini (atau pakai tombol <strong>Gambar</strong> di editor untuk menyisipkan foto di tengah teks).
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {gallery.map((g, idx) => {
                    const gName = g.replace(/^\/images\//, "");
                    const gPreview = media.find((m) => m.name === gName)?.previewUrl;
                    return (
                      <div key={`${g}-${idx}`} className="relative aspect-square rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                        {gPreview && <img src={gPreview} alt="" className="w-full h-full object-cover" />}
                        <button
                          type="button"
                          onClick={() => setGallery((prev) => prev.filter((_, j) => j !== idx))}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center text-xs cursor-pointer"
                          title="Hapus foto"
                        >
                          ×
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-700">SEO Artikel (Opsional)</div>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Meta Title"
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Meta Description"
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        media={media}
        onClose={() => setPickerOpen(false)}
        onSelect={setImage}
        onUploaded={onUploaded}
      />

      <MediaPickerModal
        open={galleryPickerOpen}
        media={media}
        onClose={() => setGalleryPickerOpen(false)}
        onSelect={(path) => setGallery((prev) => [...prev, path])}
        onUploaded={onUploaded}
      />
    </div>
  );
}
