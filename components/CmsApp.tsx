"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Trash2,
  Upload,
} from "lucide-react";
import LoginForm from "./LoginForm";
import ProductModal from "./ProductModal";
import ArticleModal from "./ArticleModal";
import MediaPickerModal from "./MediaPickerModal";
import type {
  CollectionKey,
  MediaItem,
  ModeInfo,
  NewsPost,
  Product,
  SiteContent,
} from "@/lib/types";

type Tab = "dashboard" | "catalog" | "articles" | "hero" | "events" | "media" | "seo" | "settings";

const COLLECTION_LABELS: Record<CollectionKey, string> = {
  "all-books": "All Books",
  "dug-press-books": "Dug Press Books",
  vouchers: "Vouchers",
  merch: "Merch",
  "sample-sale": "Sample Sale",
};

const formatRp = (n: number) => "Rp " + new Intl.NumberFormat("id-ID").format(n);

export default function CmsApp({ initialAuthed }: { initialAuthed: boolean }) {
  const [authed, setAuthed] = useState(initialAuthed);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [content, setContent] = useState<SiteContent | null>(null);
  const [mode, setMode] = useState<ModeInfo | null>(null);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [search, setSearch] = useState("");
  const [colFilter, setColFilter] = useState<CollectionKey | "all">("all");
  const [activity, setActivity] = useState<{ text: string; time: string }[]>([]);

  const [productModal, setProductModal] = useState<{
    open: boolean;
    product?: Product;
    collection: CollectionKey;
  }>({ open: false, collection: "all-books" });

  const [articleModal, setArticleModal] = useState<{
    open: boolean;
    post?: NewsPost;
  }>({ open: false });

  const [heroPicker, setHeroPicker] = useState<{
    open: boolean;
    slotIdx: number;
  }>({ open: false, slotIdx: 0 });

  const [seoOgPicker, setSeoOgPicker] = useState(false);
  const mediaUploadRef = useRef<HTMLInputElement>(null);

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const logActivity = (text: string) => {
    const time = new Date().toLocaleString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    setActivity((prev) => [{ text, time }, ...prev].slice(0, 12));
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, mRes] = await Promise.all([fetch("/api/content"), fetch("/api/media")]);
      if (cRes.status === 401) {
        setAuthed(false);
        return;
      }
      const cData = (await cRes.json()) as { content?: SiteContent; mode?: ModeInfo; error?: string };
      const mData = (await mRes.json()) as { items?: MediaItem[] };
      if (!cRes.ok || !cData.content) {
        throw new Error(cData.error || "Gagal memuat data.");
      }
      setContent(cData.content);
      if (cData.mode) setMode(cData.mode);
      if (mData.items) setMedia(mData.items);
      setDirty(false);
      logActivity("Memuat konten website D.U.G Press");
    } catch (e) {
      notify("err", e instanceof Error ? e.message : "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) loadAll();
  }, [authed, loadAll]);

  const updateContent = (updater: (prev: SiteContent) => SiteContent, logText?: string) => {
    setContent((prev) => (prev ? updater(prev) : prev));
    setDirty(true);
    if (logText) logActivity(logText);
  };

  const handlePublish = async () => {
    if (!content || publishing) return;
    setPublishing(true);
    try {
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          message: `chore(cms): update konten D.U.G (${new Date().toLocaleDateString("id-ID")})`,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; mode?: ModeInfo };
      if (!res.ok || !data.ok) throw new Error(data.error || "Gagal menyimpan.");
      setDirty(false);
      if (data.mode) setMode(data.mode);
      logActivity(
        data.mode?.mode === "github"
          ? "Publish perubahan ke GitHub (Vercel rebuild otomatis)"
          : "Simpan perubahan ke folder lokal web dugpress",
      );
      notify(
        "ok",
        data.mode?.mode === "github"
          ? "Berhasil di-commit ke GitHub! Vercel akan otomatis rebuild."
          : "Perubahan tersimpan ke folder lokal web dugpress.",
      );
    } catch (e) {
      notify("err", e instanceof Error ? e.message : "Gagal menyimpan.");
    } finally {
      setPublishing(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setAuthed(false);
  };

  const handleMediaUpload = async (file: File) => {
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
      setMedia((prev) => [data.item!, ...prev.filter((m) => m.name !== data.item!.name)]);
      logActivity(`Upload foto ${data.item.name}`);
      notify("ok", `Foto ${data.item.name} berhasil diupload.`);
    } catch (e) {
      notify("err", e instanceof Error ? e.message : "Upload gagal.");
    }
  };

  const handleMediaDelete = async (name: string) => {
    if (!confirm(`Hapus foto "${name}"?`)) return;
    try {
      const res = await fetch(`/api/media?name=${encodeURIComponent(name)}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error || "Gagal menghapus.");
      setMedia((prev) => prev.filter((m) => m.name !== name));
      logActivity(`Hapus foto ${name}`);
      notify("ok", `Foto ${name} dihapus.`);
    } catch (e) {
      notify("err", e instanceof Error ? e.message : "Gagal menghapus.");
    }
  };

  const allFlatProducts = useMemo(() => {
    if (!content) return [];
    return (Object.keys(content.collections) as CollectionKey[]).flatMap((col) =>
      content.collections[col].map((p) => ({ col, product: p })),
    );
  }, [content]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allFlatProducts.filter(({ col, product }) => {
      if (colFilter !== "all" && col !== colFilter) return false;
      if (!q) return true;
      return (
        product.title.toLowerCase().includes(q) ||
        product.handle.toLowerCase().includes(q)
      );
    });
  }, [allFlatProducts, colFilter, search]);

  const filteredArticles = useMemo(() => {
    if (!content) return [];
    const q = search.trim().toLowerCase();
    return content.news.filter(
      (n) => !q || n.title.toLowerCase().includes(q) || n.slug.toLowerCase().includes(q),
    );
  }, [content, search]);

  if (!authed) {
    return <LoginForm onSuccess={() => setAuthed(true)} />;
  }

  const totalProducts = allFlatProducts.length;
  const availableProducts = allFlatProducts.filter((x) => !x.product.soldOut).length;
  const publishedArticles = content?.news.filter((n) => n.status !== "draft").length ?? 0;
  const seoScore = content
    ? [
        content.seo.siteTitle,
        content.seo.metaDescription,
        content.seo.keywords,
        content.seo.ogImage,
      ].filter((v) => v && v.trim().length > 0).length * 25
    : 0;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 bg-[#0f172a] text-slate-300 flex flex-col justify-between min-h-screen sticky top-0 h-screen">
        <div>
          <div className="px-5 py-5 border-b border-slate-800">
            <div className="text-lg font-bold text-white tracking-tight">D.U.G Press</div>
            <span className="inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-600 text-white">
              Admin CMS
            </span>
          </div>

          <nav className="p-3 space-y-5 text-sm">
            <div>
              <div className="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                Overview
              </div>
              <button
                onClick={() => setTab("dashboard")}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition cursor-pointer ${
                  tab === "dashboard" ? "bg-blue-600/20 text-white font-semibold" : "hover:bg-slate-800"
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </button>
            </div>

            <div>
              <div className="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                Konten
              </div>
              <div className="space-y-1">
                <button
                  onClick={() => setTab("catalog")}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition cursor-pointer ${
                    tab === "catalog" ? "bg-blue-600/20 text-white font-semibold" : "hover:bg-slate-800"
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  Katalog &amp; Produk
                </button>
                <button
                  onClick={() => setTab("articles")}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition cursor-pointer ${
                    tab === "articles" ? "bg-blue-600/20 text-white font-semibold" : "hover:bg-slate-800"
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  Artikel (News)
                </button>
                <button
                  onClick={() => setTab("hero")}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition cursor-pointer ${
                    tab === "hero" ? "bg-blue-600/20 text-white font-semibold" : "hover:bg-slate-800"
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  Hero &amp; Slider
                </button>
                <button
                  onClick={() => setTab("events")}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition cursor-pointer ${
                    tab === "events" ? "bg-blue-600/20 text-white font-semibold" : "hover:bg-slate-800"
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  Upcoming Events
                </button>
                <button
                  onClick={() => setTab("media")}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition cursor-pointer ${
                    tab === "media" ? "bg-blue-600/20 text-white font-semibold" : "hover:bg-slate-800"
                  }`}
                >
                  <ImageIcon className="w-4 h-4" />
                  Media Library
                </button>
              </div>
            </div>

            <div>
              <div className="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                Optimasi
              </div>
              <button
                onClick={() => setTab("seo")}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition cursor-pointer ${
                  tab === "seo" ? "bg-blue-600/20 text-white font-semibold" : "hover:bg-slate-800"
                }`}
              >
                <Globe className="w-4 h-4" />
                SEO &amp; Meta
              </button>
            </div>

            <div>
              <div className="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                Sistem
              </div>
              <button
                onClick={() => setTab("settings")}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition cursor-pointer ${
                  tab === "settings" ? "bg-blue-600/20 text-white font-semibold" : "hover:bg-slate-800"
                }`}
              >
                <Settings className="w-4 h-4" />
                Pengaturan
              </button>
            </div>
          </nav>
        </div>

        <div className="p-3 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-slate-800/60">
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
              SA
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">Super Admin</div>
              <div className="text-[10px] text-slate-400 uppercase">
                {mode?.mode === "github" ? "GitHub Sync" : "Mode Lokal"}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk, artikel..."
              className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="flex items-center gap-2.5">
            {content?.settings.siteUrl && (
              <a
                href={content.settings.siteUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Lihat Website
              </a>
            )}
            <button
              onClick={() => {
                setTab("catalog");
                setProductModal({ open: true, collection: "all-books" });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Produk Baru
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </header>

        {/* Publish Bar when dirty */}
        {dirty && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 flex items-center justify-between gap-4">
            <span className="text-xs font-medium text-amber-900">
              Ada perubahan yang belum disimpan/publish ke{" "}
              <strong>{mode?.mode === "github" ? `GitHub (${mode.owner}/${mode.repo})` : "web dugpress"}</strong>.
            </span>
            <button
              onClick={handlePublish}
              disabled={publishing}
              className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {publishing
                ? "Menyimpan..."
                : mode?.mode === "github"
                  ? "Publish ke GitHub"
                  : "Simpan Perubahan"}
            </button>
          </div>
        )}

        {/* Toast */}
        {toast && (
          <div
            className={`mx-6 mt-4 px-4 py-2.5 rounded-xl text-xs font-semibold border ${
              toast.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {toast.text}
          </div>
        )}

        <main className="p-6 space-y-6 flex-1">
          {loading && !content && (
            <div className="text-sm text-slate-500">Memuat data D.U.G Press...</div>
          )}

          {/* DASHBOARD */}
          {content && tab === "dashboard" && (
            <>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                  <p className="text-sm text-slate-500">
                    Selamat datang di D.U.G Press Admin CMS
                  </p>
                </div>
                <button
                  onClick={() => {
                    setTab("articles");
                    setArticleModal({ open: true });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Artikel Baru
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="text-[11px] font-semibold text-slate-400 uppercase">Total Produk</div>
                  <div className="text-2xl font-bold mt-1">{totalProducts}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="text-[11px] font-semibold text-slate-400 uppercase">Produk Tersedia</div>
                  <div className="text-2xl font-bold mt-1 text-emerald-600">{availableProducts}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="text-[11px] font-semibold text-slate-400 uppercase">Artikel Tayang</div>
                  <div className="text-2xl font-bold mt-1">{publishedArticles}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="text-[11px] font-semibold text-slate-400 uppercase">Media Foto</div>
                  <div className="text-2xl font-bold mt-1">{media.length}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="text-[11px] font-semibold text-slate-400 uppercase">Kelengkapan SEO</div>
                  <div className="text-2xl font-bold mt-1 text-blue-600">{seoScore}%</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-bold text-slate-900">Artikel Terbaru</h2>
                    <button onClick={() => setTab("articles")} className="text-xs text-blue-600 hover:underline cursor-pointer">
                      Lihat semua
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {content.news.map((n) => (
                      <div key={n.slug} className="py-3 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 truncate">{n.title}</div>
                          <div className="text-xs text-slate-400">{n.date} • /{n.slug}</div>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded ${
                            n.status === "draft"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {n.status === "draft" ? "DRAFT" : "TAYANG"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h2 className="font-bold text-slate-900 mb-4">Aktivitas Terbaru</h2>
                  <div className="space-y-3">
                    {activity.map((a, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-slate-700 font-medium">{a.text}</div>
                          <div className="text-slate-400">{a.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* KATALOG & PRODUK */}
          {content && tab === "catalog" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Katalog &amp; Produk</h1>
                  <p className="text-sm text-slate-500">
                    Tambah, edit, hapus produk, atur harga, atau tandai Sold Out.
                  </p>
                </div>
                <button
                  onClick={() => setProductModal({ open: true, collection: colFilter === "all" ? "all-books" : colFilter })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Produk
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setColFilter("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    colFilter === "all" ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  Semua ({allFlatProducts.length})
                </button>
                {(Object.keys(COLLECTION_LABELS) as CollectionKey[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => setColFilter(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      colFilter === key ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    {COLLECTION_LABELS[key]} ({content.collections[key].length})
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Produk</th>
                      <th className="px-4 py-3">Koleksi</th>
                      <th className="px-4 py-3">Harga</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map(({ col, product }) => {
                      const imgName = product.image?.replace(/^\/images\//, "");
                      const preview = media.find((m) => m.name === imgName)?.previewUrl;
                      return (
                        <tr key={`${col}-${product.handle}`} className="hover:bg-slate-50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              {preview ? (
                                <img src={preview} alt={product.title} className="w-10 h-10 object-cover rounded bg-slate-100" />
                              ) : (
                                <div
                                  className="w-10 h-10 rounded flex items-center justify-center text-[9px] font-bold shrink-0"
                                  style={{ background: product.cover.bg, color: product.cover.fg }}
                                >
                                  {product.cover.label.slice(0, 5)}
                                </div>
                              )}
                              <div>
                                <div className="font-semibold text-slate-900">{product.title}</div>
                                <div className="text-xs text-slate-400">/{product.handle}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">{COLLECTION_LABELS[col]}</td>
                          <td className="px-4 py-3 text-sm font-medium">{formatRp(product.price)}</td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() =>
                                updateContent((prev) => ({
                                  ...prev,
                                  collections: {
                                    ...prev.collections,
                                    [col]: prev.collections[col].map((p) =>
                                      p.handle === product.handle ? { ...p, soldOut: !p.soldOut } : p,
                                    ),
                                  },
                                }), `Ubah status stok ${product.title}`)
                              }
                              className={`text-[11px] font-bold px-2.5 py-1 rounded cursor-pointer ${
                                product.soldOut
                                  ? "bg-red-100 text-red-700"
                                  : "bg-emerald-100 text-emerald-700"
                              }`}
                            >
                              {product.soldOut ? "SOLD OUT" : "TERSEDIA"}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex gap-1.5">
                              <button
                                onClick={() => setProductModal({ open: true, product, collection: col })}
                                className="p-1.5 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                                title="Edit"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (!confirm(`Hapus produk "${product.title}"?`)) return;
                                  updateContent((prev) => ({
                                    ...prev,
                                    collections: {
                                      ...prev.collections,
                                      [col]: prev.collections[col].filter((p) => p.handle !== product.handle),
                                    },
                                  }), `Hapus produk ${product.title}`);
                                }}
                                className="p-1.5 rounded hover:bg-red-100 text-red-600 cursor-pointer"
                                title="Hapus"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* ARTIKEL */}
          {content && tab === "articles" && (
            <>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Artikel (News)</h1>
                  <p className="text-sm text-slate-500">Buat dan kelola artikel berita D.U.G Press.</p>
                </div>
                <button
                  onClick={() => setArticleModal({ open: true })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Artikel Baru
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredArticles.map((post) => {
                  const imgName = post.image.replace(/^\/images\//, "");
                  const preview = media.find((m) => m.name === imgName)?.previewUrl;
                  return (
                    <div key={post.slug} className="bg-white rounded-xl border border-slate-200 p-4 flex gap-4">
                      <div className="w-20 h-24 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                        {preview && <img src={preview} alt={post.title} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                post.status === "draft"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-emerald-100 text-emerald-700"
                              }`}
                            >
                              {post.status === "draft" ? "DRAFT" : "TAYANG"}
                            </span>
                            <span className="text-xs text-slate-400">{post.date}</span>
                          </div>
                          <h3 className="font-bold text-sm text-slate-900 mt-1.5 line-clamp-2">{post.title}</h3>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{post.content}</p>
                        </div>
                        <div className="flex justify-end gap-2 mt-2">
                          <button
                            onClick={() => setArticleModal({ open: true, post })}
                            className="px-2.5 py-1 text-xs font-semibold rounded border border-slate-200 hover:bg-slate-50 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              if (!confirm(`Hapus artikel "${post.title}"?`)) return;
                              updateContent(
                                (prev) => ({
                                  ...prev,
                                  news: prev.news.filter((n) => n.slug !== post.slug),
                                }),
                                `Hapus artikel ${post.title}`,
                              );
                            }}
                            className="px-2.5 py-1 text-xs font-semibold rounded border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* HERO & SLIDER */}
          {content && tab === "hero" && (
            <>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Hero &amp; Slider Beranda</h1>
                <p className="text-sm text-slate-500">
                  Atur 2 kotak foto utama di bawah header dan foto-foto slide otomatisnya.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {content.hero.map((slot, slotIdx) => (
                  <div key={slotIdx} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-bold text-slate-900">Slot Hero #{slotIdx + 1}</h2>
                      <button
                        onClick={() => setHeroPicker({ open: true, slotIdx })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Tambah Foto Slide
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Caption</label>
                        <input
                          type="text"
                          value={slot.caption}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              hero: prev.hero.map((h, i) =>
                                i === slotIdx ? { ...h, caption: e.target.value } : h,
                              ),
                            }))
                          }
                          className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Link Tujuan</label>
                        <input
                          type="text"
                          value={slot.href}
                          onChange={(e) =>
                            updateContent((prev) => ({
                              ...prev,
                              hero: prev.hero.map((h, i) =>
                                i === slotIdx ? { ...h, href: e.target.value } : h,
                              ),
                            }))
                          }
                          className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      {slot.images.map((img, imgIdx) => {
                        const imgName = img.src.replace(/^\/images\//, "");
                        const preview = media.find((m) => m.name === imgName)?.previewUrl;
                        return (
                          <div key={imgIdx} className="flex items-center gap-3 p-2 rounded-lg border border-slate-200 bg-slate-50">
                            <div className="w-12 h-12 rounded bg-slate-200 overflow-hidden shrink-0">
                              {preview && <img src={preview} alt={img.alt} className="w-full h-full object-cover" />}
                            </div>
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="text-xs font-semibold text-slate-700 truncate">{img.src}</div>
                              <input
                                type="text"
                                value={img.alt}
                                onChange={(e) =>
                                  updateContent((prev) => ({
                                    ...prev,
                                    hero: prev.hero.map((h, i) =>
                                      i === slotIdx
                                        ? {
                                            ...h,
                                            images: h.images.map((im, j) =>
                                              j === imgIdx ? { ...im, alt: e.target.value } : im,
                                            ),
                                          }
                                        : h,
                                    ),
                                  }))
                                }
                                placeholder="Alt text foto..."
                                className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                              />
                            </div>
                            <button
                              onClick={() =>
                                updateContent(
                                  (prev) => ({
                                    ...prev,
                                    hero: prev.hero.map((h, i) =>
                                      i === slotIdx
                                        ? { ...h, images: h.images.filter((_, j) => j !== imgIdx) }
                                        : h,
                                    ),
                                  }),
                                  `Hapus foto slide di ${slot.caption}`,
                                )
                              }
                              className="p-1.5 text-red-600 hover:bg-red-100 rounded cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* UPCOMING EVENTS (RUNNING TEXT) */}
          {content && tab === "events" && (() => {
            const ev = content.upcomingEvents ?? {
              enabled: false,
              title: "Upcoming Events",
              text: "",
            };
            const setEv = (patch: Partial<typeof ev>) =>
              updateContent(
                (prev) => ({
                  ...prev,
                  upcomingEvents: {
                    ...(prev.upcomingEvents ?? { enabled: false, title: "Upcoming Events", text: "" }),
                    ...patch,
                  },
                }),
                "Ubah Upcoming Events",
              );

            return (
              <>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Upcoming Events (Running Text)</h1>
                  <p className="text-sm text-slate-500">
                    Jika diaktifkan dan teks diisi, running text akan tampil di website di bawah gambar Hero.
                    Jika dinonaktifkan atau teks kosong, bagian ini tidak akan tampil di website.
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 max-w-2xl">
                  <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ev.enabled}
                      onChange={(e) => setEv({ enabled: e.target.checked })}
                      className="w-4 h-4 rounded"
                    />
                    Tampilkan Running Text di Website
                  </label>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Section</label>
                    <input
                      type="text"
                      value={ev.title}
                      onChange={(e) => setEv({ title: e.target.value })}
                      placeholder="Upcoming Events"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Isi Running Text
                    </label>
                    <textarea
                      rows={3}
                      value={ev.text}
                      onChange={(e) => setEv({ text: e.target.value })}
                      placeholder="Contoh: Art Book Fair Jakarta 12–14 Des 2026  •  Workshop Zine Purwokerto 20 Des 2026"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="text-[11px] font-bold text-slate-400 uppercase">Status di Website</div>
                    {ev.enabled && ev.text.trim() ? (
                      <>
                        <div className="text-xs font-semibold text-emerald-700">
                          Akan tampil di website sebagai running text bold ({ev.title || "Upcoming Events"}).
                        </div>
                        <div className="border-y border-slate-300 py-2 overflow-hidden whitespace-nowrap font-bold text-lg text-slate-900">
                          {ev.text}
                        </div>
                      </>
                    ) : (
                      <div className="text-xs text-slate-500">
                        Tidak tampil di website (centang &quot;Tampilkan Running Text&quot; dan isi teks untuk menampilkannya).
                      </div>
                    )}
                  </div>
                </div>
              </>
            );
          })()}

          {/* MEDIA LIBRARY */}
          {content && tab === "media" && (
            <>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Media Library</h1>
                  <p className="text-sm text-slate-500">
                    Upload foto baru atau hapus foto dari folder <code>public/images/</code>.
                  </p>
                </div>
                <div>
                  <input
                    ref={mediaUploadRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleMediaUpload(f);
                    }}
                  />
                  <button
                    onClick={() => mediaUploadRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    Upload Foto
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                {media.map((m) => (
                  <div key={m.path} className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
                    <div className="aspect-square bg-slate-100 overflow-hidden">
                      <img src={m.previewUrl} alt={m.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-slate-800 truncate">{m.name}</div>
                        <div className="text-[11px] text-slate-400">{Math.round(m.size / 1024)} KB</div>
                      </div>
                      <div className="flex justify-between gap-1">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(m.path);
                            notify("ok", `Path ${m.path} disalin.`);
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1 py-1 text-[11px] rounded border border-slate-200 hover:bg-slate-50 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          Salin
                        </button>
                        <button
                          onClick={() => handleMediaDelete(m.name)}
                          className="p-1 rounded border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* SEO & META */}
          {content && tab === "seo" && (
            <>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">SEO &amp; Meta</h1>
                <p className="text-sm text-slate-500">
                  Atur tampilan website D.U.G Press di Google Search dan Social Share.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Meta Title Utama</label>
                    <input
                      type="text"
                      value={content.seo.siteTitle}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, siteTitle: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Template Judul Halaman</label>
                    <input
                      type="text"
                      value={content.seo.titleTemplate}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, titleTemplate: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Meta Description ({content.seo.metaDescription.length}/160 karakter)
                    </label>
                    <textarea
                      rows={3}
                      value={content.seo.metaDescription}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, metaDescription: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Keywords (pisahkan dengan koma)</label>
                    <input
                      type="text"
                      value={content.seo.keywords}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, keywords: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">OG Image (Share WhatsApp / IG)</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={content.seo.ogImage}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            seo: { ...prev.seo, ogImage: e.target.value },
                          }))
                        }
                        className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => setSeoOgPicker(true)}
                        className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 hover:bg-slate-50 cursor-pointer"
                      >
                        Pilih Foto
                      </button>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={content.seo.robotsIndex}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, robotsIndex: e.target.checked },
                        }))
                      }
                    />
                    Izinkan mesin pencari (Google) mengindeks website
                  </label>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                  <div className="text-xs font-bold text-slate-400 uppercase">Preview Google Search</div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="text-xs text-slate-500">{content.settings.siteUrl}</div>
                    <div className="text-lg text-blue-700 font-medium leading-snug">
                      {content.seo.siteTitle || "Dug Press"}
                    </div>
                    <div className="text-xs text-slate-600 leading-relaxed">
                      {content.seo.metaDescription || "Deskripsi website akan tampil di sini."}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* PENGATURAN */}
          {content && tab === "settings" && (
            <>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Pengaturan</h1>
                <p className="text-sm text-slate-500">
                  Atur profil toko, nomor WhatsApp checkout, pernyataan brand, dan status koneksi GitHub.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Website</label>
                    <input
                      type="text"
                      value={content.settings.siteName}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          settings: { ...prev.settings, siteName: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">URL Website Live</label>
                    <input
                      type="text"
                      value={content.settings.siteUrl}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          settings: { ...prev.settings, siteUrl: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nomor WhatsApp Admin Checkout (format 628xxx)
                    </label>
                    <input
                      type="text"
                      value={content.settings.adminWhatsapp}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          settings: { ...prev.settings, adminWhatsapp: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Email Kontak</label>
                      <input
                        type="email"
                        value={content.settings.contactEmail}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, contactEmail: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Email Wholesale</label>
                      <input
                        type="email"
                        value={content.settings.wholesaleEmail}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, wholesaleEmail: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Bank</label>
                      <input
                        type="text"
                        value={content.settings.bankName ?? ""}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, bankName: e.target.value },
                          }))
                        }
                        placeholder="BCA"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">No. Rekening</label>
                      <input
                        type="text"
                        value={content.settings.bankAccount ?? ""}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, bankAccount: e.target.value },
                          }))
                        }
                        placeholder="1234567890"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Atas Nama</label>
                      <input
                        type="text"
                        value={content.settings.bankHolder ?? ""}
                        onChange={(e) =>
                          updateContent((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, bankHolder: e.target.value },
                          }))
                        }
                        placeholder="Dug Press"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Pernyataan Brand (Teks Besar di Beranda)
                    </label>
                    <textarea
                      rows={4}
                      value={content.settings.brandStatement}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          settings: { ...prev.settings, brandStatement: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 h-fit">
                  <div className="font-bold text-slate-900">Status Sinkronisasi GitHub</div>
                  <div className="text-sm text-slate-600">
                    Mode aktif:{" "}
                    <span
                      className={`font-bold px-2 py-0.5 rounded text-xs ${
                        mode?.mode === "github"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {mode?.mode === "github" ? "GitHub API (Auto-Deploy Vercel)" : "Mode Lokal (Preview)"}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 space-y-1">
                    <div>Repository: <strong>{mode?.owner}/{mode?.repo}</strong> (branch: {mode?.branch})</div>
                    <div>
                      Untuk mengaktifkan auto-commit ke GitHub &amp; rebuild Vercel otomatis, isi{" "}
                      <code>GITHUB_TOKEN</code> di file <code>.env.local</code> (atau Environment Variables di Vercel).
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      {productModal.open && (
        <ProductModal
          initial={productModal.product}
          initialCollection={productModal.collection}
          media={media}
          onUploaded={(item) => setMedia((prev) => [item, ...prev])}
          onClose={() => setProductModal({ open: false, collection: "all-books" })}
          onSave={(col, product, oldHandle, oldCol) => {
            updateContent((prev) => {
              const next = { ...prev.collections };
              if (oldCol && oldHandle) {
                next[oldCol] = next[oldCol].filter((p) => p.handle !== oldHandle);
              }
              const exists = next[col].some((p) => p.handle === product.handle);
              next[col] = exists
                ? next[col].map((p) => (p.handle === product.handle ? product : p))
                : [product, ...next[col]];
              return { ...prev, collections: next };
            }, `${oldHandle ? "Edit" : "Tambah"} produk ${product.title}`);
            setProductModal({ open: false, collection: "all-books" });
          }}
        />
      )}

      {articleModal.open && (
        <ArticleModal
          initial={articleModal.post}
          media={media}
          onUploaded={(item) => setMedia((prev) => [item, ...prev])}
          onClose={() => setArticleModal({ open: false })}
          onSave={(post, oldSlug) => {
            updateContent((prev) => {
              const filtered = oldSlug
                ? prev.news.filter((n) => n.slug !== oldSlug)
                : prev.news.filter((n) => n.slug !== post.slug);
              return { ...prev, news: [post, ...filtered] };
            }, `${oldSlug ? "Edit" : "Buat"} artikel ${post.title}`);
            setArticleModal({ open: false });
          }}
        />
      )}

      <MediaPickerModal
        open={heroPicker.open}
        media={media}
        onClose={() => setHeroPicker({ open: false, slotIdx: 0 })}
        onUploaded={(item) => setMedia((prev) => [item, ...prev])}
        onSelect={(path) => {
          updateContent(
            (prev) => ({
              ...prev,
              hero: prev.hero.map((h, i) =>
                i === heroPicker.slotIdx
                  ? { ...h, images: [...h.images, { src: path, alt: h.caption }] }
                  : h,
              ),
            }),
            `Tambah foto slide ke Hero #${heroPicker.slotIdx + 1}`,
          );
        }}
      />

      <MediaPickerModal
        open={seoOgPicker}
        media={media}
        onClose={() => setSeoOgPicker(false)}
        onUploaded={(item) => setMedia((prev) => [item, ...prev])}
        onSelect={(path) =>
          updateContent((prev) => ({
            ...prev,
            seo: { ...prev.seo, ogImage: path },
          }), "Ubah OG Image SEO")
        }
      />
    </div>
  );
}
