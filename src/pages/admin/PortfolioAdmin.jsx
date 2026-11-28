import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  Upload,
  X,
  Loader2,
  Globe,
  Cpu,
  Smartphone,
  Code2,
  AlertCircle,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "sonner";
import { request } from "@/utils/request/request";

const ICON_OPTIONS = [
  { key: "globe", label: "Web / Globe", icon: Globe },
  { key: "cpu", label: "AI & IoT / CPU", icon: Cpu },
  { key: "smartphone", label: "Mobile App", icon: Smartphone },
  { key: "code", label: "API / Code", icon: Code2 },
];

const ICON_MAP = {
  globe: Globe,
  cpu: Cpu,
  smartphone: Smartphone,
  code: Code2,
};

const SUGGESTED_CATEGORIES = [
  "Web Development",
  "AI & IoT",
  "Mobile Apps",
  "Enterprise Systems",
  "UI/UX Design",
];

const INITIAL_FORM = {
  title: "",
  category: "Web Development",
  description: "",
  image_url: "",
  tech_stack: [],
  icon: "globe",
  live_url: "",
  is_published: true,
  sort_order: 0,
};

export default function PortfolioAdmin() {
  const [portfolios, setPortfolios] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | published | draft

  // Create / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [techInput, setTechInput] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // Action states
  const [togglingId, setTogglingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fileInputRef = useRef(null);

  const fetchPortfolios = async () => {
    setIsLoading(true);
    try {
      const res = await request("admin/portfolios", "get");
      setPortfolios(Array.isArray(res?.data) ? res.data : []);
    } catch (error) {
      toast.error(error?.message || "Failed to load portfolios.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolios();
  }, []);

  // Revoke object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const stats = useMemo(() => {
    const total = portfolios.length;
    const published = portfolios.filter((p) => p.is_published).length;
    const drafts = total - published;
    return { total, published, drafts };
  }, [portfolios]);

  const filteredPortfolios = useMemo(() => {
    return portfolios.filter((item) => {
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "published"
          ? item.is_published
          : !item.is_published;

      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesStatus;

      const matchesText =
        item.title?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        (item.tech_stack || []).some((t) => t.toLowerCase().includes(q));

      return matchesStatus && matchesText;
    });
  }, [portfolios, searchQuery, statusFilter]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm({
      ...INITIAL_FORM,
      sort_order: portfolios.length,
    });
    setTechInput("");
    setImageFile(null);
    setImagePreview("");
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title || "",
      category: item.category || "",
      description: item.description || "",
      image_url: item.image_url || "",
      tech_stack: Array.isArray(item.tech_stack) ? item.tech_stack : [],
      icon: item.icon || "globe",
      live_url: item.live_url || "",
      is_published: Boolean(item.is_published),
      sort_order: item.sort_order ?? 0,
    });
    setTechInput("");
    setImageFile(null);
    setImagePreview(item.image_url || "");
    setErrors({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
    setIsModalOpen(false);
    setEditingItem(null);
    setImageFile(null);
    setImagePreview("");
    setErrors({});
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5MB or smaller.");
      return;
    }

    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, image: undefined, image_url: undefined }));
  };

  const addTechTag = (rawValue) => {
    const incoming = rawValue
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (incoming.length === 0) return;

    setForm((prev) => {
      const existingLower = new Set(prev.tech_stack.map((t) => t.toLowerCase()));
      const merged = [...prev.tech_stack];

      incoming.forEach((tag) => {
        if (!existingLower.has(tag.toLowerCase())) {
          merged.push(tag);
          existingLower.add(tag.toLowerCase());
        }
      });

      return { ...prev, tech_stack: merged };
    });

    setTechInput("");
    setErrors((prev) => ({ ...prev, tech_stack: undefined }));
  };

  const removeTechTag = (tagToRemove) => {
    setForm((prev) => ({
      ...prev,
      tech_stack: prev.tech_stack.filter((t) => t !== tagToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    // Include any pending text typed into the tech input without pressing Enter
    let finalTechStack = [...form.tech_stack];
    if (techInput.trim()) {
      const extraTags = techInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      extraTags.forEach((tag) => {
        if (!finalTechStack.some((t) => t.toLowerCase() === tag.toLowerCase())) {
          finalTechStack.push(tag);
        }
      });
    }

    if (finalTechStack.length === 0) {
      setErrors({ tech_stack: ["Add at least one technology tag."] });
      return;
    }

    if (!editingItem && !imageFile && !form.image_url.trim()) {
      setErrors({ image: ["Upload a project image or enter an image URL."] });
      return;
    }

    const formData = new FormData();
    formData.append("title", form.title.trim());
    formData.append("category", form.category.trim());
    formData.append("description", form.description.trim());
    formData.append("tech_stack", JSON.stringify(finalTechStack));
    formData.append("icon", form.icon);
    formData.append("live_url", form.live_url.trim());
    formData.append("is_published", form.is_published ? "true" : "false");
    formData.append("sort_order", String(Math.max(0, Number(form.sort_order) || 0)));

    if (imageFile) {
      formData.append("image", imageFile);
    } else if (form.image_url.trim()) {
      formData.append("image_url", form.image_url.trim());
    }

    setIsSaving(true);

    try {
      if (editingItem) {
        // PHP only parses multipart FormData on POST; spoof PUT for Laravel
        formData.append("_method", "PUT");
        const res = await request(
          `admin/portfolios/${editingItem.id}`,
          "post",
          formData
        );
        toast.success(res?.message || "Portfolio updated successfully.");
      } else {
        const res = await request("admin/portfolios", "post", formData);
        toast.success(res?.message || "Portfolio created successfully.");
      }

      closeModal();
      fetchPortfolios();
    } catch (error) {
      if (error?.errors) {
        setErrors(error.errors);
        toast.error("Please check the highlighted form fields.");
      } else {
        toast.error(error?.message || "Failed to save portfolio.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublish = async (item) => {
    setTogglingId(item.id);
    try {
      const res = await request(
        `admin/portfolios/${item.id}/toggle-publish`,
        "patch"
      );
      const updated = res?.data;

      setPortfolios((prev) =>
        prev.map((p) =>
          p.id === item.id
            ? updated || { ...p, is_published: !p.is_published }
            : p
        )
      );
      toast.success(res?.message || "Visibility updated.");
    } catch (error) {
      toast.error(error?.message || "Failed to update publish status.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await request(`admin/portfolios/${deleteTarget.id}`, "delete");
      setPortfolios((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success(res?.message || "Portfolio deleted.");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error?.message || "Failed to delete portfolio.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 min-h-screen bg-slate-50 dark:bg-[#050B14] text-slate-900 dark:text-slate-100 transition-colors">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="block font-mono text-xs font-semibold uppercase tracking-[0.2em] text-blue-600 dark:text-[#00FF9F] mb-1">
            CMS Module
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Portfolio Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Control showcased projects, categories, tech stacks, and coverflow order (lowest sort order appears first).
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-none bg-[#0B1528] hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors shrink-0"
        >
          <Plus className="w-4 h-4 text-[#00FF9F] dark:text-white" />
          <span>Add Project</span>
        </button>
      </div>

      {/* STATS STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="p-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08101E]">
          <span className="block font-mono text-[11px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Total Projects
          </span>
          <span className="mt-1 block text-2xl font-bold text-slate-900 dark:text-white">
            {stats.total}
          </span>
        </div>
        <div className="p-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08101E]">
          <span className="block font-mono text-[11px] uppercase tracking-widest text-blue-600 dark:text-[#00FF9F]">
            Published (Live)
          </span>
          <span className="mt-1 block text-2xl font-bold text-slate-900 dark:text-white">
            {stats.published}
          </span>
        </div>
        <div className="p-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08101E]">
          <span className="block font-mono text-[11px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Drafts (Hidden)
          </span>
          <span className="mt-1 block text-2xl font-bold text-slate-900 dark:text-white">
            {stats.drafts}
          </span>
        </div>
      </div>

      {/* TOOLBAR: SEARCH + STATUS FILTER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, category, or tech stack..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-none border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08101E] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 dark:focus:border-[#00FF9F]"
          />
        </div>

        <div className="inline-flex border border-slate-200 dark:border-slate-800 divide-x divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#08101E] self-start sm:self-auto">
          {[
            { id: "all", label: "All" },
            { id: "published", label: "Published" },
            { id: "draft", label: "Drafts" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                statusFilter === tab.id
                  ? "bg-[#0B1528] text-[#00FF9F] font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08101E] overflow-x-auto">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600 dark:text-[#00FF9F]" />
            <span className="font-mono text-xs uppercase tracking-widest">
              Loading portfolios...
            </span>
          </div>
        ) : filteredPortfolios.length === 0 ? (
          <div className="py-20 px-6 text-center">
            <ImageIcon className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="text-base font-medium text-slate-900 dark:text-white">
              No portfolio projects found
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
              {searchQuery || statusFilter !== "all"
                ? "Try clearing your search or status filter."
                : "Create your first portfolio showcase item to display on the public page."}
            </p>
            {!searchQuery && statusFilter === "all" && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B1528] text-white text-xs font-mono uppercase tracking-widest hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4 text-[#00FF9F]" />
                Add First Project
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1528] font-mono text-[11px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">Order</th>
                <th className="py-3.5 px-4">Project</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Tech Stack</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {filteredPortfolios.map((item) => {
                const IconComponent = ICON_MAP[item.icon] || Globe;

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-[#0B1528]/40 transition-colors"
                  >
                    {/* Sort Order */}
                    <td className="py-4 px-4 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      #{item.sort_order ?? 0}
                    </td>

                    {/* Thumbnail + Title */}
                    <td className="py-4 px-4 min-w-[260px]">
                      <div className="flex items-center gap-3.5">
                        <div className="w-20 h-12 shrink-0 bg-[#050B14] border border-slate-200 dark:border-slate-800 overflow-hidden">
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 dark:text-white truncate max-w-[240px]">
                            {item.title}
                          </div>
                          {item.live_url ? (
                            <a
                              href={item.live_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-[#00FF9F] hover:underline mt-0.5"
                            >
                              <span className="truncate max-w-[180px]">
                                {item.live_url.replace(/^https?:\/\//, "")}
                              </span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          ) : (
                            <span className="text-xs text-slate-400 dark:text-slate-500">
                              No live link
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Category + Icon */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1528] font-mono text-xs text-slate-700 dark:text-slate-200">
                        <IconComponent className="w-3.5 h-3.5 text-blue-600 dark:text-[#00FF9F]" />
                        {item.category}
                      </span>
                    </td>

                    {/* Tech Stack */}
                    <td className="py-4 px-4 min-w-[200px]">
                      <div className="flex flex-wrap gap-1.5">
                        {(item.tech_stack || []).slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 text-[11px] font-mono border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 bg-white dark:bg-[#050B14]"
                          >
                            {tech}
                          </span>
                        ))}
                        {(item.tech_stack || []).length > 4 && (
                          <span className="px-2 py-0.5 text-[11px] font-mono text-slate-400">
                            +{item.tech_stack.length - 4}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Publish Toggle */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={togglingId === item.id}
                        onClick={() => handleTogglePublish(item)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-[11px] uppercase tracking-wider transition-colors disabled:opacity-50 ${
                          item.is_published
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-[#00FF9F]"
                            : "border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400"
                        }`}
                        title="Click to toggle visibility"
                      >
                        {togglingId === item.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : item.is_published ? (
                          <Eye className="w-3 h-3" />
                        ) : (
                          <EyeOff className="w-3 h-3" />
                        )}
                        {item.is_published ? "Published" : "Draft"}
                      </button>
                    </td>

                    {/* Row Actions */}
                    <td className="py-4 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="p-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-600 hover:text-blue-600 dark:hover:border-[#00FF9F] dark:hover:text-[#00FF9F] transition-colors"
                          title="Edit project"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="p-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-red-500 hover:text-red-500 transition-colors"
                          title="Delete project"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* ======================================= */}
      {/* CREATE / EDIT MODAL                     */}
      {/* ======================================= */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B14]/80 backdrop-blur-sm p-4"
          onClick={closeModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] flex flex-col border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08101E] overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#050B14]">
              <div>
                <span className="block font-mono text-[11px] uppercase tracking-widest text-blue-600 dark:text-[#00FF9F]">
                  {editingItem ? "Update Record" : "New Entry"}
                </span>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {editingItem ? `Edit: ${editingItem.title}` : "Add Portfolio Project"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-2 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-[#00FF9F] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
              {/* Image Upload + Live Preview */}
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                  Project Screenshot {!editingItem && <span className="text-red-500">*</span>}
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                  <div className="sm:col-span-5 aspect-[16/10] border border-slate-200 dark:border-slate-800 bg-[#050B14] overflow-hidden flex items-center justify-center">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span className="font-mono text-[11px] text-slate-500 uppercase">
                        No Preview
                      </span>
                    )}
                  </div>

                  <div className="sm:col-span-7 space-y-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/jpg,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-600 dark:hover:border-[#00FF9F] text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      <Upload className="w-4 h-4 text-blue-600 dark:text-[#00FF9F]" />
                      <span>
                        {imageFile ? imageFile.name : "Upload Image (Cloudinary, max 5MB)"}
                      </span>
                    </button>

                    <div>
                      <input
                        type="text"
                        value={form.image_url}
                        onChange={(e) => {
                          setForm({ ...form, image_url: e.target.value });
                          if (!imageFile) setImagePreview(e.target.value);
                        }}
                        placeholder="Or paste image URL (e.g. https://... or /img/...)"
                        className="w-full px-3 py-2 text-xs font-mono border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#050B14] text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-600 dark:focus:border-[#00FF9F]"
                      />
                    </div>
                  </div>
                </div>

                {(errors.image || errors.image_url) && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.image?.[0] || errors.image_url?.[0]}
                  </p>
                )}
              </div>

              {/* Title + Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. ICT Solution"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#050B14] focus:outline-none focus:border-blue-600 dark:focus:border-[#00FF9F]"
                  />
                  {errors.title && (
                    <p className="mt-1 text-xs text-red-500">{errors.title[0]}</p>
                  )}
                </div>

                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    list="portfolio-category-suggestions"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g. Web Development"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#050B14] focus:outline-none focus:border-blue-600 dark:focus:border-[#00FF9F]"
                  />
                  <datalist id="portfolio-category-suggestions">
                    {SUGGESTED_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                  {errors.category && (
                    <p className="mt-1 text-xs text-red-500">{errors.category[0]}</p>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Brief overview of the architecture, features, and business impact..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#050B14] focus:outline-none focus:border-blue-600 dark:focus:border-[#00FF9F]"
                />
              </div>

              {/* Tech Stack Tag Input */}
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Tech Stack <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addTechTag(techInput);
                      }
                    }}
                    placeholder="Type a tech (e.g. React, Laravel) and press Enter"
                    className="flex-1 px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#050B14] focus:outline-none focus:border-blue-600 dark:focus:border-[#00FF9F]"
                  />
                  <button
                    type="button"
                    onClick={() => addTechTag(techInput)}
                    className="px-4 py-2 bg-slate-900 dark:bg-[#0B1528] text-white border border-slate-700 font-mono text-xs uppercase tracking-wider hover:border-[#00FF9F] hover:text-[#00FF9F] transition-colors"
                  >
                    Add
                  </button>
                </div>

                {form.tech_stack.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2.5">
                    {form.tech_stack.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1528] font-mono text-xs"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTechTag(tag)}
                          className="text-slate-400 hover:text-red-500"
                          aria-label={`Remove ${tag}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {errors.tech_stack && (
                  <p className="mt-1 text-xs text-red-500">{errors.tech_stack[0]}</p>
                )}
              </div>

              {/* Icon Selector */}
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Category Icon
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ICON_OPTIONS.map((opt) => {
                    const IconComp = opt.icon;
                    const active = form.icon === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setForm({ ...form, icon: opt.key })}
                        className={`flex items-center gap-2 px-3 py-2 border text-xs font-medium transition-colors ${
                          active
                            ? "bg-[#0B1528] border-[#00FF9F] text-[#00FF9F]"
                            : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-500"
                        }`}
                      >
                        <IconComp className="w-4 h-4 shrink-0" />
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live URL + Sort Order + Published Toggle */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                <div className="sm:col-span-6">
                  <label className="block font-mono text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Live URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={form.live_url}
                    onChange={(e) => setForm({ ...form, live_url: e.target.value })}
                    placeholder="https://example.com"
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#050B14] focus:outline-none focus:border-blue-600 dark:focus:border-[#00FF9F]"
                  />
                  {errors.live_url && (
                    <p className="mt-1 text-xs text-red-500">{errors.live_url[0]}</p>
                  )}
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-mono text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#050B14] focus:outline-none focus:border-blue-600 dark:focus:border-[#00FF9F]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="flex items-center gap-2.5 px-3 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#050B14] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.is_published}
                      onChange={(e) =>
                        setForm({ ...form, is_published: e.target.checked })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="font-mono text-xs uppercase tracking-wider">
                      Published
                    </span>
                  </label>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSaving}
                  className="px-5 py-2.5 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#0B1528] hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingItem ? "Save Changes" : "Create Project"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* DELETE CONFIRMATION MODAL               */}
      {/* ======================================= */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B14]/80 backdrop-blur-sm p-4"
          onClick={() => !isDeleting && setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08101E] p-6"
          >
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Delete Portfolio Project?
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  This will permanently delete{" "}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {deleteTarget.title}
                  </span>{" "}
                  and remove its uploaded image from Cloudinary.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}