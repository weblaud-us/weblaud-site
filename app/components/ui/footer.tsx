import { Link, useRouteLoaderData } from "react-router";
import { isDashboardPath } from "~/lib/dashboard-paths";
import { FaFacebook, FaLinkedin, FaInstagram } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { IoIosMail } from "react-icons/io";
import { IoCallSharp } from "react-icons/io5";
import { motion } from "framer-motion";
import IconTile from "./icon-tile";
import { useBlurAnimation } from "~/hooks/useBlurAnimation";
import { getBlurAnimationClasses } from "~/lib/animations";
import weblaudFooterLogo from "~/assets/Weblaud_LLC_Footer.svg";
import type { ContactInfo as ContactInfoType } from "~/lib/types";
import { ChevronRight, Globe2 } from "lucide-react";
import { landingLinksIn } from "~/data/landing/links";
import { PRODUCTS_PATH, PRODUCT_LINKS, productPath } from "~/data/product-links";
import { ANSWERS_PATH } from "~/data/answers/paths";
import { OPEN_CONSENT_EVENT } from "~/lib/consent";
import { COMPANY, COMPANY_FOOTER_TAGLINE, COMPANY_LOCATION_COPY, WHITE_LABEL_PATH } from "~/lib/constants";

interface FooterProps {
  contactInfo: ContactInfoType | null;
}

const toNavLinks = (links: { path: string; label: string }[]) =>
  links.map(({ path, label }) => ({ label, href: path }));

export const footerNavGroups = [
  {
    title: "Company",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/aboutus" },
      { label: "Meet the team", href: "/team" },
      { label: "Career", href: "/career" },
      { label: "Contact", href: "/contact" },
      // Existing clients had no way back into the portal from the site.
      { label: "Client login", href: "/portal/login" },
    ],
  },
  {
    title: "Solutions",
    links: [
      ...toNavLinks(landingLinksIn("solutions")),
      { label: "For startups", href: "/for-startups" },
      { label: "For agencies", href: WHITE_LABEL_PATH },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Services", href: "/services" },
      { label: "Work", href: "/projects" },
      // The footer grid is full (lg:grid-cols-7), so products sit here
      // rather than in a group of their own.
      { label: "Products", href: PRODUCTS_PATH },
      ...PRODUCT_LINKS.map((product) => ({ label: product.name, href: productPath(product.slug) })),
      { label: "Pricing guide", href: "/software-development-cost" },
      { label: "Buyer answers", href: ANSWERS_PATH },
      { label: "Project cost estimator", href: "/calculator" },
      { label: "Free Website Audit", href: "/audit" },
      { label: "Insights", href: "/insights" },
    ],
  },
  {
    title: "Compare",
    links: [
      ...toNavLinks(landingLinksIn("vs")),
      { label: "Choosing an Agency", href: "/best-software-agency" },
    ],
  },
];

export const socialLinks: { icon: React.ReactNode; url: string }[] = [
  {
    icon: <FaFacebook className="text-blue-500 text-xl" />,
    url: "https://facebook.com/weblaud",
  },
  {
    icon: <FaXTwitter className="text-blue-500 text-xl" />,
    url: "https://x.com/weblaud",
  },
  {
    icon: <FaLinkedin className="text-blue-500 text-xl" />,
    url: "https://www.linkedin.com/company/weblaud",
  },
  {
    icon: <FaInstagram className="text-blue-500 text-xl" />,
    url: "https://instagram.com/weblaud",
  },
];

export function footerContactItems(contactInfo: ContactInfoType | null) {
  const email = contactInfo?.email || COMPANY.email;
  const phone = contactInfo?.phone || COMPANY.phone;
  return [
    {
      icon: <IoIosMail className="text-primary text-base" />,
      text: email,
      href: `mailto:${email}`,
    },
    {
      icon: <IoCallSharp className="text-primary text-base" />,
      text: phone,
      href: `tel:${phone.replace(/[^+\d]/g, "")}`,
    },
  ];
}

export const legalLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms-of-service" },
];

const Footer: React.FC<FooterProps> = ({ contactInfo }) => {
  const needsConsent = !!(useRouteLoaderData("root") as { needsConsent?: boolean } | undefined)?.needsConsent;
  const [footerRef, isFooterVisible] = useBlurAnimation<HTMLDivElement>(0.05, false);
  const contactItems = footerContactItems(contactInfo);

  return (
    <footer className="bg-black text-white pt-0 pb-10 relative overflow-hidden">
      {/* Ambient Gradient Lights */}
      <motion.div className="absolute w-72 h-72 top-10 -left-20 bg-blue-500/20 rounded-full blur-[100px] pointer-events-none" />
      <motion.div className="absolute w-80 h-80 bottom-0 right-10 bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <motion.div className="absolute w-64 h-64 top-1/3 right-1/4 bg-purple-500/15 rounded-full blur-[100px] pointer-events-none" />

      <div
        ref={footerRef}
        className={`max-w-7xl border-t border-white/[0.08] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 ${getBlurAnimationClasses(
          isFooterVisible
        )}`}
      >
        {/* Main Grid with 2-col on mobile, expanding to 7-col on desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-6 sm:gap-8 lg:gap-8 pt-8 sm:pt-12 pb-10 sm:pb-14">
          {/* Brand Column (takes 2 cols on mobile and lg) */}
          <div className="col-span-2 sm:col-span-2 lg:col-span-2 space-y-3.5 sm:space-y-4">
            <Link to="/" className="inline-block">
              <img
                src={weblaudFooterLogo}
                alt="Weblaud LLC"
                className="h-8 sm:h-10 md:h-12 w-auto"
              />
            </Link>
            <p className="max-w-sm font-barlow text-sm font-medium leading-relaxed text-gray-300 sm:text-base">
              {COMPANY_FOOTER_TAGLINE}
            </p>

            <div className="space-y-2.5 border-t border-white/[0.08] pt-3.5 sm:pt-4">
              {contactItems.map(({ icon, text, href }) => (
                <div key={href} className="flex items-center gap-2.5 text-xs text-gray-400 font-barlow">
                  <span className="shrink-0" aria-hidden="true">{icon}</span>
                  <a
                    href={href}
                    className="min-w-0 wrap-break-word rounded-sm transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    {text}
                  </a>
                </div>
              ))}
              <div className="flex max-w-sm items-start gap-2.5 font-barlow text-xs leading-relaxed text-gray-400">
                <Globe2 className="mt-px size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{COMPANY_LOCATION_COPY}</span>
              </div>
            </div>
          </div>

          {/* Navigation List Columns */}
          {footerNavGroups.map((group) => (
            <div key={group.title} className="col-span-1 space-y-3 sm:space-y-4">
              <h2 className="text-[11px] sm:text-xs font-mono font-semibold tracking-wider text-white uppercase select-none">
                {group.title}
              </h2>
              <ul className="space-y-2 sm:space-y-2.5">
                {group.links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      to={href}
                      reloadDocument={isDashboardPath(href)}
                      className="group/link inline-flex items-center text-xs sm:text-sm font-barlow text-gray-400 hover:text-white transition-colors duration-200"
                    >
                      <span className="transition-transform duration-200 group-hover/link:translate-x-1">
                        {label}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 ml-1 text-primary opacity-0 -translate-x-1.5 group-hover/link:opacity-100 group-hover/link:translate-x-0 transition-all duration-200 shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Social Links Column */}
          <div className="col-span-1 space-y-3 sm:space-y-4">
            <h2 className="text-[11px] sm:text-xs font-mono font-semibold tracking-wider text-white uppercase select-none">
              Connect
            </h2>
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5 max-w-max">
              {socialLinks.map(({ icon, url }, index) => (
                <motion.div
                  key={index}
                  whileHover={{ y: -3, scale: 1.05 }}
                  transition={{ duration: 0.2 }}
                >
                  <IconTile href={url} size="sm" ariaLabel={`Visit ${url}`}>
                    {icon}
                  </IconTile>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Legal */}
        <div className="border-t border-white/[0.06] pt-5 sm:pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-[11px] sm:text-xs font-barlow text-gray-500 text-center sm:text-left">
          <p>&copy; {new Date().getFullYear()} Weblaud LLC. All rights reserved.</p>
          <div className="flex items-center gap-4 sm:gap-6">
            {legalLinks.map(({ label, href }) => (
              <Link
                key={label}
                to={href}
                reloadDocument={isDashboardPath(href)}
                className="hover:text-gray-300 transition-colors duration-200"
              >
                {label}
              </Link>
            ))}
            {/* Only where a consent banner applies (EEA/UK/CH) — lets a
                visitor change or withdraw their choice at any time. */}
            {needsConsent && (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
                className="hover:text-gray-300 transition-colors duration-200"
              >
                Cookie settings
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

