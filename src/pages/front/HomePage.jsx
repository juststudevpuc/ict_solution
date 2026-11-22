import Slider from "@/components/cards/slider";
import { Card } from "@/components/ui/card";
import {
  ArrowRight,
  Calculator,
  Code,
  Cpu,
  Film,
  Megaphone,
  Package,
  Palette,
  Settings,
  ShoppingCart,
  Smartphone,
  Wrench,
  Quote,
  Users,
  Zap,
  Rocket,
  ShieldCheck,
  Github,
  Database,
  Layout,
  Cloud,
  BrainCircuit,
  BarChart,
  Headphones,
  Network,
  Shield,
} from "lucide-react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import ServicesSection from "@/components/cards/ServicesSection";
import { useEffect } from "react";
import WhyChooseSection from "./WhyChooseSection";


export default function HomePage() {
  const navigate = useNavigate();

  const navClick = () => {
    navigate("service");
  };
  const count = useMotionValue(0);
  const formattedCount = useTransform(count, (latest) =>
    String(Math.round(latest)).padStart(2, "0")
  );

  useEffect(() => {
    const controls = animate(count, 100, {
      duration: 2.5,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [count]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050B14] text-slate-900 dark:text-slate-50 font-sans antialiased selection:bg-blue-200 selection:text-blue-900 dark:selection:bg-blue-500/30 dark:selection:text-white overflow-x-hidden transition-colors duration-300 no-scrollbar">
      {/* ======================================= */}
      {/* 1. HERO SECTION WITH INTEGRATED SLIDER  */}
      {/* ======================================= */}
      {/* Note: Hero text stays light because the video/image background is always dark */}
      <header className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden bg-[#050B14]">
        {/* Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none"
        >
          <source src="/ict-solution-vdo-opt.mp4" type="video/mp4" />
        </video>

        {/* Dark Navy Atmospheric Overlays */}
        <div className="absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,rgba(5,11,20,0.82)_0%,rgba(5,11,20,0.92)_65%,#050B14_100%)] backdrop-blur-[2px] pointer-events-none" />
        <div className="absolute inset-0 z-10 bg-gradient-to-b from-[#050B14]/80 via-transparent to-[#050B14] pointer-events-none" />

        {/* Architectural Guide Lines (Spanning Hero Height) */}
        <div className="pointer-events-none absolute inset-0 z-10 max-w-[1400px] mx-auto border-x border-white/[0.08]">
          {/* Top Corner Dot Markers */}
          <span className="hidden lg:block absolute -top-[3px] -left-[3px] w-1.5 h-1.5 bg-[#00FF9F]/70" />
          <span className="hidden lg:block absolute -top-[3px] -right-[3px] w-1.5 h-1.5 bg-[#00FF9F]/70" />
        </div>

        {/* Hero Content (Vertically Centered) */}
        <div className="relative z-20 flex-1 flex flex-col items-center justify-center text-center px-6 pt-28 sm:pt-32 lg:pt-36 pb-12 sm:pb-16 w-full">
          <div className="max-w-[1400px] mx-auto w-full flex flex-col items-center">
            {/* 1. Left-to-Right Number Counter + Progress Bar */}


            {/* 2. Two-Line Headline (Left-to-Right Mask Reveal) */}
            <motion.h1
              initial={{ clipPath: "inset(-15% 100% -15% 0%)", opacity: 0, x: -24 }}
              animate={{ clipPath: "inset(-15% -5% -15% -5%)", opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white tracking-tight leading-[1.15] mb-5 sm:mb-6 max-w-4xl"
            >
              Technology that{" "}
              <span className="inline-block px-3.5 py-0.5 rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-[#00FF9F] text-[#050B14] font-bold shadow-sm">
                works.
              </span>{" "}
              <br className="hidden sm:block" />
              <span className="text-slate-200/90 font-light">Business that scales.</span>
            </motion.h1>

            {/* 3. Compact Subtitle (Left-to-Right Mask Reveal) */}
            <motion.p
              initial={{ clipPath: "inset(0% 100% 0% 0%)", opacity: 0, x: -20 }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1, x: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.32 }}
              className="max-w-xl text-sm sm:text-base text-slate-300/85 leading-relaxed text-balance mb-8 sm:mb-10 font-normal"
            >
              We provide the robust IT infrastructure, custom software, and digital
              strategies you need to streamline operations and accelerate your revenue
              growth.
            </motion.p>

            {/* 4. Dual CTA Button Row (Staggered Left-to-Right Glide) */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
              <motion.a
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.45 }}
                href="https://t.me/nhanhnhim"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto bg-white hover:bg-slate-100 text-[#050B14] font-semibold text-sm rounded-lg p-1.5 pr-5 inline-flex items-center justify-center gap-3 shadow-lg shadow-black/30 transition-colors group active:scale-[0.98]"
              >
                <span className="w-8 h-8 rounded-md bg-[#0B1528] flex items-center justify-center text-[#00FF9F] transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRight className="w-4 h-4" />
                </span>
                <span>Start Your Transformation</span>
              </motion.a>

              <motion.a
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.58 }}
                href="#services"
                className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 hover:border-[#00FF9F]/40 text-white text-sm font-medium transition-colors text-center active:scale-[0.98]"
              >
                Explore Solutions
              </motion.a>
            </div>
          </div>
        </div>

        {/* Integrated Bottom Partner Slider Rail */}
        <div className="relative z-20 w-full border-y border-white/[0.08] bg-[#050B14]/65 backdrop-blur-sm py-8 sm:py-10 lg:py-12">
          {/* Hairline Intersection Corner Dot Markers */}
          <div className="pointer-events-none absolute -top-1 inset-x-0 max-w-[1400px] mx-auto">
            <span className="hidden lg:block absolute -left-1 top-0 w-2 h-2 bg-[#00FF9F]" />
            <span className="hidden lg:block absolute -right-1 top-0 w-2 h-2 bg-[#00FF9F]" />
          </div>
          <div className="pointer-events-none absolute -bottom-1 inset-x-0 max-w-[1400px] mx-auto">
            <span className="hidden lg:block absolute -left-1 top-0 w-2 h-2 bg-[#00FF9F]" />
            <span className="hidden lg:block absolute -right-1 top-0 w-2 h-2 bg-[#00FF9F]" />
          </div>

          <div className="max-w-[1400px] mx-auto px-6 relative [&_img]:h-10 sm:[&_img]:h-12 lg:[&_img]:h-14 [&_img]:w-auto">
            <Slider />
          </div>
        </div>
      </header>

      <main>
        <div id="services">
          <ServicesSection />
        </div>

        {/* ======================================= */}
        {/* 4. FOUNDER SECTION                      */}
        {/* ======================================= */}
        <section className="py-24 bg-slate-100 dark:bg-[#050B14] border-y border-slate-100 dark:border-slate-800/50 transition-colors duration-300">
          <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-center gap-16 md:gap-24">
            {/* Image & Icon Wrapper */}
            <div className="relative shrink-0">
              <div className="absolute inset-0 bg-blue-500 rounded-full blur-[60px] opacity-20 dark:opacity-40"></div>
              <img
                src="/img/nhim.jpg"
                alt="Mr. Nhem Nhim"
                className="relative w-56 h-56 md:w-72 md:h-72 rounded-full object-cover shadow-2xl border-4 border-white dark:border-slate-800 z-10 transition-colors"
              />
              <div className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-4 rounded-full shadow-xl z-20 ring-4 ring-white dark:ring-slate-900 transition-colors">
                <Quote className="w-6 h-6 fill-current" />
              </div>
            </div>

            {/* Text Content */}
            <div className="text-center md:text-left max-w-2xl">
              <h2 className="text-3xl md:text-4xl font-semibold text-slate-900 dark:text-white tracking-tight mb-8">
                Message from the CEO
              </h2>

              <div className="text-slate-600 dark:text-slate-300 text-lg leading-relaxed space-y-5 mb-10">
                <p>
                  Welcome to ICT Solution Co., Ltd. Our mission is to empower
                  businesses and individuals through innovative, reliable, and
                  high-quality technology solutions. Since our founding, we have
                  been committed to delivering excellence in software
                  development, web and mobile application development, UI/UX
                  design, IT consulting, and digital transformation services.
                </p>
                <p>
                  As the CEO & Founder, I firmly believe that technology is more
                  than just a tool—it is a driving force for innovation, growth,
                  and long-term success. Our dedicated team continuously strives
                  to create practical, scalable, and user-focused solutions that
                  help our clients achieve their goals in an ever-evolving
                  digital world.
                </p>
                <p className="font-medium text-slate-900 dark:text-slate-200 italic border-l-4 border-blue-600 pl-6 py-2 bg-slate-50 dark:bg-slate-800/50 rounded-r-2xl">
                  "Thank you for your trust and confidence in ICT Solution Co.,
                  Ltd. We look forward to partnering with you and shaping a
                  smarter digital future together."
                </p>
              </div>

              {/* Signature Block */}
              <div className="flex flex-col md:items-start items-center">
                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  Mr. Nhanh Nhim
                </p>
                <p className="text-blue-600 dark:text-blue-400 font-medium tracking-wide text-sm uppercase mt-1">
                  CEO & Founder
                </p>
                <p className="text-slate-500 dark:text-slate-400 font-medium tracking-wide text-sm mt-0.5">
                  ICT Solution Co., Ltd.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ======================================= */}
        {/* 5. WHY CHOOSE US                        */}
        {/* ======================================= */}
        <section>
          <WhyChooseSection/>
        </section>
      </main>
    </div>
  );
}
