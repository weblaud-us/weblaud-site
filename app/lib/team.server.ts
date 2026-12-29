import { ApiError, apiFetch, fetchOptional, resolveMediaUrl } from "./api.server";
import { insightMember } from "./team-attribution";
import type { Insight, PublicTeamMember, PublicTeamStory } from "./types";

const validSlug = (value: unknown): value is string =>
  typeof value === "string" && value.length <= 80 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const text = (value: unknown): value is string => typeof value === "string" && !!value.trim();
const validDate = (value: unknown): value is string => text(value) && Number.isFinite(Date.parse(value));

function safeUrl(value: unknown, hosts?: string[]) {
  if (!text(value)) return;
  try {
    const url = new URL(value);
    if (url.username || url.password || (hosts && url.port)) return;
    if (hosts && !hosts.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`))) return;
    if (url.protocol === "https:" || (!hosts && url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) {
      return url.href;
    }
  } catch {
    // Omit malformed legacy links.
  }
}

// Keep the SSR payload safe even while different API versions are serving requests.
function publicMember(member: PublicTeamMember): PublicTeamMember {
  if (![member._id, member.name, member.title].every(text) ||
      !Number.isSafeInteger(member.order) || !validDate(member.createdAt)) {
    throw new Error("Invalid team member");
  }
  const live = validSlug(member.slug) && text(member.headline);
  return {
    _id: member._id,
    name: member.name,
    title: member.title,
    avatar: text(member.avatar) ? safeUrl(resolveMediaUrl(member.avatar)) : undefined,
    isActive: true,
    order: member.order,
    createdAt: member.createdAt,
    social: {
      linkedin: safeUrl(member.social?.linkedin, ["linkedin.com"]),
      facebook: safeUrl(member.social?.facebook, ["facebook.com"]),
      twitter: safeUrl(member.social?.twitter, ["twitter.com", "x.com"]),
    },
    ...(live && {
      slug: member.slug,
      headline: member.headline,
      publicUpdatedAt: validDate(member.publicUpdatedAt) ? member.publicUpdatedAt : undefined,
    }),
  };
}

function unavailable() {
  return new Response("Team information is temporarily unavailable.", {
    status: 503,
    headers: { "Cache-Control": "no-store", "Retry-After": "60" },
  });
}

export async function loadPublicTeam(required = false): Promise<PublicTeamMember[]> {
  try {
    const members = await apiFetch<PublicTeamMember[]>("/team", {
      signal: AbortSignal.timeout(required ? 4000 : 2000),
    });
    if (!Array.isArray(members) || members.some((member) => typeof member?.isActive !== "boolean")) {
      throw new Error("Invalid team response");
    }
    return members.filter((member) => member.isActive).map(publicMember);
  } catch {
    if (required) throw unavailable();
    console.warn("[team] Roster unavailable, omitting team links.");
    return [];
  }
}

function notFound() {
  return new Response("Story not found", { status: 404, headers: { "Cache-Control": "no-store" } });
}

async function loadStory(slug: string): Promise<PublicTeamStory> {
  try {
    const raw = await apiFetch<PublicTeamStory>(`/team/slug/${slug}`, { signal: AbortSignal.timeout(4000) });
    if (raw?.isActive === false) throw notFound();
    const member = publicMember(raw);
    if (raw.isActive !== true || member.slug !== slug || !member.headline ||
        !Array.isArray(raw.chapters) || raw.chapters.length < 3 || raw.chapters.length > 4 ||
        !raw.chapters.every((chapter) => text(chapter?.heading) && text(chapter?.text)) ||
        !Array.isArray(raw.onYourProject) || raw.onYourProject.length !== 3 || !raw.onYourProject.every(text)) {
      throw unavailable();
    }
    const photo = safeUrl(raw.photo);
    return {
      ...member,
      slug,
      headline: member.headline,
      chapters: raw.chapters.map(({ heading, text }) => ({ heading, text })),
      onYourProject: raw.onYourProject,
      ...(photo && text(raw.photoAlt) && text(raw.photoCaption) && {
        photo, photoAlt: raw.photoAlt, photoCaption: raw.photoCaption,
      }),
    };
  } catch (error) {
    if ((error instanceof ApiError || error instanceof Response) && error.status === 404) throw notFound();
    throw unavailable();
  }
}

export async function loadTeamStory(slug: string) {
  if (!validSlug(slug)) throw notFound();
  const [story, team, insights] = await Promise.all([
    loadStory(slug),
    loadPublicTeam(),
    fetchOptional<Insight[]>("/insights", [], { signal: AbortSignal.timeout(2000) }),
  ]);
  const live = team.filter((member) => member.slug);
  const index = live.findIndex((member) => member._id === story._id);
  const next = index >= 0 && live.length > 1 ? live[(index + 1) % live.length] : undefined;
  // The API sorts public articles newest first and includes their full bodies.
  const articles = (Array.isArray(insights) ? insights : [])
    .filter((article) => article?.isActive !== false && text(article?.author?.name) &&
      text(article.slug) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug) && text(article.title) && text(article.summary) &&
      insightMember(article, team)?._id === story._id)
    .map(({ slug, title, summary }) => ({ slug, title, summary }));
  return {
    story,
    articles,
    next: next?.slug ? { slug: next.slug, name: next.name, title: next.title, avatar: next.avatar } : undefined,
  };
}
