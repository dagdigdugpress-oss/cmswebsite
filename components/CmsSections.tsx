"use client";

import { Plus, Trash2 } from "lucide-react";
import type {
  Contributor,
  MediaItem,
  ModeInfo,
  NavLinkItem,
  ProgramItem,
  SiteContent,
  SocialLinkItem,
} from "@/lib/types";

export type SectionTab =
  | "about"
  | "contributors"
  | "contact"
  | "programs"
  | "distribution"
  | "collaboration"
  | "partnership"
  | "homepage"
  | "navigation"
  | "footer"
  | "social";

type Props = {
  tab: SectionTab;
  content: SiteContent;
  media: MediaItem[];
  mode: ModeInfo | null;
  updateContent: (updater: (prev: SiteContent) => SiteContent, logText?: string) => void;
  onOpenHeroPicker: (slotIdx: number) => void;
};

export default function CmsSections({
  tab,
  content,
  media,
  mode,
  updateContent,
  onOpenHeroPicker,
}: Props) {
  const people = content.people ?? {};
  const service = content.service ?? {};
  const footer = content.footer ?? {};
  const navigation: NavLinkItem[] = content.navigation ?? [
    { label: "All Books", href: "/collections/all-books" },
    { label: "Merch", href: "/collections/merch" },
    { label: "News", href: "/news" },
    { label: "About", href: "/about" },
    { label: "Our Program", href: "/service" },
    { label: "Contact", href: "/contact" },
  ];
  const social: SocialLinkItem[] = content.social ?? [];
  const contributors: Contributor[] = people.contributors ?? [];

  const setPeople = (patch: Partial<typeof people>, logText?: string) =>
    updateContent((prev) => ({ ...prev, people: { ...(prev.people ?? {}), ...patch } }), logText);

  const setService = (patch: Partial<typeof service>, logText?: string) =>
    updateContent((prev) => ({ ...prev, service: { ...(prev.service ?? {}), ...patch } }), logText);

  const setFooter = (patch: Partial<typeof footer>, logText?: string) =>
    updateContent((prev) => ({ ...prev, footer: { ...(prev.footer ?? {}), ...patch } }), logText);

  if (tab === "about") {
    return (
      <>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">About DugPress</h1>
          <p className="text-sm text-slate-500">
            Konten ini tampil di halaman <code>/about</code> website utama.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 max-w-3xl">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Halaman About</label>
            <input
              type="text"
              value={people.aboutTitle ?? "About Dug Press"}
              onChange={(e) => setPeople({ aboutTitle: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi About DugPress</label>
            <p className="text-[11px] text-slate-500 mb-1">
              Pisahkan paragraf dengan satu baris kosong. Paragraf pertama tampil sebagai kalimat besar,
              paragraf berikutnya tampil sebagai isi di bawahnya.
            </p>
            <textarea
              rows={14}
              value={people.aboutContent ?? content.settings.brandStatement}
              onChange={(e) => setPeople({ aboutContent: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>
      </>
    );
  }

  if (tab === "contributors") {
    return (
      <>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Contributors Management</h1>
            <p className="text-sm text-slate-500">
              Daftar kontributor, penulis, dan kolaborator yang tampil di halaman About.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setPeople(
                {
                  contributors: [
                    ...contributors,
                    { id: `c-${Date.now()}`, name: "Nama Kontributor", role: "Writer / Designer", bio: "", link: "" },
                  ],
                },
                "Tambah kontributor baru",
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Kontributor
          </button>
        </div>

        <div className="space-y-3 max-w-3xl">
          {contributors.length === 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
              Belum ada kontributor. Klik &quot;Tambah Kontributor&quot; untuk menambahkan.
            </div>
          )}
          {contributors.map((c, idx) => (
            <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    setPeople(
                      { contributors: contributors.filter((x) => x.id !== c.id) },
                      `Hapus kontributor ${c.name}`,
                    )
                  }
                  className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={c.name}
                  onChange={(e) =>
                    setPeople({
                      contributors: contributors.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)),
                    })
                  }
                  placeholder="Nama"
                  className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={c.role}
                  onChange={(e) =>
                    setPeople({
                      contributors: contributors.map((x) => (x.id === c.id ? { ...x, role: e.target.value } : x)),
                    })
                  }
                  placeholder="Peran (mis. Editor, Illustrator)"
                  className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <textarea
                rows={4}
                value={c.bio ?? ""}
                onChange={(e) =>
                  setPeople({
                    contributors: contributors.map((x) => (x.id === c.id ? { ...x, bio: e.target.value } : x)),
                  })
                }
                placeholder="Bio singkat (opsional)"
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={c.link ?? ""}
                  onChange={(e) =>
                    setPeople({
                      contributors: contributors.map((x) => (x.id === c.id ? { ...x, link: e.target.value } : x)),
                    })
                  }
                  placeholder="Link Instagram / Website (opsional)"
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <div className="flex items-center gap-2">
                  {c.photo && (
                    <img
                      src={media.find((m) => m.path === c.photo)?.previewUrl ?? c.photo}
                      alt=""
                      className="w-8 h-10 object-cover rounded border border-slate-200"
                    />
                  )}
                  <select
                    value={c.photo ?? ""}
                    onChange={(e) =>
                      setPeople({
                        contributors: contributors.map((x) =>
                          x.id === c.id ? { ...x, photo: e.target.value || undefined } : x,
                        ),
                      })
                    }
                    className="flex-1 min-w-0 px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="">Foto (pilih dari Media)</option>
                    {c.photo && !media.some((m) => m.path === c.photo) && (
                      <option value={c.photo}>{c.photo}</option>
                    )}
                    {media.map((m) => (
                      <option key={m.path} value={m.path}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (tab === "contact") {
    return (
      <>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Contact Information</h1>
          <p className="text-sm text-slate-500">
            Mengatur halaman <code>/contact</code>, WhatsApp notifikasi checkout, dan rekening transfer bank.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
          <label className="block text-xs font-semibold text-slate-700">Intro Halaman Contact</label>
          <p className="text-[11px] text-slate-500">
            Pisahkan paragraf dengan satu baris kosong. Paragraf pertama tampil sebagai kalimat besar,
            paragraf berikutnya tampil sebagai isi di bawahnya.
          </p>
          <textarea
            rows={8}
            value={people.contactIntro ?? ""}
            onChange={(e) => setPeople({ contactIntro: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Admin (628xxx)</label>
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
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp di halaman Contact (pisahkan dengan koma)</label>
                <input
                  type="text"
                  value={people.contactPhone ?? ""}
                  onChange={(e) => setPeople({ contactPhone: e.target.value })}
                  placeholder="0851xxx (Iyan), 0895xxx (Fahrul)"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jam Operasional</label>
                <input
                  type="text"
                  value={people.contactHours ?? ""}
                  onChange={(e) => setPeople({ contactHours: e.target.value })}
                  placeholder="Senin–Jumat, 10.00–17.00 WIB"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat Studio / Toko</label>
              <textarea
                rows={2}
                value={people.contactAddress ?? ""}
                onChange={(e) => setPeople({ contactAddress: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Kontak</label>
              <input
                type="text"
                value={people.contactNote ?? ""}
                onChange={(e) => setPeople({ contactNote: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit">
            <div className="font-bold text-slate-900 text-sm">Rekening Pembayaran Checkout</div>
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
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (tab === "programs") {
    const programs: ProgramItem[] = service.programs ?? [];
    const setProgram = (id: string, patch: Partial<ProgramItem>) =>
      setService({ programs: programs.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
    const move = (idx: number, dir: -1 | 1) => {
      const next = [...programs];
      const j = idx + dir;
      if (j < 0 || j >= next.length) return;
      [next[idx], next[j]] = [next[j], next[idx]];
      setService({ programs: next }, "Ubah urutan program");
    };
    const detailFields: { key: keyof ProgramItem; label: string }[] = [
      { key: "audience", label: "Peserta" },
      { key: "tools", label: "Alat" },
      { key: "format", label: "Format" },
      { key: "place", label: "Tempat" },
      { key: "duration", label: "Durasi" },
    ];
    return (
      <>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Program List</h1>
            <p className="text-sm text-slate-500">
              Tampil di halaman Our Program (<code>/service</code>) di website utama.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setService(
                {
                  programs: [
                    ...programs,
                    { id: `program-${Date.now()}`, title: "Program Baru", subtitle: "", description: "" },
                  ],
                },
                "Tambah program baru",
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Program
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-2 max-w-3xl">
          <label className="block text-xs font-semibold text-slate-700">Intro Our Program</label>
          <p className="text-[11px] text-slate-500">
            Pisahkan paragraf dengan satu baris kosong. Paragraf pertama tampil sebagai kalimat besar,
            paragraf berikutnya tampil sebagai isi di bawahnya.
          </p>
          <textarea
            rows={10}
            value={service.programIntro ?? ""}
            onChange={(e) => setService({ programIntro: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div className="space-y-3 max-w-3xl">
          {programs.length === 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
              Belum ada program. Klik &quot;Tambah Program&quot; untuk menambahkan.
            </div>
          )}
          {programs.map((p, idx) => (
            <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    className="px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                    title="Naik"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    disabled={idx === programs.length - 1}
                    className="px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                    title="Turun"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setService(
                        { programs: programs.filter((x) => x.id !== p.id) },
                        `Hapus program ${p.title}`,
                      )
                    }
                    className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={p.title}
                  onChange={(e) => setProgram(p.id, { title: e.target.value })}
                  placeholder="Nama program (mis. Zine Workshop)"
                  className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={p.subtitle ?? ""}
                  onChange={(e) => setProgram(p.id, { subtitle: e.target.value })}
                  placeholder="Sub judul (mis. Klasifikazine)"
                  className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <textarea
                rows={4}
                value={p.description ?? ""}
                onChange={(e) => setProgram(p.id, { description: e.target.value })}
                placeholder="Deskripsi program"
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {detailFields.map((f) => (
                  <input
                    key={f.key}
                    type="text"
                    value={(p[f.key] as string | undefined) ?? ""}
                    onChange={(e) => setProgram(p.id, { [f.key]: e.target.value } as Partial<ProgramItem>)}
                    placeholder={`${f.label} (opsional)`}
                    className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                ))}
                <div className="flex items-center gap-2">
                  {p.photo && (
                    <img
                      src={media.find((m) => m.path === p.photo)?.previewUrl ?? p.photo}
                      alt=""
                      className="w-8 h-10 object-cover rounded border border-slate-200"
                    />
                  )}
                  <select
                    value={p.photo ?? ""}
                    onChange={(e) => setProgram(p.id, { photo: e.target.value || undefined })}
                    className="flex-1 min-w-0 px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="">Foto (pilih dari Media)</option>
                    {p.photo && !media.some((m) => m.path === p.photo) && (
                      <option value={p.photo}>{p.photo}</option>
                    )}
                    {media.map((m) => (
                      <option key={m.path} value={m.path}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (tab === "distribution" || tab === "collaboration" || tab === "partnership") {
    const map = {
      distribution: {
        heading: "Distribution",
        titleKey: "distributionTitle" as const,
        contentKey: "distributionContent" as const,
        defaultTitle: "Distribution",
        extraEmail: true,
      },
      collaboration: {
        heading: "Collaboration",
        titleKey: "collaborationTitle" as const,
        contentKey: "collaborationContent" as const,
        defaultTitle: "Collaboration",
        extraEmail: false,
      },
      partnership: {
        heading: "Partnership",
        titleKey: "partnershipTitle" as const,
        contentKey: "partnershipContent" as const,
        defaultTitle: "Partnership",
        extraEmail: false,
      },
    }[tab];

    return (
      <>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{map.heading}</h1>
          <p className="text-sm text-slate-500">
            Tampil di halaman Our Program (<code>/service</code>) dan <code>/{tab}</code> di website utama.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 max-w-3xl">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Judul</label>
            <input
              type="text"
              value={service[map.titleKey] ?? map.defaultTitle}
              onChange={(e) => setService({ [map.titleKey]: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          {map.extraEmail && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Distribusi / Wholesale</label>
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
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Konten / Informasi</label>
            <textarea
              rows={6}
              value={service[map.contentKey] ?? ""}
              onChange={(e) => setService({ [map.contentKey]: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>
      </>
    );
  }

  if (tab === "homepage") {
    return (
      <>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Homepage Content</h1>
          <p className="text-sm text-slate-500">
            Atur Hero &amp; Slider beranda, Pernyataan Brand, Nama Website, dan Status GitHub.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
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
            <div className="text-xs text-slate-500">
              Repository: <strong>{mode?.owner}/{mode?.repo}</strong> (branch: {mode?.branch})
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {content.hero.map((slot, slotIdx) => (
            <div key={slotIdx} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-900">Slot Hero #{slotIdx + 1}</h2>
                <button
                  type="button"
                  onClick={() => onOpenHeroPicker(slotIdx)}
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
                        hero: prev.hero.map((h, i) => (i === slotIdx ? { ...h, caption: e.target.value } : h)),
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
                        hero: prev.hero.map((h, i) => (i === slotIdx ? { ...h, href: e.target.value } : h)),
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
                        type="button"
                        onClick={() =>
                          updateContent(
                            (prev) => ({
                              ...prev,
                              hero: prev.hero.map((h, i) =>
                                i === slotIdx ? { ...h, images: h.images.filter((_, j) => j !== imgIdx) } : h,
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
    );
  }

  if (tab === "navigation") {
    return (
      <>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Navigation Settings</h1>
            <p className="text-sm text-slate-500">Atur daftar link menu pada drawer navigasi website.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              updateContent(
                (prev) => ({
                  ...prev,
                  navigation: [...navigation, { label: "Menu Baru", href: "/" }],
                }),
                "Tambah link navigasi",
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Menu
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 max-w-2xl">
          {navigation.map((item, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <input
                type="text"
                value={item.label}
                onChange={(e) =>
                  updateContent((prev) => ({
                    ...prev,
                    navigation: navigation.map((n, i) => (i === idx ? { ...n, label: e.target.value } : n)),
                  }))
                }
                placeholder="Label Menu"
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                value={item.href}
                onChange={(e) =>
                  updateContent((prev) => ({
                    ...prev,
                    navigation: navigation.map((n, i) => (i === idx ? { ...n, href: e.target.value } : n)),
                  }))
                }
                placeholder="/path"
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <button
                type="button"
                onClick={() =>
                  updateContent(
                    (prev) => ({ ...prev, navigation: navigation.filter((_, i) => i !== idx) }),
                    `Hapus menu ${item.label}`,
                  )
                }
                className="p-2 text-red-600 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (tab === "footer") {
    const shopLinks = footer.shopLinks ?? [
      { label: "All Books", href: "/collections/all-books" },
      { label: "Merch", href: "/collections/merch" },
    ];
    const infoLinks = footer.infoLinks ?? [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Our Program", href: "/service" },
      { label: "Distribution", href: "/distribution" },
      { label: "Terms", href: "/terms" },
      { label: "News", href: "/news" },
    ];

    return (
      <>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Footer Settings</h1>
          <p className="text-sm text-slate-500">Atur link kolom Shop, kolom Info, teks Newsletter, dan Copyright.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-bold text-sm text-slate-900">Kolom Shop</div>
              <button
                type="button"
                onClick={() => setFooter({ shopLinks: [...shopLinks, { label: "Link Baru", href: "/" }] })}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                + Tambah
              </button>
            </div>
            {shopLinks.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) =>
                    setFooter({
                      shopLinks: shopLinks.map((l, i) => (i === idx ? { ...l, label: e.target.value } : l)),
                    })
                  }
                  className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={item.href}
                  onChange={(e) =>
                    setFooter({
                      shopLinks: shopLinks.map((l, i) => (i === idx ? { ...l, href: e.target.value } : l)),
                    })
                  }
                  className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setFooter({ shopLinks: shopLinks.filter((_, i) => i !== idx) })}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-bold text-sm text-slate-900">Kolom Info</div>
              <button
                type="button"
                onClick={() => setFooter({ infoLinks: [...infoLinks, { label: "Link Baru", href: "/" }] })}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                + Tambah
              </button>
            </div>
            {infoLinks.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) =>
                    setFooter({
                      infoLinks: infoLinks.map((l, i) => (i === idx ? { ...l, label: e.target.value } : l)),
                    })
                  }
                  className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={item.href}
                  onChange={(e) =>
                    setFooter({
                      infoLinks: infoLinks.map((l, i) => (i === idx ? { ...l, href: e.target.value } : l)),
                    })
                  }
                  className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setFooter({ infoLinks: infoLinks.filter((_, i) => i !== idx) })}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 max-w-2xl">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Teks Newsletter Footer</label>
            <input
              type="text"
              value={footer.newsletterText ?? "Berlangganan untuk kabar rilisan terbaru."}
              onChange={(e) => setFooter({ newsletterText: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Teks Copyright</label>
            <input
              type="text"
              value={footer.copyrightText ?? "Dug Press"}
              onChange={(e) => setFooter({ copyrightText: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>
      </>
    );
  }

  // tab === "social"
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Social Media</h1>
          <p className="text-sm text-slate-500">Atur link media sosial yang tampil di footer website.</p>
        </div>
        <button
          type="button"
          onClick={() =>
            updateContent(
              (prev) => ({
                ...prev,
                social: [...social, { label: "Instagram", url: "https://instagram.com" }],
              }),
              "Tambah link sosial media",
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tambah Sosial Media
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 max-w-2xl">
        {social.map((item, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <input
              type="text"
              value={item.label}
              onChange={(e) =>
                updateContent((prev) => ({
                  ...prev,
                  social: social.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s)),
                }))
              }
              placeholder="Nama Platform (Instagram, TikTok...)"
              className="w-44 px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="url"
              value={item.url}
              onChange={(e) =>
                updateContent((prev) => ({
                  ...prev,
                  social: social.map((s, i) => (i === idx ? { ...s, url: e.target.value } : s)),
                }))
              }
              placeholder="https://..."
              className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <button
              type="button"
              onClick={() =>
                updateContent(
                  (prev) => ({ ...prev, social: social.filter((_, i) => i !== idx) }),
                  `Hapus sosial media ${item.label}`,
                )
              }
              className="p-2 text-red-600 hover:bg-red-50 rounded cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
