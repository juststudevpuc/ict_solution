import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, PenTool, Rocket, Send } from "lucide-react";
import { Link } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
} from "framer-motion";

const SPECIALIZED_SERVICES = [
  {
    tag: "Infrastructure",
    title: "Software Deployment",
    description:
      "Seamless CI/CD pipelines and secure cloud-native application hosting.",
    icon: Rocket,
    link: "/category/softwarePage",
  },
  {
    tag: "Creative",
    title: "Video Editing & Design",
    description:
      "Professional motion graphics, branding, and high-end digital media.",
    icon: PenTool,
    link: "/category/softwarePage",
  },
];

const FEATURE_SECTIONS = [
  {
    id: "engineering",
    eyebrow: "Engineering",
    title: "Software Engineering.",
    description:
      "We build scalable, high-performance web applications and enterprise systems tailored to streamline your unique operational workflows.",
    image:
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Software Development",
    mediaPosition: "right",
    surfaceClass: "bg-white dark:bg-[#08101E]",
    items: [
      {
        name: "Point of Sale (POS) Systems",
        detail:
          "Fast checkout, real-time stock sync, and multi-branch sales reporting.",
      },
      {
        name: "Systems Development",
        detail:
          "Custom ERP, HR, and internal automation built around your workflows.",
      },
      {
        name: "E-Commerce Development",
        detail:
          "High-converting storefronts with inventory, order, and payment pipelines.",
      },
      {
        name: "Web Development",
        detail:
          "Responsive, SEO-ready web platforms engineered for speed and uptime.",
      },
      {
        name: "Mobile App Development",
        detail:
          "Native and cross-platform iOS and Android applications built to scale.",
      },
      {
        name: "API Development",
        detail:
          "Secure REST architectures connecting third-party tools and core databases.",
      },
    ],
  },
  {
    id: "digital-media",
    eyebrow: "Creative & Growth",
    title: "Digital Media & Marketing.",
    description:
      "We craft compelling visual narratives, intuitive user experiences, and data-driven campaigns to elevate your brand identity and engage your target audience.",
    image:
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Digital Media & Marketing",
    mediaPosition: "left",
    surfaceClass: "bg-slate-50 dark:bg-[#050B14]",
    items: [
      {
        name: "Professional Video Editing",
        detail:
          "High-retention commercials, product demos, and social motion graphics.",
      },
      {
        name: "Creative Graphic Design",
        detail:
          "Cohesive visual identities, brand guidelines, and print-ready campaigns.",
      },
      {
        name: "Intuitive UI/UX Design",
        detail:
          "Wireframes, interactive prototypes, and clean component systems.",
      },
      {
        name: "Performance Marketing Campaigns",
        detail:
          "Targeted paid media funnels tracked directly to measurable revenue.",
      },
    ],
  },
];

function FeatureShowcaseBand({ section }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [-24, 24]);

  const activeItem = section.items[activeIndex];
  const isMediaLeft = section.mediaPosition === "left";

  return (
    <section
      ref={sectionRef}
      className={`relative py-20 lg:py-28 border-b border-slate-200 dark:border-slate-800/80 transition-colors duration-300 ${section.surfaceClass}`}
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* TOP EDITORIAL MASTHEAD */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-10 mb-10 border-b border-slate-200 dark:border-slate-800">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="h-[2px] w-8 bg-gradient-to-r from-blue-600 to-[#00FF9F]" />
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-blue-600 dark:text-[#00FF9F]">
                {section.eyebrow}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-slate-900 dark:text-white tracking-tight leading-[1.08]">
              {section.title}
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.55,
              delay: 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:col-span-5 flex flex-col items-start gap-6"
          >
            <p className="text-base text-slate-600 dark:text-slate-400 font-normal leading-relaxed">
              {section.description}
            </p>

            <a
              href="https://t.me/nhanhnhim"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-3 p-1.5 pr-6 rounded-none bg-[#0B1528] hover:bg-blue-700 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-[#050B14] font-semibold text-sm transition-colors duration-200 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-[#00FF9F]"
            >
              <span className="w-9 h-9 rounded-none bg-blue-600 dark:bg-[#0B1528] flex items-center justify-center text-[#00FF9F]">
                <Send
                  size={15}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
                />
              </span>
              <span>Discuss your project</span>
            </a>
          </motion.div>
        </div>

        {/* ZERO-GAP ARCHITECTURAL SPLIT FRAME */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08101E] overflow-hidden">
          {/* INTERACTIVE DELIVERABLE RAIL */}
          <div
            className={`lg:col-span-5 flex flex-col divide-y divide-slate-200 dark:divide-slate-800 ${
              isMediaLeft
                ? "order-2 lg:order-2 lg:border-l border-slate-200 dark:border-slate-800"
                : "order-2 lg:order-1 lg:border-r border-slate-200 dark:border-slate-800"
            }`}
          >
            {section.items.map((item, idx) => {
              const isActive = idx === activeIndex;

              return (
                <button
                  key={item.name}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  className="relative text-left w-full px-6 py-5 sm:px-7 sm:py-6 rounded-none transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-[#00FF9F]"
                >
                  {isActive && (
                    <motion.div
                      layoutId={`active-rail-${section.id}`}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 34,
                      }}
                      className="absolute inset-0 bg-[#0B1528] dark:bg-[#0F1E3A] z-0"
                    >
                      <span className="absolute inset-y-0 left-0 w-[3px] bg-[#00FF9F]" />
                    </motion.div>
                  )}

                  <div className="relative z-10 flex items-center justify-between gap-4">
                    <span
                      className={`text-base sm:text-lg font-semibold tracking-tight transition-colors duration-200 ${
                        isActive
                          ? "text-white"
                          : "text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {item.name}
                    </span>

                    <ArrowUpRight
                      size={18}
                      className={`shrink-0 transition-all duration-200 ${
                        isActive
                          ? "text-[#00FF9F] translate-x-0.5 -translate-y-0.5"
                          : "text-slate-400 dark:text-slate-600"
                      }`}
                    />
                  </div>

                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.p
                        key="detail"
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        animate={{ opacity: 1, height: "auto", marginTop: 8 }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        transition={{
                          duration: 0.25,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="relative z-10 overflow-hidden text-sm text-slate-300 font-normal leading-relaxed pr-6"
                      >
                        {item.detail}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>

          {/* KINETIC PARALLAX IMAGE STAGE (No clipPath trap) */}
          <div
            className={`lg:col-span-7 relative min-h-[340px] sm:min-h-[420px] lg:min-h-[480px] overflow-hidden bg-[#050B14] border-b lg:border-b-0 border-slate-200 dark:border-slate-800 ${
              isMediaLeft ? "order-1 lg:order-1" : "order-1 lg:order-2"
            }`}
          >
            <motion.img
              src={section.image}
              alt={section.imageAlt}
              initial={{ scale: 1.08 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              style={{ y: imageY }}
              className="absolute inset-x-0 -top-[8%] w-full h-[116%] object-cover opacity-85 z-0"
            />

            {/* Deep Navy Atmospheric Scrim */}
            <div
              className="absolute inset-0 z-[1] bg-gradient-to-t from-[#050B14] via-[#050B14]/35 to-[#0B1528]/25 pointer-events-none"
              aria-hidden="true"
            />

            {/* Live Synced Capability Ticker Bar */}
            <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/15 bg-[#050B14]/85 backdrop-blur-md px-6 py-5 sm:px-8">
              <div className="h-[2px] w-12 bg-gradient-to-r from-blue-500 to-[#00FF9F] mb-3" />

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="font-mono text-xs uppercase tracking-widest text-[#00FF9F] mb-1">
                    {activeItem.name}
                  </p>
                  <p className="text-sm text-slate-200 font-normal leading-relaxed max-w-xl">
                    {activeItem.detail}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
export default function ServicePage() {
  return (
    <div className="bg-slate-50 dark:bg-[#050B14] min-h-screen font-sans selection:bg-[#00FF9F]/30 selection:text-slate-950 dark:selection:text-white transition-colors duration-300">
      {/* ======================================= */}
      {/* 1. HERO SECTION                         */}
      {/* ======================================= */}
      <section className="relative w-full h-[46vh] min-h-[400px] md:h-[54vh] flex flex-col justify-end pb-14 md:pb-16 overflow-hidden group bg-[#050B14] border-b border-white/10">
        <motion.img
          initial={{ scale: 1.06, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.7 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          src="/img/programming.jpg"
          alt="Our Services"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-[2500ms] ease-out"
        />

        {/* Deep Navy Atmospheric Overlay */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#050B14] via-[#050B14]/75 to-[#0B1528]/45 z-10"
          aria-hidden="true"
        />

        <div className="relative z-20 w-full max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-4 mb-5"
            >
              <div className="h-[2px] w-10 bg-gradient-to-r from-blue-500 to-[#00FF9F]" />
              <span className="font-mono text-[#00FF9F] font-semibold tracking-[0.2em] uppercase text-xs">
                What We Do
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="text-white font-semibold tracking-tight leading-[1.08] text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem]"
            >
              Our Services. <br />
              <span className="text-slate-300/75 font-light">
                Engineered for scale.
              </span>
            </motion.h1>
          </div>
        </div>
      </section>

      {/* ======================================= */}
      {/* 2. CATEGORIES GRID                      */}
      {/* ======================================= */}
      <section className="py-20 lg:py-28 bg-slate-50 dark:bg-[#050B14] border-b border-slate-200 dark:border-slate-800/80 transition-colors duration-300">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mb-12 pb-6 border-b border-slate-200 dark:border-slate-800 max-w-full flex flex-col md:flex-row md:items-end justify-between gap-4"
          >
            <div className="max-w-2xl">
              <span className="block font-mono text-xs font-semibold uppercase tracking-widest text-blue-600 dark:text-[#00FF9F] mb-2">
                Core Capabilities
              </span>
              <h2 className="text-3xl md:text-4xl font-semibold text-slate-900 dark:text-white tracking-tight">
                Categories
              </h2>
            </div>
            <p className="text-slate-600 dark:text-slate-400 font-normal text-base leading-relaxed max-w-md">
              Targeted expertise to solve your most complex technical challenges
              and elevate your digital presence.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            {SPECIALIZED_SERVICES.map((service, index) => {
              const Icon = service.icon;
              return (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Link
                    to={service.link}
                    className="relative group h-full flex flex-col rounded-none border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08101E] hover:border-blue-600/60 dark:hover:border-[#00FF9F]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-[#00FF9F] transition-colors duration-300 overflow-hidden"
                  >
                    {/* Top Hover Accent Hairline */}
                    <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-blue-600 to-[#00FF9F] scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-300" />

                    <div className="p-8 sm:p-10 flex flex-col flex-grow">
                      <div className="flex items-center justify-between mb-8">
                        <div className="w-12 h-12 rounded-none flex items-center justify-center bg-blue-50 dark:bg-[#0B1528] border border-blue-100 dark:border-slate-800 text-blue-600 dark:text-blue-400 group-hover:bg-[#0B1528] group-hover:border-[#00FF9F]/50 group-hover:text-[#00FF9F] transition-colors duration-300">
                          <Icon size={22} strokeWidth={1.8} />
                        </div>

                        <span className="font-mono text-[11px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-none border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 group-hover:border-blue-600/40 dark:group-hover:border-[#00FF9F]/40 group-hover:text-blue-700 dark:group-hover:text-[#00FF9F] transition-colors duration-300">
                          {service.tag}
                        </span>
                      </div>

                      <h3 className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight mb-3">
                        {service.title}
                      </h3>

                      <p className="text-slate-600 dark:text-slate-400 font-normal leading-relaxed text-base flex-grow">
                        {service.description}
                      </p>
                    </div>

                    {/* Flush Footer Action Bar */}
                    <div className="mt-auto px-8 sm:px-10 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1528]/60 flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-widest text-slate-900 dark:text-slate-100 group-hover:bg-[#0B1528] group-hover:text-white dark:group-hover:bg-[#0F1E3A] dark:group-hover:text-[#00FF9F] transition-colors duration-200">
                      <span>Explore category</span>
                      <ArrowRight
                        size={16}
                        className="text-blue-600 dark:text-blue-400 group-hover:text-[#00FF9F] group-hover:translate-x-1 transition-all duration-200"
                      />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ======================================= */}
      {/* 3 & 4. INTERACTIVE FEATURE BANDS        */}
      {/* ======================================= */}
      {FEATURE_SECTIONS.map((section) => (
        <FeatureShowcaseBand key={section.id} section={section} />
      ))}
    </div>
  );
}