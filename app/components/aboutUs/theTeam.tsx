import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { TeamPortrait } from "~/components/team/TeamPortrait";
import { profilePath } from "~/lib/team-attribution";
import type { PublicTeamMember } from "~/lib/types";

const control = "grid size-11 place-items-center rounded-full border border-white/20 hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-primary";

export default function TheTeam({ teamMembers }: { teamMembers: PublicTeamMember[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [reduced, setReduced] = useState(false);
  const count = teamMembers.length;
  const rotating = !paused && !hovering && !reduced && count > 1;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % count), 4500);
    return () => window.clearInterval(timer);
  }, [rotating, count]);

  if (!count) return null;
  const current = active % count;
  const member = teamMembers[current];
  const story = profilePath(member);
  function step(delta: number) {
    setPaused(true);
    setActive((i) => (i + delta + count) % count);
  }

  return (
    <section
      aria-label="Meet the team"
      aria-roledescription="carousel"
      className="overflow-hidden bg-black px-5 py-20 text-white"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={(event) => {
        if (!event.target.hasAttribute("data-rotation")) setPaused(true);
      }}
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
        <div className="min-w-0 space-y-6">
          <h2 className="font-barlow text-4xl font-bold tracking-tight lg:text-5xl">Meet the team</h2>
          <p className="max-w-lg font-barlow text-lg leading-relaxed text-gray-300">
            You work directly with the senior engineers building your project. Before we start, we agree who leads the work, when we’ll meet, and how we’ll share progress across time zones.
          </p>
          <Link to="/team" className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline">
            Meet the whole team <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
          <div aria-live={rotating ? "off" : "polite"} aria-atomic="true" className="min-h-32 border-t border-white/15 pt-6 [overflow-wrap:anywhere]">
            <h3 className="font-barlow text-3xl font-semibold">{member.name}</h3>
            <p className="mt-1 text-gray-300">{member.title}</p>
            {story && (
              <Link to={story} aria-label={`Read story, ${member.name}`} className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline">
                Read story <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            )}
          </div>
          {count > 1 && (
            <div
              className="flex items-center gap-3"
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                event.preventDefault();
                step(event.key === "ArrowLeft" ? -1 : 1);
              }}
            >
              <button type="button" className={control} aria-label="Previous team member" onClick={() => step(-1)}><ArrowLeft size={19} /></button>
              <button type="button" className={control} aria-label="Next team member" onClick={() => step(1)}><ArrowRight size={19} /></button>
              {!reduced && (
                <button type="button" data-rotation="" className={control} aria-label={paused ? "Resume rotation" : "Pause rotation"} onClick={() => setPaused(!paused)}>
                  {paused ? <Play size={16} /> : <Pause size={16} />}
                </button>
              )}
              <span className="ml-2 font-mono text-sm text-gray-400">{current + 1} / {count}</span>
            </div>
          )}
        </div>
        <div aria-hidden="true" className="relative mx-auto aspect-[4/5] w-[90%] max-w-sm">
          {teamMembers.map((person, i) => (
            <div
              key={person._id}
              className="absolute inset-0 overflow-hidden rounded-3xl bg-card-bg shadow-xl motion-safe:transition-[transform,opacity] motion-safe:duration-300"
              style={{
                transform: current === i ? "none" : `rotate(${i % 2 ? 7 : -6}deg) scale(0.96)`,
                zIndex: current === i ? count : i,
                opacity: current === i ? 1 : 0.55,
              }}
            >
              <TeamPortrait member={person} sizes="(min-width: 480px) 384px, 85vw" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
