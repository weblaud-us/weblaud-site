import HeroBanner from "../ui/hero-banner";
import ourProjectsImg from "~/assets/our-projects.webp";
import { FiLayers } from "react-icons/fi";

const BannerOurProjects = ({ productsOnly = false }: { productsOnly?: boolean }) => {
  return (
    <HeroBanner
      badge={{
        icon: <FiLayers className="w-3.5 h-3.5" />,
        text: "Engineering",
        badgeLabel: "Portfolio",
      }}
      title={productsOnly ? (
        <>Software we <span className="text-primary">build and run</span></>
      ) : (
        <>Software projects and <span className="text-primary">design examples</span></>
      )}
      description={productsOnly
        ? "See how our AI products handle calls and customer requests."
        : "See how software handles day-to-day work and what our engineers consider when designing a system."
      }
      button={productsOnly ? { text: "See our products", href: "#built-products" } : undefined}
      image={{
        src: ourProjectsImg,
        alt: "",
        width: 353,
        height: 314,
        showOnMobile: false,
      }}
      contentAlignment="left"
    />
  );
};

export default BannerOurProjects;
