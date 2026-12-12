import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight, Layers } from "lucide-react";
import { FiCheck } from "react-icons/fi";

export interface ServiceCardProps {
  title: string;
  description: string;
  features?: string[];
  image?: string;
  icon?: ReactNode;
  detail?: string;
  links?: { label: string; to: string }[];
  className?: string;
  style?: React.CSSProperties;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  title,
  description,
  features = [],
  image,
  icon = <Layers className="size-10" />,
  detail,
  links = [],
  className = "",
  style,
}) => {
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(
    null
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos(null);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group relative rounded-3xl p-px ease-out h-full ${className}`}
      style={{
        ...style,
        background: mousePos
          ? `radial-gradient(250px circle at ${mousePos.x}% ${mousePos.y}%, rgba(10, 132, 255, 0.9), rgba(44, 43, 43, 1) 100%)`
          : "linear-gradient(135deg, rgba(44, 43, 43, 1) 0%, rgba(20, 20, 20, 1) 100%)",
      }}
    >
      <div className="relative bg-linear-to-br bg-card-bg rounded-3xl p-6 sm:p-8 overflow-hidden h-full backdrop-blur-sm">
        <div className="absolute inset-0 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-700">
          <div className="absolute inset-0 bg-grid-pattern"></div>
        </div>

        <div className="absolute -top-24 -right-24 w-56 h-56 bg-card-bg rounded-full blur-3xl group-hover:bg-blue-500/20 group-hover:scale-125 transition-all duration-700"></div>
        <div className="absolute -bottom-24 -left-24 w-56 h-56 bg-card-bg rounded-full blur-3xl group-hover:bg-primary/20 group-hover:scale-125 transition-all duration-700"></div>

        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000">
          <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1500"></div>
        </div>

        <div className="relative z-10 flex flex-col h-full">
          <div className="mb-6 flex justify-center">
            <div className="relative w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center">
              <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700"></div>
              {image ? (
                <img
                  src={image}
                  alt=""
                  width={160}
                  height={160}
                  loading="lazy"
                  className="relative z-10 w-full h-full object-contain motion-safe:group-hover:scale-110 motion-safe:group-hover:rotate-3 motion-safe:transition-transform duration-700 drop-shadow-2xl"
                />
              ) : (
                <div aria-hidden="true" className="relative grid size-24 place-items-center rounded-3xl border border-primary/30 bg-linear-to-br from-primary/20 via-primary/10 to-white/[0.04] text-primary shadow-[0_0_40px_rgba(10,132,255,0.16)] sm:size-28">
                  {icon}
                </div>
              )}
            </div>
          </div>

          <h3 className="text-white font-barlow font-bold text-xl sm:text-2xl mb-3 text-center">
            {title}
          </h3>

          <p className="text-white/70 group-hover:text-white/90 font-barlow text-sm sm:text-base text-center leading-relaxed transition-colors duration-500">
            {description}
          </p>

          {detail && (
            <p className="mt-4 text-center font-barlow text-sm leading-relaxed text-gray-400">
              {detail}
            </p>
          )}

          {features.length > 0 && (
            <ul className="mt-6 space-y-3">
              {features.map((feature, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 font-barlow text-sm text-white/80 transition-colors duration-500 group-hover:text-white/95 motion-safe:transition motion-safe:group-hover:translate-x-1"
                  style={{ transitionDelay: `${index * 50}ms` }}
                >
                  <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-500/10 transition-colors duration-500 group-hover:bg-blue-500/20">
                    <FiCheck className="size-3 text-blue-500 transition-colors duration-500 group-hover:text-blue-400" />
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          )}

          {links.length > 0 && (
            <div className="mt-auto pt-5">
              <div className="flex flex-col items-center gap-1 border-t border-white/10 pt-3">
                {links.map(({ label, to }) => (
                  <Link key={to} to={to} className="inline-flex min-h-11 items-center gap-2 rounded-md text-center font-barlow text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                    {label}
                    <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
