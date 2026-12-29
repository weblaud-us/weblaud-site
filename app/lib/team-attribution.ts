import { COMPANY } from "./constants";
import type { Insight, PublicTeamMember } from "./types";

function creditKey(name: string) {
  const key = name.trim().replace(/\s+/g, " ").toLowerCase();
  return key === "kazi arif ishtique" ? "kazi md. arif ishtique" : key;
}

export const isCompanyCredit = (name: string) => creditKey(name) === creditKey(COMPANY.name);

// Add known reused names here under their normalized key. Each reviewed source
// path maps to a member ID. Missing entries stay unlinked even if a namesake
// leaves the roster. No individual overrides have been approved yet.
const reviewedCredits = new Map<string, ReadonlyMap<string, string>>();

export function matchTeamMember(name: string, team: PublicTeamMember[], sourcePath?: string) {
  const key = creditKey(name);
  if (!key || isCompanyCredit(name)) return;

  const matches = team.filter((member) => member.isActive && creditKey(member.name) === key);
  const reviewed = reviewedCredits.get(key);
  if (reviewed) {
    const id = sourcePath && reviewed.get(sourcePath);
    return id ? matches.find((member) => member._id === id) : undefined;
  }
  return matches.length === 1 ? matches[0] : undefined;
}

export function profilePath(member?: PublicTeamMember) {
  return member?.isActive && member.slug && member.headline?.trim() ? `/team/${member.slug}` : undefined;
}

export function profileIdentity(path?: string) {
  if (!path) return {};
  const url = `${COMPANY.url}${path}`;
  return { url, "@id": `${url}#person` };
}

// An explicit identity must never be reassigned to a namesake.
export function insightMember({ author, slug }: Pick<Insight, "author" | "slug">, team: PublicTeamMember[]) {
  return author.teamMemberId
    ? team.find((member) => member.isActive && member._id === author.teamMemberId)
    : matchTeamMember(author.name, team, `/insights/${slug}`);
}

export function insightAuthor({ author, slug }: Pick<Insight, "author" | "slug">, team: PublicTeamMember[]) {
  const member = insightMember({ author, slug }, team);
  return {
    name: member?.name ?? author.name,
    role: member?.title ?? author.role,
    profilePath: profilePath(member),
    avatarUrl: member?.avatar ?? (author.teamMemberId ? undefined : author.avatarUrl),
  };
}
