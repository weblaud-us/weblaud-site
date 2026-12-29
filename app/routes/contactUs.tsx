import type { Route } from "./+types/contactUs";
import { useSearchParams } from "react-router";
import BannerContactUs from "~/components/contact/bannerContactUs";
import ContactFormAndInfo from "~/components/contact/contactFormAndInfo";
import { DIGITAL_PARTNER_SERVICE } from "~/data/landing/links";
import { ApiError } from "~/lib/api.server";
import { isContactBot, submitContact } from "~/lib/contact-submission.server";
import { parseBudget, parseHeardAbout, parseTimeline } from "~/lib/leads";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();

  if (isContactBot(formData)) return { ok: true };

  const partnership = new URL(request.url).searchParams.get("service") === DIGITAL_PARTNER_SERVICE;
  const text = (key: string) => String(formData.get(key) ?? "").trim();
  let message = text("message");
  if (partnership) {
    if (message.length < 10) return { error: "Tell us a little more about the problem you want to solve." };
    const tools = text("currentTools");
    const recurring = text("recurringNeeds");
    // Keep the complete brief in the existing spam, duplicate and conversion checks.
    message = [
      message,
      tools && `Current tools: ${tools}`,
      recurring && `Recurring needs: ${recurring}`,
    ].filter(Boolean).join("\n\n");
    if (message.length > 5000) return { error: "Shorten the brief to 5,000 characters including tools and recurring needs." };
  }

  try {
    await submitContact(request, formData, {
      firstName: text("firstName"),
      lastName: text("lastName"),
      email: text("email"),
      phone: text("phone") || undefined,
      message,
      heardAbout: parseHeardAbout(formData.get("heardAbout")),
      ...(partnership
        ? { service: DIGITAL_PARTNER_SERVICE, monthlyBudget: text("monthlyBudget") || undefined }
        : { budget: parseBudget(formData.get("budget")), timeline: parseTimeline(formData.get("timeline")) }),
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
  const [searchParams] = useSearchParams();
  const isSecurityQuote = searchParams.get("service") === "cybersecurity";
  const isPartnership = searchParams.get("service") === DIGITAL_PARTNER_SERVICE;

  return (
    <div>
      <BannerContactUs isSecurityQuote={isSecurityQuote} isPartnership={isPartnership} />
      <ContactFormAndInfo isSecurityQuote={isSecurityQuote} isPartnership={isPartnership} />
    </div>
  );
};

export default ContactUs;
