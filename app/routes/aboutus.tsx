import type { Route } from "./+types/aboutus";
import BannerAboutUs from "~/components/aboutUs/bannerAboutUs";
import Discuss from "~/components/aboutUs/discuss";
import OurMissionAndStory from "~/components/aboutUs/ourMissionAndStory";
import OurTrack from "~/components/aboutUs/ourTrack";
import TheTeam from "~/components/aboutUs/theTeam";
import { fetchOptional, resolveMediaUrl } from "~/lib/api.server";
import { optimizeMediaUrl } from "~/lib/media";
import type { AboutInfo, TeamMember } from "~/lib/types";
import { COMPANY_LOCATION_COPY } from "~/lib/constants";

export async function loader() {
  const [aboutInfo, team] = await Promise.all([
    fetchOptional<AboutInfo | null>("/about", null),
    fetchOptional<TeamMember[]>("/team", []),
  ]);

  const resolvedTeam = team.map((member) => ({
    ...member,
    // Avatars render at most ~300 px; uploads are ~2 MB PNGs.
    avatar: optimizeMediaUrl(resolveMediaUrl(member.avatar), 640),
  }));

  return { aboutInfo, team: resolvedTeam };
}

export function headers() {
  return {
    "Cache-Control": "public, max-age=300, s-maxage=3600",
  };
}

export function meta({ data }: Route.MetaArgs) {
  const title = "The Engineering Team Behind Weblaud";
  const description = COMPANY_LOCATION_COPY;
  return [
    { title },
    {
      name: "description",
      content:
        description,
    },
    {
      property: "og:title",
      content: title,
    },
    {
      property: "og:description",
      content:
        description,
    },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://weblaud.com/aboutus" },
    { property: "og:image", content: "https://weblaud.com/og-image.jpg" },
    { property: "og:image:alt", content: "About Weblaud - Our Team" },
    { name: "twitter:card", content: "summary_large_image" },
    {
      name: "twitter:title",
      content: title,
    },
    {
      name: "twitter:description",
      content:
        description,
    },
    { name: "twitter:image", content: "https://weblaud.com/og-image.jpg" },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: "About Weblaud LLC",
        description:
          description,
        url: "https://weblaud.com/aboutus",
        mainEntity: {
          "@type": "Organization",
          name: "Weblaud LLC",
          legalName: "Weblaud LLC",
          url: "https://weblaud.com",
          logo: "https://weblaud.com/favicon.png",
          employee: data?.team.map((member) => ({
            "@type": "Person",
            name: member.name,
            jobTitle: member.title,
            worksFor: { "@type": "Organization", name: "Weblaud LLC" },
          })),
        },
      },
    },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://weblaud.com",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "About Us",
            item: "https://weblaud.com/aboutus",
          },
        ],
      },
    },
    { tagName: "link", rel: "canonical", href: "https://weblaud.com/aboutus" },
  ];
}

const AboutUs = ({ loaderData }: Route.ComponentProps) => {
  const { aboutInfo, team } = loaderData;
  return (
    <div>
      <BannerAboutUs />
      <TheTeam teamMembers={team} />
      <OurTrack />
      <OurMissionAndStory
        story={aboutInfo?.story}
        mission={aboutInfo?.mission}
      />
      <Discuss />
    </div>
  );
};

export default AboutUs;

//
