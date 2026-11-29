"use client";

import { useState, type FormEvent } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import type { CollectionKey, CoverVariant, MediaItem, Product } from "@/lib/types";
import MediaPickerModal from "./MediaPickerModal";

const COLLECTION_OPTIONS: { key: CollectionKey; label: string }[] = [
  { key: "all-books", label: "All Books" },
  { key: "dug-press-books", label: "Dug Press Books" },
  { key: "vouchers", label: "Vouchers" },
  { key: "merch", label: "Merch" },
  { key: "sample-sale", label: "Sample Sale" },
];

const VARIANTS: CoverVariant[] = ["type", "circle", "dots", "stripes", "grid", "spiral", "box", "set"];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function ProductModal({
  initial,
  initialCollection,
  media,
  onUploaded,
  onClose,
  onSave,
}: {
  initial?: Product;
  initialCollection: CollectionKey;
  media: MediaItem[];
  onUploaded: (item: MediaItem) => void;
  onClose: () => void;
  onSave: (col: CollectionKey, product: Product, oldHandle?: string, oldCol?: CollectionKey) => void;
}) {
  const [collection, setCollection] = useState<CollectionKey>(initialCollection);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [handle, setHandle] = useState(initial?.handle ?? "");
  const [price, setPrice] = useState(String(initial?.price ?? 250000));
  const [compareAtPrice, setCompareAtPrice] = useState(
    initial?.compareAtPrice ? String(initial.compareAtPrice) : "",
  );
  const [soldOut, setSoldOut] = useState(Boolean(initial?.soldOut));
  const [description, setDescription] = useState(
    initial?.description ??
      "Buku pilihan tim kurator Dug Press. Dicetak dengan kualitas tinggi, cocok untuk desainer, ilustrator, dan pecinta budaya visual.",
  );
  const [image, setImage] = useState(initial?.image ?? "");
  const [coverBg, setCoverBg] = useState(initial?.cover.bg ?? "#1a1a1a");
  const [coverFg, setCoverFg] = useState(initial?.cover.fg ?? "#ffffff");
  const [coverLabel, setCoverLabel] = useState(initial?.cover.label ?? "");
  const [coverVariant, setCoverVariant] = useState<CoverVariant>(initial?.cover.variant ?? "type");
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanHandle = (handle.trim() || slugify(cleanTitle)) || `produk-${Date.now()}`;
    const product: Product = {
      handle: cleanHandle,
      title: cleanTitle,
      price: Number(price) || 0,
      ...(compareAtPrice ? { compareAtPrice: Number(compareAtPrice) } : {}),
      ...(soldOut ? { soldOut: true } : {}),
      description: description.trim(),
      ...(image.trim() ? { image: image.trim() } : {}),
      ...(seoTitle.trim() ? { seoTitle: seoTitle.trim() } : {}),
      ...(seoDescription.trim() ? { seoDescription: seoDescription.trim() } : {}),
      cover: {
        bg: coverBg,
        fg: coverFg,
        label: coverLabel.trim() || cleanTitle.slice(0, 12).toUpperCase(),
        variant: coverVariant,
      },
    };
    onSave(collection, product, initial?.handle, initialCollection);
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900">
            {initial ? "Edit Produk" : "Tambah Produk Baru"}
          </h3>
          <button type="button" onClick={onClose} className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Produk *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!initial) setHandle(slugify(e.target.value));
                }}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Slug / Handle URL</label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(slugify(e.target.value))}
                placeholder="otomatis-dari-judul"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori / Koleksi</label>
              <select
                value={collection}
                onChange={(e) => setCollection(e.target.value as CollectionKey)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
              >
                {COLLECTION_OPTIONS.map((c) => (
                  <option key={c.key} value={c.key}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Harga (Rp) *</label>
              <input
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Harga Coret (opsional)</label>
              <input
                type="number"
                min={0}
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="Mis. 450000"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Foto Produk (dari Media Library)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="/images/nama-buku.jpg (kosongkan jika pakai sampul grafis)"
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 hover:bg-slate-50 cursor-pointer"
              >
                <ImageIcon className="w-4 h-4" />
                Pilih Foto
              </button>
            </div>
          </div>

          {!image && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Warna Latar</label>
                <input type="color" value={coverBg} onChange={(e) => setCoverBg(e.target.value)} className="w-full h-8 rounded cursor-pointer" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Warna Teks</label>
                <input type="color" value={coverFg} onChange={(e) => setCoverFg(e.target.value)} className="w-full h-8 rounded cursor-pointer" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Teks Sampul</label>
                <input type="text" value={coverLabel} onChange={(e) => setCoverLabel(e.target.value)} className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Gaya Grafis</label>
                <select value={coverVariant} onChange={(e) => setCoverVariant(e.target.value as CoverVariant)} className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white">
                  {VARIANTS.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi Produk</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-xs font-bold text-slate-700">SEO Produk (Opsional)</div>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder="Meta Title khusus produk ini"
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
            />
            <input
              type="text"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              placeholder="Meta Description khusus produk ini"
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={soldOut}
              onChange={(e) => setSoldOut(e.target.checked)}
              className="w-4 h-4 rounded"
            />
            Tandai sebagai <strong>Sold Out</strong>
          </label>

          <div className="pt-2 flex justify-end gap-2 border-t border-slate-200">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-slate-300 hover:bg-slate-50 cursor-pointer">
              Batal
            </button>
            <button type="submit" className="px-5 py-2 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer">
              Simpan Produk
            </button>
          </div>
        </form>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        media={media}
        onClose={() => setPickerOpen(false)}
        onSelect={setImage}
        onUploaded={onUploaded}
      />
    </div>
  );
}
