import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import {
  Code,
  Smartphone,
  Calculator,
  ShoppingCart,
  Wrench,
  Settings,
  ArrowRight,
  Palette,
  Film,
  Megaphone,
  Package,
  Cpu,
  Shield,
  Network,
  Cloud,
  Headphones,
  BarChart,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const SERVICES = [
  {
    id: "engineering",
    shortLabel: "Build",
    title: "Software Engineering",
    image:
      "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Engineering",
    ctaLabel: "Explore Services",
    ctaTo: "/category/softwarePage",
    items: [
      { icon: Code, text: "Web Development" },
      { icon: Smartphone, text: "Mobile App Development" },
      { icon: Calculator, text: "POS Systems" },
      { icon: ShoppingCart, text: "E-Commerce Platforms" },
      { icon: Wrench, text: "Maintenance & Support" },
      { icon: Settings, text: "QA & Testing" },
    ],
  },
  {
    id: "creative",
    shortLabel: "Creative",
    title: "Digital Media & Design",
    image:
      "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Creative",
    ctaLabel: "View Portfolio",
    items: [
      { icon: Palette, text: "Graphic Design" },
      { icon: Film, text: "Video Editing" },
      { icon: Megaphone, text: "Digital Marketing" },
    ],
  },
  
];

export default function ServicesSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeService = SERVICES[activeIndex];

  const handleStep = (direction) => {
    setActiveIndex((prev) =>
      direction === "prev"
        ? (prev - 1 + SERVICES.length) % SERVICES.length
        : (prev + 1) % SERVICES.length
    );
  };

  const totalCount = activeService.groups
    ? activeService.groups.reduce((sum, g) => sum + g.items.length, 0)
    : activeService.items.length;

  return (
    <section className="py-20 bg-slate-50 dark:bg-[#050B14] transition-colors duration-300">
      <div className="max-w-[1400px] mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-2 h-2 bg-[#00FF9F]" />
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-700 dark:text-slate-400">
                Service Directory
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight mb-2">
              Solutions made easy.
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              We assist clients of all sizes in seamlessly adapting to and
              implementing digital technologies.
            </p>
          </div>

          {/* Stepper Controls */}
          <div className="flex items-center gap-4 self-start md:self-end shrink-0">
            <div className="inline-flex border border-slate-200 dark:border-slate-800 divide-x divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#08101E]">
              <button
                type="button"
                onClick={() => handleStep("prev")}
                className="p-3 rounded-none text-slate-600 dark:text-slate-300 hover:bg-[#0B1528] hover:text-[#00FF9F] dark:hover:bg-[#0F1E3A] dark:hover:text-[#00FF9F] active:bg-[#050B14] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-[#00FF9F]"
                aria-label="Previous service"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => handleStep("next")}
                className="p-3 rounded-none text-slate-600 dark:text-slate-300 hover:bg-[#0B1528] hover:text-[#00FF9F] dark:hover:bg-[#0F1E3A] dark:hover:text-[#00FF9F] active:bg-[#050B14] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-[#00FF9F]"
                aria-label="Next service"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>

        {/* Unified Architectural Frame (Master-Detail Split) */}
        <Card className="grid grid-cols-1 lg:grid-cols-12 gap-0 p-0 rounded-none border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08101E] shadow-none overflow-hidden">
          {/* LEFT: Pillar Index Selector */}
          <div
            role="tablist"
            aria-label="Service categories"
            className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#060C18]"
          >
            {SERVICES.map((service, index) => {
              const isActive = index === activeIndex;
              const count = service.groups
                ? service.groups.reduce((sum, g) => sum + g.items.length, 0)
                : service.items.length;

              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`panel-${service.id}`}
                  onClick={() => setActiveIndex(index)}
                  className={`relative text-left p-5 lg:px-7 lg:py-7 rounded-none border-b border-r lg:border-r-0 border-slate-200 dark:border-slate-800 last:border-b-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-[#00FF9F] ${isActive
                      ? "bg-[#0B1528] text-white dark:bg-[#0F1E3A]"
                      : "bg-transparent text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-[#0B1528]/70"
                    }`}
                >
                  {/* Sharp Active Accent Bar */}
                  <span
                    className={`absolute top-0 left-0 right-0 h-[3px] lg:right-auto lg:bottom-0 lg:h-auto lg:w-[3px] transition-colors duration-200 ${isActive ? "bg-[#00FF9F]" : "bg-transparent"
                      }`}
                  />

                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`font-mono text-xs font-semibold tracking-widest ${isActive
                          ? "text-[#00FF9F]"
                          : "text-blue-600 dark:text-blue-400"
                        }`}
                    >
                      {service.shortLabel.toUpperCase()}
                    </span>

                    {service.badge && (
                      <span
                        className={`hidden sm:inline-block font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 border ${isActive
                            ? "border-[#00FF9F]/40 text-[#00FF9F] bg-[#050B14]/60"
                            : "border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400"
                          }`}
                      >
                        {service.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`text-base lg:text-lg font-bold tracking-tight ${isActive
                          ? "text-white"
                          : "text-slate-900 dark:text-slate-100"
                        }`}
                    >
                      {service.title}
                    </span>

                    <ArrowRight
                      className={`hidden lg:block w-4 h-4 shrink-0 transition-transform duration-200 ${isActive
                          ? "text-[#00FF9F] translate-x-0.5"
                          : "text-slate-400 dark:text-slate-600"
                        }`}
                    />
                  </div>

                  <span
                    className={`mt-1.5 block font-mono text-[11px] ${isActive
                        ? "text-slate-400"
                        : "text-slate-500 dark:text-slate-500"
                      }`}
                  >
                    {String(count).padStart(2, "0")} capabilities
                  </span>
                </button>
              );
            })}
          </div>

          {/* RIGHT: Active Pillar Stage */}
          <div
            id={`panel-${activeService.id}`}
            role="tabpanel"
            className="lg:col-span-8 flex flex-col bg-white dark:bg-[#08101E]"
          >
            {/* Full-Bleed Visual Header */}
            <div className="relative h-56 sm:h-64 lg:h-72 w-full overflow-hidden bg-[#050B14] border-b border-slate-200 dark:border-slate-800">
              <img
                key={activeService.image}
                src={activeService.image}
                alt={activeService.imageAlt}
                className="w-full h-full object-cover opacity-85 transition-opacity duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050B14]/90 via-[#050B14]/35 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="font-mono text-xs font-semibold tracking-widest text-[#00FF9F]">
                      {activeService.shortLabel.toUpperCase()}
                    </span>
                    {activeService.badge && (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#050B14]/90 border border-[#00FF9F]/40 text-white font-mono text-[10px] uppercase tracking-widest">
                        <span className="w-1.5 h-1.5 bg-[#00FF9F]" />
                        {activeService.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {activeService.title}
                  </h3>
                </div>
              </div>
            </div>

            {/* Capabilities Matrix */}
            <div className="p-6 sm:p-8 flex-grow">
              {activeService.groups ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {activeService.groups.map((group) => (
                    <div key={group.heading}>
                      <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
                        <span
                          className={`w-1.5 h-1.5 ${group.accent ? "bg-[#00FF9F]" : "bg-blue-600"
                            }`}
                        />
                        <h4 className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-900 dark:text-slate-200">
                          {group.heading}
                        </h4>
                      </div>

                      <ul className="space-y-2.5">
                        {group.items.map((item, i) => (
                          <li
                            key={i}
                            className="flex items-center gap-3.5 p-3 border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1528]/50 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-blue-600/50 dark:hover:border-[#00FF9F]/40 hover:bg-white dark:hover:bg-[#0F1E3A] transition-colors duration-150 group/item cursor-default"
                          >
                            <item.icon
                              className={`w-4 h-4 shrink-0 transition-colors duration-150 ${group.accent
                                  ? "text-blue-700 dark:text-[#00FF9F]"
                                  : "text-blue-600 dark:text-blue-400 group-hover/item:text-[#0B1528] dark:group-hover/item:text-[#00FF9F]"
                                }`}
                            />
                            <span>{item.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between pb-3 mb-5 border-b border-slate-200 dark:border-slate-800">
                    <span className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      Included Capabilities
                    </span>
                    <span className="font-mono text-xs text-blue-600 dark:text-blue-400">
                      {String(totalCount).padStart(2, "0")} Items
                    </span>
                  </div>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeService.items.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-3.5 p-3.5 border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1528]/50 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-blue-600/50 dark:hover:border-[#00FF9F]/40 hover:bg-white dark:hover:bg-[#0F1E3A] transition-colors duration-150 group/item cursor-default"
                      >
                        <item.icon className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400 group-hover/item:text-[#0B1528] dark:group-hover/item:text-[#00FF9F] transition-colors duration-150" />
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Flush Footer Action Bar */}
            <div className="mt-auto px-6 sm:px-8 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#060C18] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                {activeService.title} — {totalCount} Core Solutions
              </span>

              {activeService.ctaTo ? (
                <Link
                  to={activeService.ctaTo}
                  className="inline-flex items-center justify-center gap-3 px-6 py-3 rounded-none bg-[#0B1528] hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-[#0F1E3A] text-white dark:hover:text-[#00FF9F] border border-transparent dark:hover:border-[#00FF9F]/60 text-xs font-semibold uppercase tracking-widest transition-colors duration-200 group/btn active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-[#00FF9F]"
                >
                  <span>{activeService.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 text-[#00FF9F] group-hover/btn:translate-x-1 transition-transform duration-200" />
                </Link>
              ) : activeService.ctaLabel ? (
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-3 px-6 py-3 rounded-none bg-[#0B1528] hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-[#0F1E3A] text-white dark:hover:text-[#00FF9F] border border-transparent dark:hover:border-[#00FF9F]/60 text-xs font-semibold uppercase tracking-widest transition-colors duration-200 group/btn active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-[#00FF9F]"
                >
                  <span>{activeService.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 text-[#00FF9F] group-hover/btn:translate-x-1 transition-transform duration-200" />
                </button>
              ) : (
                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-blue-700 dark:text-[#00FF9F]">
                  <span className="w-1.5 h-1.5 bg-[#00FF9F]" />
                  Enterprise Architecture
                </span>
              )}
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}