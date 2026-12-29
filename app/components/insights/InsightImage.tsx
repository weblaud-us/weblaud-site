import { optimizeMediaUrl } from "~/lib/media";
import type { InsightImage as ImageData } from "~/lib/types";

export function InsightImage({
  image,
  variant = "inline",
}: {
  image: ImageData;
  variant?: "inline" | "hero" | "card" | "featured";
}) {
  const card = variant === "card" || variant === "featured";
  const eager = variant === "hero" || variant === "featured";
  // Load bundled artwork from this deployment in previews as well as production.
  const src = image.url.replace(/^https:\/\/weblaud\.com(?=\/editorial\/\d{4}\/)/, "");
  const widths = card ? [360, 600, 900] : [480, 800, 1280];
  const sources = widths
    .filter((width) => width < image.width)
    .map((width) => [optimizeMediaUrl(src, width), width] as const)
    .filter(([url]) => url !== src);
  const sizes =
    variant === "card"
      ? "(min-width: 1024px) 360px, (min-width: 768px) 45vw, 90vw"
      : variant === "featured"
        ? "(min-width: 1024px) 400px, 90vw"
        : "(min-width: 900px) 830px, 94vw";

  return (
    <figure className={card ? "" : "space-y-2"}>
      <img
        src={optimizeMediaUrl(src, Math.min(image.width, card ? 900 : 1280))}
        srcSet={sources.length ? [...sources, [src, image.width]].map(([url, width]) => `${url} ${width}w`).join(", ") : undefined}
        sizes={sources.length ? sizes : undefined}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={variant === "hero" ? "high" : undefined}
        decoding="async"
        className={card ? "aspect-video w-full rounded-xl object-cover" : "h-auto w-full rounded-2xl"}
      />
      {!card && image.caption && (
        <figcaption className="text-sm leading-relaxed text-gray-400">{image.caption}</figcaption>
      )}
      {variant === "inline" && (
        <a href={src} className="block w-fit text-sm text-primary underline sm:hidden">
          View full-size image<span className="sr-only">: {image.alt}</span>
        </a>
      )}
    </figure>
  );
}
