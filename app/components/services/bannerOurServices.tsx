import HeroBanner from "../ui/hero-banner";
import ourServicesImg from "~/assets/our-services.webp";
import { FiCode } from "react-icons/fi";

const BannerOurServices = () => {
  return (
    <HeroBanner
      badge={{
        icon: <FiCode className="size-3.5" aria-hidden="true" />,
        text: "Services",
      }}
      title={
        <>
          Software engineering and{" "}
          <span className="text-primary">cybersecurity</span>
        </>
      }
      description="Build AI workflows, operations portals, and web and mobile apps. For software you already run, we can review security, fix issues, and help keep it up to date."
      button={{ text: "Explore services", href: "#service-options" }}
      image={{
        src: ourServicesImg,
        alt: "",
        width: 515,
        height: 455,
        showOnMobile: false,
      }}
      contentAlignment="left"
    />
  );
};

export default BannerOurServices;
