import type { Route } from "./+types/aboutus";
import BannerAboutUs from "~/components/aboutUs/bannerAboutUs";
import Discuss from "~/components/aboutUs/discuss";
import OurMissionAndStory from "~/components/aboutUs/ourMissionAndStory";
import OurTrack from "~/components/aboutUs/ourTrack";
import TheTeam from "~/components/aboutUs/theTeam";
import { fetchOptional } from "~/lib/api.server";
import { loadPublicTeam } from "~/lib/team.server";
import { profileIdentity, profilePath } from "~/lib/team-attribution";
import type { AboutInfo } from "~/lib/types";
import { COMPANY_LOCATION_COPY } from "~/lib/constants";

export async function loader() {
  const [aboutInfo, team] = await Promise.all([
    fetchOptional<AboutInfo | null>("/about", null),
    loadPublicTeam(),
  ]);

  return { aboutInfo, team };
}

export function headers() {
  return {
    "Cache-Control": "private, no-store",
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
            ...profileIdentity(profilePath(member)),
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
