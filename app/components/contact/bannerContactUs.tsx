import contactImage from "~/assets/contact-us.webp";
import HeroBanner from "../ui/hero-banner";
import { LazyBookingModal as BookingModal } from "~/components/ui/lazy-booking-modal";
import { useState } from "react";
import { FiMail } from "react-icons/fi";

const BannerContactUs = ({ isSecurityQuote, isPartnership }: { isSecurityQuote: boolean; isPartnership: boolean }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <HeroBanner
        badge={{
          icon: <FiMail className="size-3.5" aria-hidden="true" />,
          text: isPartnership ? "Digital Partnership" : isSecurityQuote ? "Cybersecurity" : "Project inquiries",
        }}
        title="Talk to Weblaud"
        description={isPartnership
          ? "Tell us where work gets stuck. We’ll discuss what to improve first and how ongoing support could help."
          : isSecurityQuote
          ? "Discuss a one-time security review or ongoing support for your applications, APIs and cloud infrastructure."
          : "Share the work you want to fix or the product you need to launch."}
        button={{ text: isPartnership ? "Discuss a partnership" : isSecurityQuote ? "Request a security quote" : "Send project details", href: "#project-details" }}
        secondaryButton={{ text: "Book a call", onClick: () => setIsModalOpen(true) }}
        image={{
          src: contactImage,
          alt: "",
          width: 367,
          height: 367,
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

export default BannerContactUs;
