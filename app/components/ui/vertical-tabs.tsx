import { motion } from "framer-motion";
import { useId, useState } from "react";

export interface TabItem {
  id: number | string;
  title: string;
  [key: string]: any;
}

interface VerticalTabsProps {
  tabs: TabItem[];
  activeTab: number | string;
  onTabChange: (tabId: number | string) => void;
  className?: string;
  showTitleOnMobile?: boolean;
}

const VerticalTabs = ({
  tabs,
  activeTab,
  onTabChange,
  className = "",
  showTitleOnMobile = false,
}: VerticalTabsProps) => {
  const [hoveredTab, setHoveredTab] = useState<number | string | null>(null);
  const id = useId();

  return (
    <div
      className={`relative gap-2 lg:flex lg:flex-col lg:gap-3.5 ${showTitleOnMobile ? "grid grid-cols-2" : "flex"} ${className}`}
      onMouseLeave={() => setHoveredTab(null)}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const isHovered = hoveredTab === tab.id;

        return (
          <div
            key={tab.id}
            className="relative py-0.5 lg:py-1 cursor-pointer select-none"
            onMouseEnter={() => setHoveredTab(tab.id)}
          >
            {/* Active Tab Background Glow & Pill */}
            {isActive && (
              <motion.div
                layoutId={`${id}-active-tab`}
                className="absolute inset-0 rounded-2xl z-0 transform-gpu pointer-events-none"
                style={{
                  backgroundColor: tab.color ? `${tab.color}15` : "rgba(10, 132, 255, 0.15)",
                  borderColor: tab.color ? `${tab.color}45` : "rgba(10, 132, 255, 0.4)",
                  borderWidth: "1px",
                  borderStyle: "solid",
                  boxShadow: tab.color ? `0 0 25px ${tab.color}20` : "0 0 20px rgba(10,132,255,0.15)",
                  willChange: "transform",
                }}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 34,
                }}
              />
            )}

            <button
              type="button"
              aria-label={`Step ${tab.id}: ${tab.title}`}
              aria-pressed={isActive}
              onClick={() => onTabChange(tab.id)}
              className={`relative z-10 flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-2xl px-2 py-2 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:gap-3.5 lg:px-3.5 lg:py-2.5 ${
                isActive
                  ? "text-white"
                  : isHovered
                  ? "text-gray-200"
                  : "text-gray-400 hover:text-gray-300"
              }`}
            >
              <div
                className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors duration-300 lg:size-11 lg:text-base ${
                  isActive
                    ? "text-white ring-2 ring-white/30"
                    : "bg-black border border-white/15 text-gray-400 hover:border-white/30"
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: tab.color || "#0a84ff",
                        borderColor: tab.color || "#0a84ff",
                        boxShadow: tab.color
                          ? `0 4px 22px ${tab.color}60`
                          : "0 4px 20px rgba(10,132,255,0.5)",
                      }
                    : {}
                }
              >
                {tab.id}
              </div>

              <span
                className={`${
                  showTitleOnMobile ? "block" : "hidden lg:block"
                } font-barlow text-xs font-bold uppercase tracking-wide transition-colors duration-200 lg:whitespace-nowrap lg:text-base`}
              >
                {tab.title}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default VerticalTabs;
