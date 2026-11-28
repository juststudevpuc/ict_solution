import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  ExternalLink,
  Globe,
  Loader2,
  Maximize2,
  RefreshCw,
  Send,
  Smartphone,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { request } from "@/utils/request/request";

const ICON_MAP = {
  globe: Globe,
  cpu: Cpu,
  smartphone: Smartphone,
  code: Code2,
};

function getCircularOffset(index, activeIndex, total) {
  if (total <= 1) return 0;
  let offset = index - activeIndex;
  if (total >= 3) {
    const half = Math.floor(total / 2);
    if (offset > half) offset -= total;
    if (offset < -half) offset += total;
  }
  return offset;
}

export default function Portfolio() {
  const [projects, setProjects] = useState([]);
  const [apiCategories, setApiCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);

  const fetchPortfolios = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const res = await request("portfolios", "get");
      const list = Array.isArray(res?.data) ? res.data : [];
      const cats = Array.isArray(res?.categories) ? res.categories : [];

      setProjects(list);
      setApiCategories(cats);
    } catch (err) {
      setError(
        err?.message || "Unable to load portfolio projects right now."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPortfolios();
  }, [fetchPortfolios]);

  // Build dynamic filter tabs from API response (fallback to project list)
  const categories = useMemo(() => {
    const source =
      apiCategories.length > 0
        ? apiCategories
        : [...new Set(projects.map((p) => p.category).filter(Boolean))];
    return ["All", ...source];
  }, [apiCategories, projects]);

  const filteredProjects = useMemo(() => {
    return activeFilter === "All"
      ? projects
      : projects.filter((project) => project.category === activeFilter);
  }, [projects, activeFilter]);

  const safeActiveIndex =
    filteredProjects.length > 0 ? activeIndex % filteredProjects.length : 0;

  const handlePrev = useCallback(() => {
    if (filteredProjects.length <= 1) return;
    setActiveIndex(
      (prev) => (prev - 1 + filteredProjects.length) % filteredProjects.length
    );
  }, [filteredProjects.length]);

  const handleNext = useCallback(() => {
    if (filteredProjects.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % filteredProjects.length);
  }, [filteredProjects.length]);

  // Keyboard left/right arrow navigation when modal is closed
  useEffect(() => {
    if (selectedProject || filteredProjects.length <= 1) return;

    const onKeyDown = (e) => {
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject, filteredProjects.length, handlePrev, handleNext]);

  // Close case study inspector on Escape key & lock background scroll
  useEffect(() => {
    if (!selectedProject) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSelectedProject(null);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProject]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050B14] py-24 lg:py-28 transition-colors duration-300 selection:bg-[#00FF9F]/30">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* ======================================= */}
        {/* 1. EDITORIAL HEADER & FILTER RAIL       */}
        {/* ======================================= */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 mb-14 border-b border-slate-200 dark:border-slate-800">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="h-[2px] w-10 bg-gradient-to-r from-blue-600 to-[#00FF9F]" />
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-blue-600 dark:text-[#00FF9F]">
                Selected Work
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-slate-900 dark:text-white tracking-tight leading-[1.08] mb-4">
              Our Work.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 font-normal leading-relaxed">
              A selection of our most recent engineering, design, and hardware
              solutions.
            </p>
          </motion.div>

          {/* Sharp Segmented Filter Rail */}
          {!isLoading && !error && categories.length > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              role="tablist"
              aria-label="Filter projects by category"
              className="inline-flex flex-wrap border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08101E] divide-x divide-slate-200 dark:divide-slate-800 self-start lg:self-end"
            >
              {categories.map((cat) => {
                const isActive = activeFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveFilter(cat);
                      setActiveIndex(0);
                    }}
                    className={`relative px-5 py-3 rounded-none font-mono text-xs font-semibold uppercase tracking-widest transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-[#00FF9F] ${
                      isActive
                        ? "text-white dark:text-[#00FF9F]"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="portfolio-filter-plate"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-0 bg-[#0B1528] dark:bg-[#0F1E3A] z-0"
                      >
                        <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#00FF9F]" />
                      </motion.div>
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </div>

        {/* ======================================= */}
        {/* 2. 3D COVERFLOW SHOWCASE DECK           */}
        {/* ======================================= */}
        <div className="mb-24">
          {isLoading ? (
            /* Loading Skeleton (Matches Coverflow Stage Height) */
            <div className="w-full h-[500px] sm:h-[530px] flex items-center justify-center border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-[#08101E]/60">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-7 h-7 animate-spin text-blue-600 dark:text-[#00FF9F]" />
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                  Loading Portfolio Showcase
                </span>
              </div>
            </div>
          ) : error ? (
            /* Error State with Retry */
            <div className="w-full py-24 px-6 text-center border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08101E]">
              <p className="font-mono text-xs uppercase tracking-widest text-red-500 mb-2">
                Connection Error
              </p>
              <p className="text-base text-slate-600 dark:text-slate-300 max-w-md mx-auto mb-6">
                {error}
              </p>
              <button
                type="button"
                onClick={fetchPortfolios}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-none bg-[#0B1528] hover:bg-blue-700 text-white font-mono text-xs uppercase tracking-widest transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#00FF9F]" />
                <span>Retry</span>
              </button>
            </div>
          ) : filteredProjects.length === 0 ? (
            /* Empty State */
            <div className="w-full py-24 px-6 text-center border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08101E]">
              <p className="font-mono text-xs uppercase tracking-widest text-blue-600 dark:text-[#00FF9F] mb-2">
                No Published Projects
              </p>
              <p className="text-base text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                {activeFilter === "All"
                  ? "New case studies are being prepared and will appear here soon."
                  : `No published projects found under "${activeFilter}".`}
              </p>
            </div>
          ) : (
            <>
              <div
                className="relative w-full h-[500px] sm:h-[530px] flex items-center justify-center overflow-hidden select-none"
                style={{ perspective: "1400px" }}
                onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
                onTouchEnd={(e) => {
                  if (touchStartX === null) return;
                  const delta = e.changedTouches[0].clientX - touchStartX;
                  if (delta > 50) handlePrev();
                  if (delta < -50) handleNext();
                  setTouchStartX(null);
                }}
              >
                {/* Subtle Ambient Center Spotlight Behind Active Card */}
                <div
                  className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] sm:w-[520px] h-[280px] bg-blue-600/15 dark:bg-[#00FF9F]/[0.08] blur-[90px]"
                  aria-hidden="true"
                />

                {filteredProjects.map((project, idx) => {
                  const CategoryIcon = ICON_MAP[project.icon] || Globe;
                  const techStack = Array.isArray(project.tech_stack)
                    ? project.tech_stack
                    : [];

                  const offset = getCircularOffset(
                    idx,
                    safeActiveIndex,
                    filteredProjects.length
                  );
                  const abs = Math.abs(offset);
                  const isCenter = offset === 0;
                  const isVisible = abs <= 3;

                  const xShift =
                    abs === 0
                      ? "0%"
                      : abs === 1
                      ? `${offset * 58}%`
                      : abs === 2
                      ? `${offset * 50}%`
                      : abs === 3
                      ? `${offset * 44}%`
                      : `${Math.sign(offset) * 150}%`;

                  const scale =
                    abs === 0
                      ? 1
                      : abs === 1
                      ? 0.86
                      : abs === 2
                      ? 0.74
                      : abs === 3
                      ? 0.62
                      : 0.5;

                  const rotateY =
                    abs === 0
                      ? 0
                      : abs === 1
                      ? offset * -22
                      : abs === 2
                      ? offset * -32
                      : Math.sign(offset) * -38;

                  const opacity =
                    abs === 0
                      ? 1
                      : abs === 1
                      ? 0.78
                      : abs === 2
                      ? 0.48
                      : abs === 3
                      ? 0.22
                      : 0;

                  const zIndex = isCenter ? 30 : Math.max(0, 25 - abs * 6);

                  return (
                    <motion.article
                      key={project.id}
                      initial={false}
                      animate={{
                        x: xShift,
                        scale,
                        rotateY,
                        opacity,
                        zIndex,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 28,
                        mass: 0.9,
                      }}
                      onClick={() => {
                        if (!isCenter) setActiveIndex(idx);
                      }}
                      style={{
                        transformStyle: "preserve-3d",
                        pointerEvents: isVisible ? "auto" : "none",
                      }}
                      className={`absolute w-[84vw] max-w-[430px] flex flex-col rounded-none border overflow-hidden transition-colors duration-300 ${
                        isCenter
                          ? "bg-white dark:bg-[#08101E] border-blue-600 dark:border-[#00FF9F]/70 shadow-[0_24px_60px_rgba(5,11,20,0.28)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
                          : "bg-white/95 dark:bg-[#08101E] border-slate-300 dark:border-slate-800 cursor-pointer hover:border-blue-500/60 dark:hover:border-[#00FF9F]/40"
                      }`}
                    >
                      {/* Active Top Accent Hairline */}
                      <div
                        className={`absolute top-0 inset-x-0 h-[2px] z-30 bg-gradient-to-r from-blue-600 to-[#00FF9F] transition-opacity duration-300 ${
                          isCenter ? "opacity-100" : "opacity-0"
                        }`}
                      />

                      {/* Dimming Veil Over Inactive Side Cards */}
                      {!isCenter && (
                        <div
                          className="absolute inset-0 z-20 bg-[#050B14]/25 dark:bg-[#050B14]/45 hover:bg-[#050B14]/15 transition-colors duration-300"
                          aria-hidden="true"
                        />
                      )}

                      {/* Top Bar */}
                      <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B1528]">
                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                          <CategoryIcon className="w-3.5 h-3.5 text-blue-600 dark:text-[#00FF9F]" />
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-widest">
                            {project.category}
                          </span>
                        </div>

                        {isCenter && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProject(project);
                            }}
                            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-[#00FF9F] transition-colors"
                          >
                            <span>Inspect</span>
                            <Maximize2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Screenshot Viewport */}
                      <div
                        onClick={() => {
                          if (isCenter) setSelectedProject(project);
                        }}
                        className={`relative w-full aspect-[16/10] overflow-hidden bg-[#050B14] border-b border-slate-200 dark:border-slate-800 ${
                          isCenter ? "cursor-pointer group/img" : ""
                        }`}
                      >
                        <img
                          src={project.image_url}
                          alt={project.title}
                          draggable={false}
                          className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover/img:scale-[1.03]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#050B14]/50 via-transparent to-transparent pointer-events-none" />
                      </div>

                      {/* Card Content */}
                      <div className="p-6 flex flex-col flex-grow">
                        <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white tracking-tight mb-2">
                          {project.title}
                        </h2>

                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 mb-5">
                          {project.description ||
                            "Production-ready architecture engineered for speed, reliability, and scale."}
                        </p>

                        {/* Tech Stack Tags */}
                        <div className="mt-auto flex flex-wrap gap-1.5">
                          {techStack.map((tech) => (
                            <span
                              key={tech}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1528] font-mono text-[11px] font-medium text-slate-700 dark:text-slate-200"
                            >
                              <Code2 className="w-3 h-3 text-blue-600 dark:text-[#00FF9F]" />
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Flush Footer Action Bar */}
                      <button
                        type="button"
                        disabled={!isCenter}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isCenter) setSelectedProject(project);
                        }}
                        className="w-full px-6 py-3.5 rounded-none border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1528]/80 flex items-center justify-between font-mono text-xs font-semibold uppercase tracking-widest text-slate-900 dark:text-slate-100 hover:bg-[#0B1528] hover:text-white dark:hover:bg-[#0F1E3A] dark:hover:text-[#00FF9F] disabled:opacity-60 transition-colors duration-200 group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-[#00FF9F]"
                      >
                        <span>View Case Study</span>
                        <ArrowUpRight className="w-4 h-4 text-blue-600 dark:text-blue-400 group-hover/btn:text-[#00FF9F] group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-all duration-200" />
                      </button>
                    </motion.article>
                  );
                })}
              </div>

              {/* Sharp Deck Controls (No Dots, No Index Numbers) */}
              {filteredProjects.length > 1 && (
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-6">
                  {/* Horizontal Progress Bars */}
                  <div
                    className="flex items-center gap-2"
                    role="tablist"
                    aria-label="Select project slide"
                  >
                    {filteredProjects.map((project, idx) => {
                      const isCurrent = idx === safeActiveIndex;
                      return (
                        <button
                          key={project.id}
                          type="button"
                          role="tab"
                          aria-selected={isCurrent}
                          aria-label={`Show ${project.title}`}
                          onClick={() => setActiveIndex(idx)}
                          className="py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-[#00FF9F]"
                        >
                          <span
                            className={`block h-[2px] transition-all duration-300 ${
                              isCurrent
                                ? "w-12 bg-gradient-to-r from-blue-600 to-[#00FF9F]"
                                : "w-6 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-500"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Joined Prev / Next Controls */}
                  <div className="inline-flex border border-slate-200 dark:border-slate-800 divide-x divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#08101E]">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous project"
                      className="px-4 py-2.5 rounded-none text-slate-600 dark:text-slate-300 hover:bg-[#0B1528] hover:text-[#00FF9F] dark:hover:bg-[#0F1E3A] dark:hover:text-[#00FF9F] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-[#00FF9F]"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next project"
                      className="px-4 py-2.5 rounded-none text-slate-600 dark:text-slate-300 hover:bg-[#0B1528] hover:text-[#00FF9F] dark:hover:bg-[#0F1E3A] dark:hover:text-[#00FF9F] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-[#00FF9F]"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* ======================================= */}
        {/* 3. ARCHITECTURAL CTA BANNER             */}
        {/* ======================================= */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-none border border-slate-200 dark:border-slate-800 bg-[#050B14] p-8 sm:p-12 lg:p-16"
        >
          {/* Subtle Architectural Grid Background */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:48px_48px]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-blue-600 via-blue-400 to-[#00FF9F]"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <span className="block font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#00FF9F] mb-3">
                Start Building
              </span>
              <h2 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight mb-3">
                Have a project in mind?
              </h2>
              <p className="text-slate-300 text-base sm:text-lg font-normal leading-relaxed">
                Whether it is a full-stack web application or a custom hardware
                integration, our team is ready to build it.
              </p>
            </div>

            <div className="shrink-0">
              <a
                href="https://t.me/nhanhnhim"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-3 p-1.5 pr-6 rounded-none bg-white hover:bg-slate-100 text-[#050B14] font-semibold text-sm transition-colors duration-200 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FF9F]"
              >
                <span className="w-10 h-10 rounded-none bg-[#0B1528] flex items-center justify-center text-[#00FF9F]">
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
                </span>
                <span>Start a Conversation</span>
              </a>
            </div>
          </div>
        </motion.section>
      </div>

      {/* ======================================= */}
      {/* 4. CASE STUDY PREVIEW MODAL             */}
      {/* ======================================= */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B14]/85 backdrop-blur-sm p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-none border border-slate-700 bg-[#08101E] text-white overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#050B14]">
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-widest text-[#00FF9F]">
                    {selectedProject.category}
                  </span>
                  <h3
                    id="project-modal-title"
                    className="text-lg sm:text-xl font-semibold text-white tracking-tight"
                  >
                    {selectedProject.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close preview"
                  className="p-2.5 rounded-none border border-slate-800 text-slate-400 hover:border-[#00FF9F]/50 hover:text-[#00FF9F] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Preview Body */}
              <div className="overflow-y-auto">
                <div className="w-full bg-[#050B14] border-b border-slate-800">
                  <img
                    src={selectedProject.image_url}
                    alt={selectedProject.title}
                    className="w-full max-h-[55vh] object-contain mx-auto"
                  />
                </div>

                <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                  <div className="space-y-4 max-w-xl">
                    {selectedProject.description && (
                      <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                        {selectedProject.description}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {(selectedProject.tech_stack || []).map((tech) => (
                        <span
                          key={tech}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-none border border-slate-800 bg-[#0B1528] font-mono text-xs text-slate-200"
                        >
                          <Code2 className="w-3.5 h-3.5 text-[#00FF9F]" />
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {selectedProject.live_url && (
                      <a
                        href={selectedProject.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-none border border-slate-700 hover:border-[#00FF9F] text-slate-200 hover:text-[#00FF9F] font-mono text-xs font-semibold uppercase tracking-wider transition-colors"
                      >
                        <span>Visit Live Site</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    <a
                      href="https://t.me/nhanhnhim"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-3 p-1.5 pr-5 rounded-none bg-white hover:bg-slate-100 text-[#050B14] font-semibold text-xs uppercase tracking-wider transition-colors"
                    >
                      <span className="w-8 h-8 rounded-none bg-[#0B1528] flex items-center justify-center text-[#00FF9F]">
                        <Send className="w-3.5 h-3.5" />
                      </span>
                      <span>Request Similar Build</span>
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}