import { COMPANY } from "./constants";
import { teamPortraitUrl, teamShareImage } from "./media";
import { breadcrumbList, ORG_REF, socialMeta } from "./schema-helpers";
import { profileIdentity, profilePath } from "./team-attribution";
import type { PublicTeamMember, PublicTeamStory } from "./types";

const teamUrl = `${COMPANY.url}/team`;
const teamImage = `${COMPANY.url}/og/team.png`;
const crumbs = [{ name: "Home", url: COMPANY.url }, { name: "Team", url: teamUrl }];

function person(member: PublicTeamMember) {
  return {
    "@type": "Person",
    ...profileIdentity(profilePath(member)),
    name: member.name,
    jobTitle: member.title,
    worksFor: ORG_REF,
    ...(member.avatar && { image: teamPortraitUrl(member.avatar, 720) }),
  };
}

export function directoryMeta(team: PublicTeamMember[]) {
  const breadcrumb = breadcrumbList(`${teamUrl}#breadcrumb`, crumbs);
  return [
    ...socialMeta({
      title: "Meet the team | Weblaud",
      description: "Meet the people behind Weblaud. Explore their roles, read their stories and see how they work on your software.",
      url: teamUrl, image: teamImage, imageAlt: "Meet the people behind Weblaud",
    }),
    { "script:ld+json": {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Meet the people behind Weblaud",
      url: teamUrl,
      breadcrumb,
      ...(team.length > 0 && {
        mainEntity: {
          "@type": "ItemList",
          itemListElement: team.map((member, index) => ({
            "@type": "ListItem", position: index + 1, item: person(member),
          })),
        },
      }),
    } },
  ];
}

export function storyMeta(story: PublicTeamStory) {
  const url = `${teamUrl}/${story.slug}`;
  const image = teamShareImage(story.avatar, teamImage);
  return [
    ...socialMeta({
      title: `${story.name}, ${story.title} | Weblaud`,
      description: story.headline,
      url, image, imageAlt: image === teamImage ? "Meet the people behind Weblaud" : story.name,
    }),
    { "script:ld+json": {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      name: story.name,
      url,
      dateModified: story.publicUpdatedAt,
      breadcrumb: breadcrumbList(`${url}#breadcrumb`, [...crumbs, { name: story.name, url }]),
      mainEntity: {
        ...person(story),
        description: story.headline,
        ...(story.social.linkedin && { sameAs: [story.social.linkedin] }),
      },
    } },
  ];
}
