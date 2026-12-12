import type { ReactNode } from "react";
import { cn } from "~/lib/utils";
import SectionBadge from "./section-badge";

type HeroAction = { text: string } & (
  | { href: string; onClick?: never }
  | { onClick: () => void; href?: never }
);

export interface HeroBannerProps {
  badge?: {
    text: string;
    showPulse?: boolean;
    badgeLabel?: string;
    icon?: ReactNode;
  };
  title: string | ReactNode;
  description: string | ReactNode;
  button?: HeroAction;
  secondaryButton?: HeroAction;
  image?: {
    src: string;
    alt: string;
    width: number;
    height: number;
    showOnMobile?: boolean;
  };
  className?: string;
  contentAlignment?: "left" | "center";
}

function HeroButton({ action, secondary = false }: { action: HeroAction; secondary?: boolean }) {
  const className = cn(
    "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[10px] px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary",
    secondary
      ? "border border-white/15 bg-white/[0.04] text-white hover:border-primary/40 hover:bg-white/[0.08]"
      : "bg-primary-solid text-white shadow-[0_2px_10px_rgba(10,132,255,0.35)] hover:bg-primary-solid-hover",
  );

  return action.href !== undefined ? (
    <a href={action.href} className={className}>{action.text}</a>
  ) : (
    <button type="button" onClick={action.onClick} className={className}>{action.text}</button>
  );
}

const HeroBanner = ({
  badge,
  title,
  description,
  button,
  secondaryButton,
  image,
  className,
  contentAlignment = "left",
}: HeroBannerProps) => {
  const centered = contentAlignment === "center";
  const justifyContent = centered ? "justify-center" : "justify-center lg:justify-start";

  return (
    <div className={cn("relative overflow-hidden bg-black px-4 pb-9 pt-28 text-white sm:px-6 sm:pb-12 sm:pt-32 lg:px-8 lg:pb-14 lg:pt-36 xl:px-12", className)}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/4 size-[500px] rounded-full bg-primary/10 blur-[140px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-10 size-[450px] rounded-full bg-blue-600/10 blur-[130px]" />

      <div className={cn("relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-8 lg:gap-12", image && "lg:flex-row")}>
        <div className={cn("w-full min-w-0 flex-1 text-center", !centered && "lg:text-left")}>
          {badge && (
            <div className={cn("mb-4 flex sm:mb-5", justifyContent)}>
              <SectionBadge
                icon={badge.icon}
                text={badge.text}
                badgeLabel={badge.badgeLabel}
                pulsingDot={badge.showPulse ?? false}
                color="#0a84ff"
              />
            </div>
          )}

          <h1 className="mb-4 font-barlow text-3xl font-bold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-5xl xl:text-6xl">
            {title}
          </h1>

          <div className={cn("mx-auto max-w-2xl font-barlow text-sm leading-relaxed text-gray-300 sm:text-base md:text-lg", !centered && "lg:mx-0")}>
            {typeof description === "string" ? <p>{description}</p> : description}
          </div>

          {(button || secondaryButton) && (
            <div className={cn("mt-6 flex flex-wrap items-center gap-3 sm:mt-7", justifyContent)}>
              {button && <HeroButton action={button} />}
              {secondaryButton && <HeroButton action={secondaryButton} secondary />}
            </div>
          )}
        </div>

        {image && (
          <div className={cn("relative w-auto shrink-0 justify-center lg:justify-end", image.showOnMobile ? "flex" : "hidden lg:flex")}>
            <img
              className="h-auto w-44 max-w-full sm:w-48 lg:w-56 xl:w-64"
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              decoding="async"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default HeroBanner;
