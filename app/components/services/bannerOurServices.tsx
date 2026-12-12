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
          Software engineering for{" "}
          <span className="text-primary">products and operations</span>
        </>
      }
      description="Give your team fewer manual steps and your customers a better way to reach you. We build AI workflows, operations portals, and web and mobile apps for a fixed scope and fee."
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
