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
    <div className="bg-slate-900 min-h-screen pb-24 text-white">
      {/* ======================================= */}
      {/* 1. ANIMATED HERO BANNER                 */}
      {/* ======================================= */}
      <section className="relative w-full h-[44vh] min-h-[420px] md:h-[52vh] flex flex-col justify-end pb-12 md:pb-16 overflow-hidden group bg-black">
        <motion.img
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.75 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          src="/img/handshake02.webp"
          alt="Our Clients and Partners"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-[3000ms] ease-out"
        />

        {/* Gradient + subtle atmospheric blue glow */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/70 to-slate-950/30 z-10" />
        <div className="absolute -bottom-24 left-1/4 w-[420px] h-[220px] bg-blue-600/20 blur-[120px] rounded-full z-10 pointer-events-none" />

        <div className="relative z-20 w-full max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-3xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1, ease: [0.21, 0.47, 0.32, 0.98] }}
                className="flex items-center gap-4 mb-5"
              >
                <div className="h-px w-8 bg-blue-500" />
                <span className="text-blue-400 font-bold tracking-[0.2em] uppercase text-xs">
                  Who We Work With
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease: [0.21, 0.47, 0.32, 0.98] }}
                className="text-white font-medium tracking-tight leading-[1.05] text-4xl sm:text-5xl md:text-6xl lg:text-[4.5rem]"
              >
                Our Clients, <br />
                <span className="text-slate-400">Built on trust.</span>
              </motion.h1>
            </div>

            {!loading && !error && clients.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.35 }}
                className="inline-flex items-center gap-3 self-start md:self-end px-4 py-2.5 rounded-full bg-slate-800/70 backdrop-blur-md border border-slate-700/70"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-medium tracking-wider uppercase text-slate-300">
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
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 pt-16 md:pt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-8 border-b border-slate-800">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-medium text-white tracking-tight mb-3">
              Trusted by industry leaders.
            </h2>
            <p className="text-slate-400 font-light text-base md:text-lg leading-relaxed">
              We partner with forward-thinking organizations to design, build,
              and secure reliable digital infrastructure.
            </p>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="p-6 rounded-xl bg-slate-800/40 border border-slate-800 animate-pulse"
              >
                <div className="w-full h-24 rounded-lg bg-slate-700/50 mb-5" />
                <div className="h-4 w-1/2 mx-auto rounded bg-slate-700/50" />
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error State */
          <div className="flex flex-col items-center justify-center py-16 px-6 rounded-2xl bg-slate-800/40 border border-slate-700/60 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
              <AlertCircle className="w-6 h-6 text-red-400" />
            </div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-red-400 mb-2">
              Connection Error
            </p>
            <p className="text-slate-300 text-sm mb-6">{error}</p>
            <button
              type="button"
              onClick={fetchClients}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-widest uppercase text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        ) : clients.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-20 px-6 rounded-2xl bg-slate-800/30 border border-slate-800 text-center">
            <Building2 className="w-10 h-10 text-slate-600 mb-3" />
            <p className="text-slate-300 font-medium">No clients listed yet</p>
            <p className="text-slate-500 text-sm mt-1">
              Published partners will appear here automatically.
            </p>
          </div>
        ) : (
          /* Live Clients Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {clients.map((client, index) => {
              const hasWebsite = Boolean(client.website_url);
              const logoSrc = resolveLogoSrc(client.logo_url);
              const showFallback = !logoSrc || failedLogos[client.id];

              const cardContent = (
                <>
                  {/* Hover top accent line */}
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/0 to-transparent group-hover:via-blue-400/70 transition-all duration-500" />

                  {/* Clean Logo Stage (keeps both PNG & JPG logos sharp) */}
                  <div className="w-full h-24 rounded-lg bg-white/95 px-5 py-4 mb-5 flex items-center justify-center overflow-hidden shadow-inner">
                    {showFallback ? (
                      <span className="text-xl font-bold tracking-tight text-slate-700">
                        {getInitials(client.name)}
                      </span>
                    ) : (
                      <img
                        src={logoSrc}
                        alt={client.name}
                        loading="lazy"
                        onError={() => handleImageError(client.id)}
                        className="max-w-full max-h-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>

                  {/* Client Name + Optional Website Indicator */}
                  <div className="w-full flex items-center justify-between gap-2 px-1">
                    <h3 className="text-base font-medium text-slate-200 tracking-tight group-hover:text-white transition-colors truncate">
                      {client.name}
                    </h3>

                    {hasWebsite && (
                      <span className="shrink-0 w-7 h-7 rounded-full bg-slate-700/50 group-hover:bg-blue-600 flex items-center justify-center text-slate-400 group-hover:text-white transition-all duration-300">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </>
              );

              return (
                <motion.div
                  key={client.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(index * 0.05, 0.4),
                    ease: [0.21, 0.47, 0.32, 0.98],
                  }}
                >
                  {hasWebsite ? (
                    <a
                      href={client.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative flex flex-col justify-between p-5 rounded-xl bg-slate-800/45 border border-slate-700/60 hover:bg-slate-800/90 hover:border-blue-500/40 hover:-translate-y-1 transition-all duration-300 group h-full"
                    >
                      {cardContent}
                    </a>
                  ) : (
                    <div className="relative flex flex-col justify-between p-5 rounded-xl bg-slate-800/45 border border-slate-700/60 hover:bg-slate-800/80 hover:border-slate-600 transition-all duration-300 group h-full cursor-default">
                      {cardContent}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}

        {/* ======================================= */}
        {/* 3. PARTNER CTA                          */}
        {/* ======================================= */}
        <div className="mt-24 rounded-2xl bg-gradient-to-br from-slate-800/80 via-slate-800/40 to-blue-950/40 border border-slate-700/60 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-blue-400 mb-2">
              Become a Partner
            </p>
            <h3 className="text-2xl md:text-3xl font-medium text-white tracking-tight">
              Ready to build your next digital solution with us?
            </h3>
          </div>

          <Link
            to="/contact"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold tracking-wide transition-colors shrink-0"
          >
            Start a Conversation
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}