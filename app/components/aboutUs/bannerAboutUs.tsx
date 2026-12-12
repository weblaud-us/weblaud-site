import HeroBanner from "../ui/hero-banner";
import techCube from "~/assets/about-us.webp";
import { LazyBookingModal as BookingModal } from "~/components/ui/lazy-booking-modal";
import { useState } from "react";
import { COMPANY_LOCATION_COPY } from "~/lib/constants";
import { Users } from "lucide-react";

const BannerAboutUs = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <HeroBanner
        badge={{
          icon: <Users className="size-3.5" aria-hidden="true" />,
          text: "Meet the team",
        }}
        title={
          <>
            The engineers behind{" "}
            <span className="text-primary">Weblaud</span>
          </>
        }
        description={COMPANY_LOCATION_COPY}
        button={{
          text: "Book a call",
          onClick: () => {
            setIsModalOpen(true);
          },
        }}
        image={{
          src: techCube,
          alt: "",
          width: 357,
          height: 326,
          showOnMobile: false,
        }}
        contentAlignment="left"
      />
      <BookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export default BannerAboutUs;
