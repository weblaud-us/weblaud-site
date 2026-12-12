import type { Route } from "./+types/contactUs";
import BannerContactUs from "~/components/contact/bannerContactUs";
import ContactFormAndInfo from "~/components/contact/contactFormAndInfo";
import { ApiError } from "~/lib/api.server";
import { isContactBot, submitContact } from "~/lib/contact-submission.server";
import { parseBudget, parseHeardAbout, parseTimeline } from "~/lib/leads";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();

  if (isContactBot(formData)) return { ok: true };

  try {
    await submitContact(request, formData, {
      firstName: String(formData.get("firstName") ?? "").trim(),
      lastName: String(formData.get("lastName") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim() || undefined,
      message: String(formData.get("message") ?? "").trim(),
      heardAbout: parseHeardAbout(formData.get("heardAbout")),
      budget: parseBudget(formData.get("budget")),
      timeline: parseTimeline(formData.get("timeline")),
    });
  } catch (err) {
    if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
      return { error: err.message };
    }
    return { error: "Your message couldn’t be sent. Try again." };
  }

  return { ok: true };
}

export function headers() {
  return {
    "Cache-Control": "public, max-age=300, s-maxage=3600",
  };
}

export function meta({}: Route.MetaArgs) {
  const description = "Tell Weblaud what you need to build, connect or improve. Share your project goals and constraints so our engineers can review the next step.";
  return [
    { title: "Contact Us – Weblaud LLC Software Development Company" },
    {
      name: "description",
      content:
        description,
    },
    { property: "og:title", content: "Contact Us - Get In Touch With Weblaud" },
    {
      property: "og:description",
      content:
        description,
    },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://weblaud.com/contact" },
    { property: "og:image", content: "https://weblaud.com/og-image.jpg" },
    { property: "og:image:alt", content: "Contact Weblaud" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: "Contact Weblaud - Let's Work Together" },
    {
      name: "twitter:description",
      content:
        description,
    },
    { name: "twitter:image", content: "https://weblaud.com/og-image.jpg" },
    { tagName: "link", rel: "canonical", href: "https://weblaud.com/contact" },
  ];
}

const ContactUs = () => {
  return (
    <div>
      <BannerContactUs />
      <ContactFormAndInfo />
    </div>
  );
};

export default ContactUs;
