import fs from "node:fs/promises";
import path from "node:path";
import type { MediaItem, ModeInfo, SiteContent } from "./types";

const CONTENT_REL_PATH = "content/site-content.json";
const IMAGES_REL_DIR = "public/images";

function getConfig() {
  const token = (process.env.GITHUB_TOKEN || "").trim();
  const owner = (process.env.GITHUB_OWNER || "dagdigdugpress-oss").trim();
  const repo = (process.env.GITHUB_REPO || "website").trim();
  const branch = (process.env.GITHUB_BRANCH || "main").trim();
  const localPath = (process.env.LOCAL_STOREFRONT_PATH || "").trim();
  return { token, owner, repo, branch, localPath };
}

export function getModeInfo(): ModeInfo {
  const { token, owner, repo, branch } = getConfig();
  return {
    mode: token ? "github" : "local",
    owner,
    repo,
    branch,
    hasToken: Boolean(token),
  };
}

async function githubRequest<T>(endpoint: string, init: RequestInit = {}): Promise<T> {
  const { token } = getConfig();
  const res = await fetch(`https://api.github.com${endpoint}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub API ${res.status}: ${text}`);
  }
  return (await res.json()) as T;
}

export async function readSiteContent(): Promise<{ content: SiteContent; sha?: string }> {
  const { token, owner, repo, branch, localPath } = getConfig();

  if (token) {
    const data = await githubRequest<{ content: string; sha: string }>(
      `/repos/${owner}/${repo}/contents/${CONTENT_REL_PATH}?ref=${encodeURIComponent(branch)}`,
    );
    const decoded = Buffer.from(data.content, "base64").toString("utf-8");
    return { content: JSON.parse(decoded) as SiteContent, sha: data.sha };
  }

  if (!localPath) {
    throw new Error("GITHUB_TOKEN belum diisi dan LOCAL_STOREFRONT_PATH tidak tersedia.");
  }

  const filePath = path.join(localPath, CONTENT_REL_PATH);
  const raw = await fs.readFile(filePath, "utf-8");
  return { content: JSON.parse(raw) as SiteContent };
}

export async function writeSiteContent(
  content: SiteContent,
  message = "chore(cms): update site content",
): Promise<{ sha?: string }> {
  const { token, owner, repo, branch, localPath } = getConfig();
  const serialized = JSON.stringify(content, null, 2) + "\n";

  if (token) {
    let currentSha: string | undefined;
    try {
      const existing = await githubRequest<{ sha: string }>(
        `/repos/${owner}/${repo}/contents/${CONTENT_REL_PATH}?ref=${encodeURIComponent(branch)}`,
      );
      currentSha = existing.sha;
    } catch {
      // File belum ada
    }

    const res = await githubRequest<{ content: { sha: string } }>(
      `/repos/${owner}/${repo}/contents/${CONTENT_REL_PATH}`,
      {
        method: "PUT",
        body: JSON.stringify({
          message,
          content: Buffer.from(serialized, "utf-8").toString("base64"),
          branch,
          ...(currentSha ? { sha: currentSha } : {}),
        }),
      },
    );
    return { sha: res.content.sha };
  }

  if (!localPath) {
    throw new Error("GITHUB_TOKEN belum diisi dan LOCAL_STOREFRONT_PATH tidak tersedia.");
  }

  const filePath = path.join(localPath, CONTENT_REL_PATH);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, serialized, "utf-8");
  return {};
}

export async function listMedia(): Promise<MediaItem[]> {
  const { token, owner, repo, branch, localPath } = getConfig();

  if (token) {
    const items = await githubRequest<
      Array<{ name: string; path: string; size: number; sha: string; type: string }>
    >(`/repos/${owner}/${repo}/contents/${IMAGES_REL_DIR}?ref=${encodeURIComponent(branch)}`);

    return items
      .filter((it) => it.type === "file" && /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(it.name))
      .map((it) => ({
        name: it.name,
        path: `/images/${it.name}`,
        size: it.size,
        sha: it.sha,
        previewUrl: `/api/local-image/${encodeURIComponent(it.name)}`,
      }));
  }

  if (!localPath) return [];
  const dir = path.join(localPath, IMAGES_REL_DIR);
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const out: MediaItem[] = [];
    for (const entry of entries) {
      if (!entry.isFile() || !/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(entry.name)) continue;
      const stat = await fs.stat(path.join(dir, entry.name));
      out.push({
        name: entry.name,
        path: `/images/${entry.name}`,
        size: stat.size,
        previewUrl: `/api/local-image/${encodeURIComponent(entry.name)}`,
      });
    }
    return out;
  } catch {
    return [];
  }
}

export async function uploadMedia(
  filename: string,
  base64Content: string,
): Promise<MediaItem> {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase();
  const { token, owner, repo, branch, localPath } = getConfig();

  if (token) {
    const relPath = `${IMAGES_REL_DIR}/${safeName}`;
    let currentSha: string | undefined;
    try {
      const existing = await githubRequest<{ sha: string }>(
        `/repos/${owner}/${repo}/contents/${relPath}?ref=${encodeURIComponent(branch)}`,
      );
      currentSha = existing.sha;
    } catch {
      // File baru
    }

    const res = await githubRequest<{ content: { sha: string; size: number } }>(
      `/repos/${owner}/${repo}/contents/${relPath}`,
      {
        method: "PUT",
        body: JSON.stringify({
          message: `chore(cms): upload media ${safeName}`,
          content: base64Content,
          branch,
          ...(currentSha ? { sha: currentSha } : {}),
        }),
      },
    );
    return {
      name: safeName,
      path: `/images/${safeName}`,
      size: res.content.size,
      sha: res.content.sha,
      previewUrl: `/api/local-image/${encodeURIComponent(safeName)}`,
    };
  }

  if (!localPath) {
    throw new Error("GITHUB_TOKEN belum diisi dan LOCAL_STOREFRONT_PATH tidak tersedia.");
  }

  const dest = path.join(localPath, IMAGES_REL_DIR, safeName);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  const buf = Buffer.from(base64Content, "base64");
  await fs.writeFile(dest, buf);
  return {
    name: safeName,
    path: `/images/${safeName}`,
    size: buf.length,
    previewUrl: `/api/local-image/${encodeURIComponent(safeName)}`,
  };
}

export async function deleteMedia(filename: string): Promise<void> {
  const safeName = path.basename(filename);
  const { token, owner, repo, branch, localPath } = getConfig();

  if (token) {
    const relPath = `${IMAGES_REL_DIR}/${safeName}`;
    const existing = await githubRequest<{ sha: string }>(
      `/repos/${owner}/${repo}/contents/${relPath}?ref=${encodeURIComponent(branch)}`,
    );
    await githubRequest(`/repos/${owner}/${repo}/contents/${relPath}`, {
      method: "DELETE",
      body: JSON.stringify({
        message: `chore(cms): delete media ${safeName}`,
        sha: existing.sha,
        branch,
      }),
    });
    return;
  }

  if (!localPath) {
    throw new Error("GITHUB_TOKEN belum diisi dan LOCAL_STOREFRONT_PATH tidak tersedia.");
  }

  await fs.unlink(path.join(localPath, IMAGES_REL_DIR, safeName));
}

export async function readImageBytes(filename: string): Promise<{ buf: Buffer; mime: string } | null> {
  const safeName = path.basename(filename);
  const ext = path.extname(safeName).toLowerCase();
  const mimeMap: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".avif": "image/avif",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
  };
  const mime = mimeMap[ext] || "application/octet-stream";
  const { token, owner, repo, branch, localPath } = getConfig();

  if (token) {
    const res = await fetch(
      `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${IMAGES_REL_DIR}/${encodeURIComponent(safeName)}`,
      { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
    );
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    return { buf: Buffer.from(arr), mime };
  }

  if (!localPath) return null;
  try {
    const buf = await fs.readFile(path.join(localPath, IMAGES_REL_DIR, safeName));
    return { buf, mime };
  } catch {
    return null;
  }
}
