export type CoverVariant =
  | "type"
  | "circle"
  | "dots"
  | "stripes"
  | "grid"
  | "spiral"
  | "box"
  | "set";

export type Cover = {
  bg: string;
  fg: string;
  accent?: string;
  label: string;
  sub?: string;
  variant: CoverVariant;
  ratio?: number;
};

export type CollectionKey =
  | "all-books"
  | "dug-press-books"
  | "vouchers"
  | "merch"
  | "sample-sale";

export type Product = {
  handle: string;
  title: string;
  price: number;
  compareAtPrice?: number;
  soldOut?: boolean;
  description: string;
  cover: Cover;
  image?: string;
  seoTitle?: string;
  seoDescription?: string;
};

export type NewsPost = {
  slug: string;
  title: string;
  date: string;
  image: string;
  gallery?: string[];
  status?: "published" | "draft";
  author?: string;
  category?: string;
  tags?: string[];
  content?: string;
  seoTitle?: string;
  seoDescription?: string;
};

export type HeroSlot = {
  href: string;
  caption: string;
  images: { src: string; alt: string }[];
};

export type UpcomingEvents = {
  enabled: boolean;
  title: string;
  text: string;
};

export type SiteSettings = {
  siteName: string;
  siteUrl: string;
  brandStatement: string;
  adminWhatsapp: string;
  contactEmail: string;
  wholesaleEmail: string;
  bankName?: string;
  bankAccount?: string;
  bankHolder?: string;
};

export type SeoSettings = {
  siteTitle: string;
  titleTemplate: string;
  metaDescription: string;
  keywords: string;
  ogImage: string;
  robotsIndex: boolean;
};

export type SiteContent = {
  settings: SiteSettings;
  upcomingEvents?: UpcomingEvents;
  seo: SeoSettings;
  hero: HeroSlot[];
  collections: Record<CollectionKey, Product[]>;
  news: NewsPost[];
};

export type MediaItem = {
  name: string;
  path: string;
  size: number;
  sha?: string;
  previewUrl: string;
};

export type ModeInfo = {
  mode: "github" | "local";
  owner: string;
  repo: string;
  branch: string;
  hasToken: boolean;
};
