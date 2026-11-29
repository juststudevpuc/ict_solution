import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowRight,
  RefreshCw,
  Building2,
  AlertCircle,
} from "lucide-react";
import { request } from "@/utils/request/request";

const resolveLogoSrc = (logoUrl) => {
  if (!logoUrl) return "";
  if (/^https?:\/\//i.test(logoUrl)) return logoUrl;
  return logoUrl.startsWith("/") ? logoUrl : `/${logoUrl}`;
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || "")
    .join("");

const gridContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export default function ClientPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [failedLogos, setFailedLogos] = useState({});

  const fetchClients = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await request("clients", "get");
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : [];
      setClients(list);
      setFailedLogos({});
    } catch (err) {
      console.error("Failed to fetch clients:", err);
      setError("Unable to load our clients right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const handleImageError = (id) => {
    setFailedLogos((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="relative bg-gradient-to-br from-sky-50 via-teal-50/70 to-emerald-50 dark:from-[#030a17] dark:via-[#041722] dark:to-[#041a14] min-h-screen pb-28 text-slate-900 dark:text-slate-100 overflow-x-hidden transition-colors duration-300 selection:bg-emerald-500/25 selection:text-emerald-900 dark:selection:text-emerald-200">
      {/* Animated Blue & Green Ocean Wave Background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Drifting Deep-Blue Gradient Swell */}
        <motion.div
          animate={{
            x: ["-8%", "8%", "-8%"],
            y: ["-4%", "6%", "-4%"],
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-1/4 -left-1/4 w-[80vw] h-[80vw] max-w-[960px] max-h-[960px] rounded-full bg-gradient-to-br from-blue-500/25 via-cyan-400/15 to-transparent dark:from-blue-600/25 dark:via-cyan-500/15 blur-[110px]"
        />

        {/* Counter-Drifting Emerald Gradient Swell */}
        <motion.div
          animate={{
            x: ["10%", "-10%", "10%"],
            y: ["6%", "-6%", "6%"],
            scale: [1.06, 0.95, 1.06],
          }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-1/4 -right-1/4 w-[85vw] h-[85vw] max-w-[1040px] max-h-[1040px] rounded-full bg-gradient-to-tl from-emerald-500/25 via-teal-400/20 to-transparent dark:from-emerald-500/25 dark:via-teal-500/15 blur-[120px]"
        />

        {/* Mid-Screen Teal Shimmer */}
        <motion.div
          animate={{
            x: ["-6%", "6%", "-6%"],
            opacity: [0.3, 0.55, 0.3],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/3 left-1/4 w-[55vw] h-[35vh] rounded-full bg-gradient-to-r from-blue-400/15 via-teal-400/20 to-emerald-400/15 dark:from-blue-500/15 dark:via-teal-400/15 dark:to-emerald-500/15 blur-[100px]"
        />

        {/* Seamless Rolling Ocean Wave 1 (Forward Current) */}
        <motion.svg
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          viewBox="0 0 2880 320"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-[200%] h-[42vh] opacity-30 dark:opacity-25"
        >
          <defs>
            <linearGradient id="oceanWaveGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="50%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          <path
            fill="url(#oceanWaveGrad1)"
            d="M 0 160 Q 360 60 720 160 T 1440 160 T 2160 160 T 2880 160 L 2880 320 L 0 320 Z"
          />
        </motion.svg>

        {/* Seamless Rolling Ocean Wave 2 (Counter Current) */}
        <motion.svg
          animate={{ x: ["-50%", "0%"] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          viewBox="0 0 2880 320"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-[200%] h-[34vh] opacity-25 dark:opacity-20"
        >
          <defs>
            <linearGradient id="oceanWaveGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="50%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
          </defs>
          <path
            fill="url(#oceanWaveGrad2)"
            d="M 0 180 Q 360 270 720 180 T 1440 180 T 2160 180 T 2880 180 L 2880 320 L 0 320 Z"
          />
        </motion.svg>
      </div>

      {/* ======================================= */}
      {/* 1. MODERN HERO BANNER                   */}
      {/* ======================================= */}
      <section className="relative z-10 w-full h-[46vh] min-h-[420px] md:h-[52vh] flex flex-col justify-end pb-12 md:pb-16 overflow-hidden group bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <motion.img
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.5 }}
          transition={{ duration: 1.3, ease: "easeOut" }}
          src="/img/handshake02.webp"
          alt="Our Clients and Partners"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-[3000ms] ease-out"
        />

        {/* Deep Blue-Slate Scrim (keeps hero crisp in both light & dark mode) */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-blue-950/40 z-10" />

        {/* Ambient Blue & Emerald Glows */}
        <motion.div
          animate={{ opacity: [0.22, 0.38, 0.22], x: [0, 24, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-24 left-1/4 w-[460px] h-[220px] bg-blue-600/30 blur-[120px] rounded-full z-10 pointer-events-none"
        />
        <motion.div
          animate={{ opacity: [0.18, 0.34, 0.18], x: [0, -24, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-16 right-1/4 w-[380px] h-[200px] bg-emerald-500/25 blur-[120px] rounded-full z-10 pointer-events-none"
        />

        {/* Bottom Blue-to-Green Accent Hairline */}
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-blue-600 via-teal-400 to-emerald-500 z-20" />

        <div className="relative z-20 w-full max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-3xl">
              <motion.div
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="flex items-center gap-3 mb-5"
              >
                <span className="h-[2px] w-10 bg-gradient-to-r from-blue-400 to-emerald-400" />
                <span className="text-emerald-300 font-semibold tracking-[0.22em] uppercase text-xs">
                  Who We Work With
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.8,
                  delay: 0.18,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="text-white font-semibold tracking-tight leading-[1.05] text-4xl sm:text-5xl md:text-6xl lg:text-[4.5rem]"
              >
                Our Clients, <br />
                <span className="bg-gradient-to-r from-blue-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
                  Built on trust.
                </span>
              </motion.h1>
            </div>

            {!loading && !error && clients.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="inline-flex items-center gap-3 self-start md:self-end px-4 py-2.5 rounded-none bg-slate-900/75 backdrop-blur-md border border-blue-400/30"
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                </span>
                <span className="text-xs font-semibold tracking-[0.16em] uppercase text-slate-200">
                  {clients.length} Active Partners
                </span>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* ======================================= */}
      {/* 2. CLIENTS SHOWCASE GRID                */}
      {/* ======================================= */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12 pt-16 md:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-8 border-b border-slate-200 dark:border-slate-800"
        >
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-semibold text-slate-900 dark:text-white tracking-tight mb-3">
              Trusted by industry leaders.
            </h2>
            <p className="text-slate-600 dark:text-slate-400 font-normal text-base md:text-lg leading-relaxed">
              We partner with forward-thinking organizations to design, build,
              and secure reliable digital infrastructure.
            </p>
          </div>
        </motion.div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="p-7 rounded-none bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 animate-pulse"
              >
                <div className="w-full h-24 bg-slate-200/80 dark:bg-slate-800/80 mb-6" />
                <div className="h-3.5 w-1/2 mx-auto bg-slate-200/80 dark:bg-slate-800/80" />
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error State */
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-16 px-6 rounded-none bg-white dark:bg-slate-900 border border-red-200 dark:border-red-500/30 border-t-2 border-t-red-500 text-center max-w-xl mx-auto shadow-sm"
          >
            <div className="w-12 h-12 rounded-none bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 flex items-center justify-center mb-4">
              <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-red-600 dark:text-red-400 mb-2">
              Connection Error
            </p>
            <p className="text-slate-600 dark:text-slate-300 text-sm mb-6">
              {error}
            </p>
            <button
              type="button"
              onClick={fetchClients}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold tracking-[0.18em] uppercase text-white bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 rounded-none transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </motion.div>
        ) : clients.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-20 px-6 rounded-none bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-center">
            <Building2 className="w-10 h-10 text-slate-400 dark:text-slate-600 mb-3" />
            <p className="text-slate-800 dark:text-slate-200 font-medium">
              No clients listed yet
            </p>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Published partners will appear here automatically.
            </p>
          </div>
        ) : (
          /* Live Clients Grid */
          <motion.div
            variants={gridContainerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
          >
            {clients.map((client) => {
              const hasWebsite = Boolean(client.website_url);
              const logoSrc = resolveLogoSrc(client.logo_url);
              const showFallback = !logoSrc || failedLogos[client.id];

              const cardContent = (
                <>
                  {/* Top Blue-to-Green Animated Bar */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-600 via-teal-400 to-emerald-500 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500" />

                  {/* Subtle Hover Sweep */}
                  <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-blue-500/10 dark:via-emerald-400/10 to-transparent" />

                  {/* Optional External Link Icon (Top-Right) */}
                  {hasWebsite && (
                    <span className="absolute top-3.5 right-3.5 w-7 h-7 rounded-none border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 group-hover:border-emerald-500 group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-emerald-500 flex items-center justify-center text-slate-400 dark:text-slate-400 group-hover:text-white transition-all duration-300">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  )}

                  {/* Pure Logo Only — No Background Box */}
                  <div className="relative w-full h-24 my-4 flex items-center justify-center px-2">
                    {showFallback ? (
                      <span className="text-2xl font-bold tracking-widest bg-gradient-to-r from-blue-600 to-emerald-500 dark:from-blue-400 dark:to-emerald-400 bg-clip-text text-transparent">
                        {getInitials(client.name)}
                      </span>
                    ) : (
                      <motion.img
                        src={logoSrc}
                        alt={client.name}
                        loading="lazy"
                        onError={() => handleImageError(client.id)}
                        whileHover={{ scale: 1.07 }}
                        transition={{
                          type: "spring",
                          stiffness: 320,
                          damping: 22,
                        }}
                        className="max-w-full max-h-full object-contain transition-all duration-300 group-hover:drop-shadow-[0_6px_16px_rgba(37,99,235,0.2)] dark:group-hover:drop-shadow-[0_0_18px_rgba(16,185,129,0.35)]"
                      />
                    )}
                  </div>

                  {/* Client Name */}
                  <div className="w-full pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 group-hover:border-blue-500/30 dark:group-hover:border-emerald-500/30 transition-colors text-center">
                    <h3 className="text-sm font-semibold tracking-wide text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-emerald-400 transition-colors truncate">
                      {client.name}
                    </h3>
                  </div>
                </>
              );

              return (
                <motion.div
                  key={client.id}
                  variants={cardVariants}
                  whileHover={{ y: -4 }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                >
                  {hasWebsite ? (
                    <a
                      href={client.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative overflow-hidden flex flex-col justify-between p-6 rounded-none bg-white dark:bg-slate-900/75 backdrop-blur-sm border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 dark:hover:border-emerald-400/60 hover:shadow-lg hover:shadow-blue-600/5 dark:hover:shadow-emerald-500/10 transition-all duration-300 group h-full"
                    >
                      {cardContent}
                    </a>
                  ) : (
                    <div className="relative overflow-hidden flex flex-col justify-between p-6 rounded-none bg-white dark:bg-slate-900/75 backdrop-blur-sm border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 dark:hover:border-emerald-400/50 hover:shadow-lg hover:shadow-blue-600/5 dark:hover:shadow-emerald-500/10 transition-all duration-300 group h-full cursor-default">
                      {cardContent}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* ======================================= */}
        {/* 3. PARTNER CTA                          */}
        {/* ======================================= */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="relative mt-24 rounded-none bg-gradient-to-br from-blue-50 via-white to-emerald-50/80 dark:from-slate-900 dark:via-[#0a1424] dark:to-emerald-950/35 border border-slate-200 dark:border-slate-800 border-l-4 border-l-blue-600 dark:border-l-emerald-400 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 overflow-hidden shadow-sm"
        >
          <div className="pointer-events-none absolute -right-20 -bottom-20 w-72 h-72 bg-emerald-500/10 dark:bg-emerald-500/15 blur-[90px] rounded-full" />
          <div className="pointer-events-none absolute -left-16 -top-20 w-64 h-64 bg-blue-500/10 dark:bg-blue-500/15 blur-[90px] rounded-full" />

          <div className="relative z-10 max-w-xl">
            <p className="text-xs font-bold tracking-[0.22em] uppercase bg-gradient-to-r from-blue-600 to-emerald-600 dark:from-blue-400 dark:to-emerald-400 bg-clip-text text-transparent mb-2">
              Become a Partner
            </p>
            <h3 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight">
              Ready to build your next digital solution with us?
            </h3>
          </div>

          <Link
            to="/contact"
            className="relative z-10 inline-flex items-center gap-2.5 px-7 py-3.5 rounded-none bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white text-xs font-bold uppercase tracking-[0.16em] shadow-md shadow-blue-600/20 dark:shadow-emerald-500/20 transition-all shrink-0"
          >
            Start a Conversation
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}