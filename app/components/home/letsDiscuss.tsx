import { motion } from "framer-motion";
import { useState } from "react";
import { Button } from "../ui/button";
import GlassButton from "../ui/glass-button";
import { HiCalculator } from "react-icons/hi";
import { Rocket } from "lucide-react";
import { useBlurAnimation } from "~/hooks/useBlurAnimation";
import {
  getBlurAnimationClasses,
  getBlurAnimationDelay,
} from "~/lib/animations";
import { useLocation } from "react-router";
import { LazyBookingModal as BookingModal } from "../ui/lazy-booking-modal";
import SectionBadge from "~/components/ui/section-badge";
import { useSafeReducedMotion } from "./heroMotion";

const LetsDiscuss = () => {
  const location = useLocation();
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const reduce = useSafeReducedMotion();

  const [containerRef, isContainerVisible] = useBlurAnimation<HTMLDivElement>(
    0.3,
    false,
    location.pathname
  );
  const [titleRef, isTitleVisible] = useBlurAnimation<HTMLHeadingElement>(
    0.3,
    false,
    location.pathname
  );
  const [subtitleRef, isSubtitleVisible] =
    useBlurAnimation<HTMLParagraphElement>(0.3, false, location.pathname);
  const [buttonsRef, isButtonsVisible] = useBlurAnimation<HTMLDivElement>(
    0.3,
    false,
    location.pathname
  );
  const animate = isContainerVisible && !reduce;

  return (
    <section id="discuss" className="relative scroll-mt-24 py-20 px-4 sm:px-6 lg:px-8 bg-black overflow-hidden">
      <div className="relative max-w-7xl mx-auto">
        <div
          ref={containerRef}
          className={`relative bg-black border border-light-black rounded-3xl p-8 sm:p-12 md:p-16 lg:p-20 overflow-hidden backdrop-blur-xl ${getBlurAnimationClasses(
            isContainerVisible,
            { variant: "heavy" }
          )}`}
        >
          <div className="absolute inset-0 bg-grid-pattern grid-fade-mask opacity-40" />

          <motion.div className="absolute -top-10 -left-10 w-64 h-64 bg-primary/15 rounded-full blur-3xl" />
          <motion.div className="absolute -bottom-10 -right-10 w-72 h-72 bg-primary/15 rounded-full blur-3xl" />
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-primary/5 rounded-full blur-3xl"
            animate={animate ? {
              scale: [1, 1.4, 1],
              opacity: [0.2, 0.3, 0.2],
            } : { opacity: 0.25 }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2,
            }}
          />

          <div className="absolute top-0 left-0 w-32 h-32 border-t-2 border-l-2 border-primary/40 rounded-tl-3xl" />
          <div className="absolute bottom-0 right-0 w-32 h-32 border-b-2 border-r-2 border-primary/40 rounded-br-3xl" />

          <div className="relative z-10 text-center">
            <SectionBadge icon={<Rocket className="size-3.5" />} text="Project fit" color="#0a84ff" className="mb-6" />
            <h2
              ref={titleRef}
              className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-barlow mb-6 md:mb-8 ${getBlurAnimationClasses(
                isTitleVisible,
                { variant: "default" }
              )}`}
              style={getBlurAnimationDelay(200)}
            >
              <motion.span
                className="inline-block bg-linear-to-b from-white via-white/90 to-white/70 bg-clip-text text-transparent"
                animate={animate ? {
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                } : undefined}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{ backgroundSize: "200% 200%" }}
              >
                What’s one thing your team
              </motion.span>{" "}
              <br />
              <motion.span
                className="inline-block bg-linear-to-r from-primary via-primary/40 to-primary bg-clip-text text-transparent"
                animate={animate ? {
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                  backgroundSize: ["200% 200%", "250% 250%", "200% 200%"],
                } : undefined}
                transition={{
                  duration: 10,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{ backgroundSize: "200% 200%" }}
              >
                should spend less time on?
              </motion.span>
            </h2>

            <p
              ref={subtitleRef}
              className={`text-gray text-sm sm:text-md md:text-lg max-w-2xl mx-auto mb-10 md:mb-12 font-sans leading-relaxed ${getBlurAnimationClasses(
                isSubtitleVisible,
                { variant: "default" }
              )}`}
              style={getBlurAnimationDelay(400)}
            >
              Bring a workflow you want to fix or a product you need to launch. Talk it through with a senior engineer. We’ll discuss what a first release could cover and what we’d need to scope it.
            </p>

            <div
              ref={buttonsRef}
              className={`flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 ${getBlurAnimationClasses(
                isButtonsVisible,
                { variant: "scale" }
              )}`}
              style={getBlurAnimationDelay(600)}
            >
              <Button type="button" onClick={() => setIsBookingOpen(true)} className="min-h-11 bg-primary-solid px-9 font-barlow text-sm font-bold text-white shadow-[0_4px_20px_rgba(10,132,255,0.3)] hover:bg-primary-solid-hover">
                Discuss your project
              </Button>

              <GlassButton
                icon={HiCalculator}
                to="/calculator"
                className="min-h-11 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                Get a budget estimate
              </GlassButton>
            </div>
          </div>
        </div>
      </div>
      <BookingModal isOpen={isBookingOpen} onClose={() => setIsBookingOpen(false)} />
    </section>
  );
};

export default LetsDiscuss;
