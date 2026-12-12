import { ArrowRight, PhoneCall, Workflow } from "lucide-react";
import { Link } from "react-router";
import { PRODUCT_LINKS, productPath } from "~/data/product-links";
import { useBlurAnimation } from "~/hooks/useBlurAnimation";
import { getBlurAnimationClasses } from "~/lib/animations";

export default function OurTrack() {
  const [titleRef, isTitleVisible] = useBlurAnimation<HTMLHeadingElement>();
  const [cardsRef, areCardsVisible] = useBlurAnimation<HTMLUListElement>();

  return (
    <section aria-labelledby="products-proof-heading" className="relative overflow-hidden bg-black px-4 py-16 text-white sm:px-6 md:py-24 lg:px-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        <h2
          id="products-proof-heading"
          ref={titleRef}
          className={`mb-12 text-center font-barlow text-2xl font-bold tracking-tight md:mb-16 md:text-4xl ${getBlurAnimationClasses(isTitleVisible)}`}
        >
          AI products we build and run
        </h2>
        <ul ref={cardsRef} className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2 sm:gap-5 md:gap-6">
          {PRODUCT_LINKS.map((product, index) => {
            const Icon = product.slug === "laudline" ? PhoneCall : Workflow;

            return (
              <li
                key={product.slug}
                className={getBlurAnimationClasses(areCardsVisible)}
                style={{ transitionDelay: `${index * 90}ms` }}
              >
                <Link
                  to={productPath(product.slug)}
                  className="group flex h-full flex-col rounded-2xl border border-[#1f1f1f] bg-[#0e0e0e] p-6 transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary md:p-7"
                >
                  <div className="mb-4 flex items-center justify-between gap-4 sm:mb-6">
                    <span className="flex size-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-primary sm:size-11">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <ArrowRight className="size-5 text-primary motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
                  </div>
                  <h3 className="font-barlow text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">{product.name}</h3>
                  <p className="mt-4 border-t border-white/10 pt-3 font-barlow text-sm leading-relaxed text-gray-300 sm:text-base">
                    {product.tagline}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
