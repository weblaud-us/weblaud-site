import type { AdminService } from "~/lib/types";
import {
  useBlurAnimation,
  useBlurAnimationList,
} from "~/hooks/useBlurAnimation";
import { blurAnimation, getBlurAnimationClasses } from "~/lib/animations";
import { ServiceCard, type ServiceCardProps } from "../ui/service-card";
import SectionBadge from "../ui/section-badge";
import { FiLayers } from "react-icons/fi";

interface OurServicesProps {
  sections: (ServiceCardProps & { id: string })[];
  services: AdminService[];
}

const OurServices = ({ sections, services }: OurServicesProps) => {
  const cards = [
    ...sections.map(({ id, ...card }) => ({ key: id, anchor: id, card })),
    ...services.map((service) => ({
      key: service._id,
      anchor: undefined,
      card: {
        title: service.title,
        description: service.description,
        features: service.features,
        image: service.image,
      },
    })),
  ];
  const [titleRef, isTitleVisible] = useBlurAnimation<HTMLHeadingElement>(0.1);

  const { itemRefs, isItemVisible } = useBlurAnimationList(
    cards.map(({ key }) => key),
    0.05,
  );

  return (
    <section id="service-options" aria-labelledby="service-options-heading" className="scroll-mt-28 bg-black px-4 sm:px-6 lg:px-8 xl:px-10 py-6 lg:py-15">
      <div className="max-w-7xl mx-auto">
        <div className="text-center my-12 md:my-16">
          <SectionBadge
            icon={<FiLayers className="size-3.5" aria-hidden="true" />}
            text="For founders and operations teams"
            color="#0a84ff"
            className="mb-4"
          />
          <h2
            id="service-options-heading"
            ref={titleRef}
            className={`text-white font-barlow font-bold text-2xl md:text-3xl lg:text-4xl mb-4 tracking-tight ${getBlurAnimationClasses(isTitleVisible)}`}
          >
            Engineering capabilities
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
          {cards.map(({ key, anchor, card }, index) => {
            const isVisible = isItemVisible(key);
            const animation = blurAnimation(isVisible, index, {
              variant: "default",
              staggerDelay: 80,
            });

            return (
              <article
                key={key}
                id={anchor}
                tabIndex={anchor ? -1 : undefined}
                ref={(el) => {
                  if (el) itemRefs.current.set(key, el);
                }}
                className={`h-full scroll-mt-28 rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${
                  anchor ? "lg:col-span-6 xl:col-span-3" : "lg:col-span-4"
                }`}
              >
                <ServiceCard
                  {...card}
                  className={animation.className}
                  style={animation.style}
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default OurServices;
