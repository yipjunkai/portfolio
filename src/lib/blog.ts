import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");
const WORDS_PER_MINUTE = 220;

interface PostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  readingMinutes: number;
}

interface Post {
  meta: PostMeta;
  content: string;
}

/** Accept YAML dates and strings; normalize dates to ISO day strings. */
function toIsoDate(value: unknown): string | undefined {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string" && value.trim() !== "") {
    return value.trim();
  }
  return undefined;
}

function readingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function getPost(slug: string): Post | null {
  const filePath = path.join(BLOG_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);

  const date = toIsoDate(data.date);

  if (typeof data.title !== "string" || !date) {
    throw new Error(`Invalid frontmatter in content/blog/${slug}.mdx: "title" and "date" are required.`);
  }

  const meta: PostMeta = {
    slug,
    title: data.title,
    description: typeof data.description === "string" ? data.description : "",
    date,
    updated: toIsoDate(data.updated),
    readingMinutes: readingMinutes(content)
  };

  return { meta, content };
}

export function getAllPosts(): PostMeta[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter(file => file.endsWith(".mdx"))
    .map(file => getPost(file.slice(0, -".mdx".length)))
    .filter((post): post is Post => post !== null)
    .map(post => post.meta)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function formatPostDate(iso: string, locale: string): string {
  // Format in UTC so a date-only value renders as the same calendar day in every timezone.
  return new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(iso));
}
