import { useTeamImage } from "./useTeamImage";
import { teamPortraitUrl } from "~/lib/media";
import { initialsOf } from "~/lib/showcase";
import type { PublicTeamMember } from "~/lib/types";

type PortraitProps = {
  member: Pick<PublicTeamMember, "avatar" | "name">;
  sizes: string;
  eager?: boolean;
};

/** A name always appears beside the portrait, so both variants are decorative. */
export function TeamPortrait({ member: { avatar, name }, sizes, eager }: PortraitProps) {
  const { failed, imageProps } = useTeamImage(avatar);
  if (!avatar || failed) {
    return (
      <div aria-hidden="true" className="grid size-full place-items-center bg-secondary text-primary [container-type:inline-size]">
        <span className="font-barlow text-[32cqw] font-bold tracking-tight">{initialsOf(name)}</span>
      </div>
    );
  }
  const src = teamPortraitUrl(avatar, 720);
  return (
    <img
      alt=""
      src={src}
      width={720}
      height={900}
      sizes={sizes}
      srcSet={src === avatar ? undefined : [320, 480, 720, 960].map((width) =>
        `${teamPortraitUrl(avatar, width)} ${width}w`).join(", ")}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      {...imageProps}
      className="size-full object-cover object-top motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
    />
  );
}
