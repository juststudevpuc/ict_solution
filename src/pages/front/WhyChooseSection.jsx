import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ShieldCheck, Rocket, Zap, Users, ArrowUpRight } from "lucide-react";

// Fine-tune all prism behavior from one place
const PRISM_CONFIG = {
    prismCount: 6,            // Number of rotating vertical panels per card
    waveDirection: "left",    // "left" | "right" | "center"
    stagger: 0.055,           // Delay (s) between each panel in the wave
    speed: 0.65,              // Rotation duration (s)
    bounce: 0.18,             // Spring bounce (0 = crisp, 0.35 = bouncy)
    hoverLift: -6,            // Hover lift in px (0 to disable)
    showNumbers: true,        // Toggle 01–04 index numbers
    autoplay: true,           // Cycles cards until visitor interacts
    autoplayInterval: 3200,   // Time (ms) per card during autoplay
};

const BENEFITS = [
    {
        icon: ShieldCheck,
        title: "100% Reliable",
        desc: "Your business needs software that just works. We build strong systems that won't crash or slow down.",
        image:
            "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80",
        actionLabel: "View Architecture",
        href: "#services",
    },
    {
        icon: Rocket,
        title: "Fast Deployment",
        desc: "Time is money. Our agile development process ensures your software gets to market faster.",
        image:
            "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80",
        actionLabel: "See Process",
        href: "#services",
    },
    {
        icon: Zap,
        title: "AI-Driven Innovation",
        desc: "We integrate practical AI automation to reduce manual labor and drastically scale your operations.",
        image:
            "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80",
        actionLabel: "Explore AI",
        href: "#services",
    },
    {
        icon: Users,
        title: "Customer Support",
        desc: "We don't just launch and leave. You get a dedicated technical team for ongoing maintenance.",
        image:
            "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80",
        actionLabel: "Talk to Us",
        href: "https://t.me/nhanhnhim",
        external: true,
    },
];

function getSliceDelay(index, total, direction, stagger) {
    if (direction === "right") return (total - 1 - index) * stagger;
    if (direction === "center") {
        return Math.abs(index - (total - 1) / 2) * stagger;
    }
    return index * stagger;
}

function PrismBillboardCard({
    benefit,
    index,
    isFlipped,
    onMouseEnter,
    onMouseLeave,
    onTapToggle,
    prefersReducedMotion,
}) {
    const Icon = benefit.icon;
    const slices = Array.from({ length: PRISM_CONFIG.prismCount });

    return (
        <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
                duration: 0.55,
                delay: index * 0.09,
                ease: [0.22, 1, 0.36, 1],
            }}
            animate={{
                y: !prefersReducedMotion && isFlipped ? PRISM_CONFIG.hoverLift : 0,
            }}
            onPointerEnter={(e) => {
                if (e.pointerType === "mouse") onMouseEnter();
            }}
            onPointerLeave={(e) => {
                if (e.pointerType === "mouse") onMouseLeave();
            }}
            onClick={onTapToggle}
            className={`relative h-[380px] sm:h-[400px] rounded-none border transition-colors duration-300 cursor-pointer select-none overflow-hidden ${isFlipped
                    ? "border-[#00FF9F]/60 shadow-[0_18px_40px_rgba(5,11,20,0.28)]"
                    : "border-slate-200 dark:border-slate-800 shadow-none"
                }`}
        >
            {/* 3D PRISM BILLBOARD BACKGROUND LAYER */}
            <div
                className="absolute inset-0 flex pointer-events-none"
                style={{ perspective: "1200px" }}
                aria-hidden="true"
            >
                {slices.map((_, sliceIndex) => {
                    const delay = getSliceDelay(
                        sliceIndex,
                        PRISM_CONFIG.prismCount,
                        PRISM_CONFIG.waveDirection,
                        PRISM_CONFIG.stagger
                    );

                    // Reduced-motion fallback: clean crossfade without 3D rotation
                    if (prefersReducedMotion) {
                        return (
                            <div
                                key={sliceIndex}
                                className="relative h-full flex-1 overflow-hidden bg-white dark:bg-[#08101E]"
                            >
                                <div
                                    className={`absolute inset-0 transition-opacity duration-300 ${isFlipped ? "opacity-100" : "opacity-0"
                                        }`}
                                >
                                    <img
                                        src={benefit.image}
                                        alt=""
                                        className="absolute top-0 h-full max-w-none object-cover"
                                        style={{
                                            width: `${PRISM_CONFIG.prismCount * 100}%`,
                                            left: `-${sliceIndex * 100}%`,
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#050B14]/95 via-[#0B1528]/75 to-blue-950/60" />
                                </div>
                            </div>
                        );
                    }

                    return (
                        <motion.div
                            key={sliceIndex}
                            animate={{ rotateY: isFlipped ? 180 : 0 }}
                            transition={{
                                type: "spring",
                                duration: PRISM_CONFIG.speed,
                                bounce: PRISM_CONFIG.bounce,
                                delay,
                            }}
                            style={{ transformStyle: "preserve-3d" }}
                            className="relative h-full flex-1"
                        >
                            {/* FRONT FACE (Resting Clean Surface) */}
                            <div
                                style={{ backfaceVisibility: "hidden" }}
                                className="absolute inset-0 bg-white dark:bg-[#08101E]  dark:border-slate-800/40 last:border-r-0"
                            />

                            {/* BACK FACE (Sliced Image + Navy/Blue Prism Shading) */}
                            <div
                                style={{
                                    backfaceVisibility: "hidden",
                                    transform: "rotateY(180deg)",
                                }}
                                className="absolute inset-0 overflow-hidden bg-[#050B14]"
                            >
                                <img
                                    src={benefit.image}
                                    alt=""
                                    className="absolute top-0 h-full max-w-none object-cover"
                                    style={{
                                        width: `${PRISM_CONFIG.prismCount * 100}%`,
                                        left: `-${sliceIndex * 100}%`,
                                    }}
                                />
                                {/* Dark Navy/Blue Readability Veil */}
                                <div className="absolute inset-0 bg-gradient-to-t from-[#050B14]/95 via-[#0B1528]/80 to-blue-950/55" />
                                {/* Subtle 3D Panel Edge Shading */}
                                <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-white/[0.06]" />
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* TOP ACCENT HAIRLINE */}
            <div
                className={`absolute top-0 inset-x-0 h-[2px] z-20 transition-all duration-300 ${isFlipped
                        ? "bg-gradient-to-r from-blue-500 to-[#00FF9F] opacity-100"
                        : "opacity-0"
                    }`}
            />

            {/* FOREGROUND CONTENT LAYER (Always Crisp & Accessible) */}
            <div className="relative z-10 h-full p-7 sm:p-8 flex flex-col justify-between">
                {/* Top Row: Icon + Number */}
                <div className="flex items-start justify-between">
                    <div
                        className={`w-12 h-12 rounded-none flex items-center justify-center border transition-colors duration-300 ${isFlipped
                                ? "bg-[#050B14]/85 border-[#00FF9F]/60 text-[#00FF9F] backdrop-blur-sm"
                                : "bg-blue-50 dark:bg-[#0B1528] border-blue-100 dark:border-slate-800 text-blue-600 dark:text-blue-400"
                            }`}
                    >
                        <Icon className="w-5 h-5" strokeWidth={2} />
                    </div>


                </div>

                {/* Bottom Copy + Action Link */}
                <div>
                    <h3
                        className={`text-xl font-semibold tracking-tight mb-3 transition-colors duration-300 ${isFlipped
                                ? "text-white"
                                : "text-slate-900 dark:text-white"
                            }`}
                    >
                        {benefit.title}
                    </h3>

                    <p
                        className={`text-sm sm:text-[15px] leading-relaxed font-normal mb-6 transition-colors duration-300 ${isFlipped
                                ? "text-slate-200/90"
                                : "text-slate-600 dark:text-slate-400"
                            }`}
                    >
                        {benefit.desc}
                    </p>

                    {/* Action Footer */}
                    <div
                        className={`pt-4 border-t flex items-center justify-between transition-colors duration-300 ${isFlipped
                                ? "border-white/15"
                                : "border-slate-100 dark:border-slate-800/80"
                            }`}
                    >
                        <a
                            href={benefit.href}
                            target={benefit.external ? "_blank" : undefined}
                            rel={benefit.external ? "noopener noreferrer" : undefined}
                            onClick={(e) => e.stopPropagation()}
                            className={`inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FF9F] ${isFlipped
                                    ? "text-[#00FF9F] hover:text-white"
                                    : "text-blue-600 dark:text-blue-400 hover:text-[#0B1528] dark:hover:text-[#00FF9F]"
                                }`}
                        >
                            <span>{benefit.actionLabel}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>

                        <span
                            className={`w-1.5 h-1.5 transition-colors duration-300 ${isFlipped
                                    ? "bg-[#00FF9F]"
                                    : "bg-slate-300 dark:bg-slate-700"
                                }`}
                        />
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

export default function WhyChooseSection() {
    const sectionRef = useRef(null);
    const isInView = useInView(sectionRef, { amount: 0.25 });
    const prefersReducedMotion = useReducedMotion();

    const [hoveredIndex, setHoveredIndex] = useState(null);
    const [tappedIndex, setTappedIndex] = useState(null);
    const [autoIndex, setAutoIndex] = useState(null);
    const [hasInteracted, setHasInteracted] = useState(false);

    // Autoplay waves through the grid while in view until visitor interacts
    useEffect(() => {
        if (
            !PRISM_CONFIG.autoplay ||
            hasInteracted ||
            prefersReducedMotion ||
            !isInView
        ) {
            return;
        }

        setAutoIndex(0);
        const timer = setInterval(() => {
            setAutoIndex((prev) =>
                prev === null ? 0 : (prev + 1) % BENEFITS.length
            );
        }, PRISM_CONFIG.autoplayInterval);

        return () => clearInterval(timer);
    }, [hasInteracted, prefersReducedMotion, isInView]);

    const stopAutoplay = () => {
        if (!hasInteracted) {
            setHasInteracted(true);
            setAutoIndex(null);
        }
    };

    return (
        <section
            ref={sectionRef}
            className="py-24 bg-slate-50 dark:bg-[#050B14]  transition-colors duration-300"
        >
            <div className="max-w-[1400px] mx-auto px-6">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col items-center text-center max-w-3xl mx-auto mb-16"
                >
                    <div className="inline-flex items-center gap-2 mb-4">
                        {/* <span className="w-2 h-2 bg-[#00FF9F]" /> */}
                        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-700 dark:text-slate-400">
                            Why Partner With Us
                        </span>
                    </div>

                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-slate-900 dark:text-white tracking-tight mb-5 leading-[1.15] text-balance">
                        Why businesses choose{" "}
                        <span className="text-blue-600 dark:text-[#00FF9F]">
                            ICT Solution
                        </span>{" "}
                        as their technology partner.
                    </h2>

                    <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-normal leading-relaxed text-balance">
                        We help startups, growing businesses, and enterprises build
                        reliable, scalable software solutions. By applying AI where it adds
                        real value, we improve efficiency, accuracy, and long-term system
                        performance.
                    </p>
                </motion.div>

                {/* 4-Column Prism Billboard Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {BENEFITS.map((benefit, index) => {
                        const isFlipped =
                            hoveredIndex === index ||
                            tappedIndex === index ||
                            (!hasInteracted && autoIndex === index);

                        return (
                            <PrismBillboardCard
                                key={benefit.code}
                                benefit={benefit}
                                index={index}
                                isFlipped={isFlipped}
                                prefersReducedMotion={prefersReducedMotion}
                                onMouseEnter={() => {
                                    stopAutoplay();
                                    setHoveredIndex(index);
                                }}
                                onMouseLeave={() => setHoveredIndex(null)}
                                onTapToggle={() => {
                                    stopAutoplay();
                                    setTappedIndex((prev) => (prev === index ? null : index));
                                }}
                            />
                        );
                    })}
                </div>
            </div>
        </section>
    );
}