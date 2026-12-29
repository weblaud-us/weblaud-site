import { apiFetch, resolveMediaUrl } from "./api.server";
import type { PublicTeamMember } from "./types";

// This release uses the active directory only. Standalone biographies
// aren't served by this checkout, so never emit a speculative profile URL.
export async function loadPublicTeam(): Promise<PublicTeamMember[]> {
  try {
    const members = await apiFetch<PublicTeamMember[]>("/team", { signal: AbortSignal.timeout(2000) });
    return members.filter((member) => member?.isActive === true && member.name && member.title)
      .map(({ _id, name, title, isActive, order, createdAt, avatar }) => ({
        _id, name, title, isActive, order, createdAt, social: {},
        avatar: avatar ? resolveMediaUrl(avatar) : undefined,
      }));
  } catch {
    return [];
  }
}
