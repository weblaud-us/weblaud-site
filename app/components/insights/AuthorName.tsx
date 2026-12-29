import { useState } from "react";
import { Link } from "react-router";

export function AuthorName({ author }: { author: { name: string; profilePath?: string } }) {
  if (!author.profilePath) return <>{author.name}</>;
  return (
    <Link
      to={author.profilePath}
      className="underline decoration-primary underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      {author.name}
    </Link>
  );
}

export function AuthorAvatar({ author, size = 44 }: {
  author: { name: string; avatarUrl?: string };
  size?: number;
}) {
  const [failed, setFailed] = useState<string>();
  const initials = author.name.split(/\s+/).slice(0, 3).map((part) => part[0]).join("");
  if (author.avatarUrl && author.avatarUrl !== failed) {
    return <img src={author.avatarUrl} width={size} height={size} alt="" loading="lazy"
      className="shrink-0 rounded-full border border-white/15 object-cover object-top"
      style={{ width: size, height: size }} onError={() => setFailed(author.avatarUrl)} />;
  }
  return (
    <span aria-hidden="true" style={{ width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/15 font-mono text-xs font-bold text-blue-300">
      {initials}
    </span>
  );
}
