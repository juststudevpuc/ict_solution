import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Upload,
  X,
  RefreshCw,
  Image as ImageIcon,
  CheckCircle2,
  EyeOff,
  Loader2,
} from "lucide-react";
import { request } from "@/utils/request/request";

const resolveLogoSrc = (logoUrl) => {
  if (!logoUrl) return "";
  if (/^https?:\/\//i.test(logoUrl) || logoUrl.startsWith("blob:")) return logoUrl;
  return logoUrl.startsWith("/") ? logoUrl : `/${logoUrl}`;
};

const emptyForm = {
  name: "",
  website_url: "",
  logo_url: "",
  sort_order: 0,
  is_published: true,
};

export default function ClientAdminPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | published | draft

  // Modal & Form State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Row-level loading states
  const [togglingId, setTogglingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await request("admin/clients", "get");
      setClients(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch admin clients:", err);
      setError(err?.message || "Failed to load clients.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  // Clean up object URL previews
  useEffect(() => {
    return () => {
      if (logoPreview && logoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(logoPreview);
      }
    };
  }, [logoPreview]);

  const stats = useMemo(() => {
    const published = clients.filter((c) => c.is_published).length;
    return {
      total: clients.length,
      published,
      draft: clients.length - published,
    };
  }, [clients]);

  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      const matchesSearch = client.name
        ?.toLowerCase()
        .includes(search.trim().toLowerCase());
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && client.is_published) ||
        (statusFilter === "draft" && !client.is_published);
      return matchesSearch && matchesStatus;
    });
  }, [clients, search, statusFilter]);

  const openCreateModal = () => {
    setEditingClient(null);
    setForm({
      ...emptyForm,
      sort_order: clients.length + 1,
    });
    setLogoFile(null);
    setLogoPreview("");
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (client) => {
    setEditingClient(client);
    setForm({
      name: client.name || "",
      website_url: client.website_url || "",
      logo_url: client.logo_url || "",
      sort_order: client.sort_order ?? 0,
      is_published: Boolean(client.is_published),
    });
    setLogoFile(null);
    setLogoPreview(resolveLogoSrc(client.logo_url));
    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingClient(null);
    setLogoFile(null);
    setLogoPreview("");
    setFormError("");
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setFormError("Logo image must be 2MB or smaller.");
      return;
    }

    setFormError("");
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!form.name.trim()) {
      setFormError("Client name is required.");
      return;
    }

    if (!editingClient && !logoFile && !form.logo_url.trim()) {
      setFormError("Please upload a logo image or provide a logo URL.");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("sort_order", String(Number(form.sort_order) || 0));
      formData.append("is_published", form.is_published ? "1" : "0");

      if (form.website_url.trim()) {
        formData.append("website_url", form.website_url.trim());
      } else {
        formData.append("website_url", "");
      }

      if (logoFile) {
        formData.append("logo", logoFile);
      } else if (form.logo_url.trim()) {
        formData.append("logo_url", form.logo_url.trim());
      }

      if (editingClient) {
        await request(`admin/clients/${editingClient.id}`, "post", formData);
      } else {
        await request("admin/clients", "post", formData);
      }

      await fetchClients();
      closeModal();
    } catch (err) {
      console.error("Failed to save client:", err);
      const firstValidationError = err?.errors
        ? Object.values(err.errors).flat()[0]
        : null;
      setFormError(firstValidationError || err?.message || "Failed to save client.");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (client) => {
    setTogglingId(client.id);
    try {
      const res = await request(`admin/clients/${client.id}/toggle`, "patch");
      const updated = res?.data;
      setClients((prev) =>
        prev.map((item) =>
          item.id === client.id
            ? { ...item, is_published: updated ? updated.is_published : !item.is_published }
            : item
        )
      );
    } catch (err) {
      console.error("Failed to toggle client status:", err);
      alert(err?.message || "Failed to update publish status.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (client) => {
    const confirmed = window.confirm(
      `Delete "${client.name}"? This will also remove its uploaded logo from Cloudinary.`
    );
    if (!confirmed) return;

    setDeletingId(client.id);
    try {
      await request(`admin/clients/${client.id}`, "delete");
      setClients((prev) => prev.filter((item) => item.id !== client.id));
    } catch (err) {
      console.error("Failed to delete client:", err);
      alert(err?.message || "Failed to delete client.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6 text-slate-900 dark:text-slate-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <span className="h-px w-6 bg-emerald-500" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
              Content Management
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Clients CMS
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage client logos, display order, and live visibility on the public Clients page.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchClients}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-none hover:border-emerald-500 dark:hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 border border-emerald-600 dark:border-emerald-500 rounded-none transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Client
          </button>
        </div>
      </div>

      {/* Interactive Stats Cards (click to filter) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 border-t-2 rounded-none p-5 transition-colors cursor-pointer ${
            statusFilter === "all"
              ? "border-t-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/20"
              : "border-t-slate-300 dark:border-t-slate-700 hover:border-slate-300 dark:hover:border-slate-700"
          }`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">
            Total Clients
          </p>
          <p className="text-3xl font-semibold tabular-nums text-slate-900 dark:text-white mt-2">
            {stats.total}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("published")}
          className={`text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 border-t-2 rounded-none p-5 transition-colors cursor-pointer ${
            statusFilter === "published"
              ? "border-t-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/20"
              : "border-t-emerald-500/50 hover:border-emerald-500/70"
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-600 dark:text-emerald-400">
              Published
            </p>
            <span className="w-2 h-2 bg-emerald-500 rounded-none" />
          </div>
          <p className="text-3xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400 mt-2">
            {stats.published}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("draft")}
          className={`text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 border-t-2 rounded-none p-5 transition-colors cursor-pointer ${
            statusFilter === "draft"
              ? "border-t-amber-500 bg-amber-50/30 dark:bg-amber-950/20"
              : "border-t-amber-500/40 hover:border-amber-500/70"
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-amber-600 dark:text-amber-400">
              Hidden / Draft
            </p>
            <span className="w-2 h-2 bg-amber-500 rounded-none" />
          </div>
          <p className="text-3xl font-semibold tabular-nums text-amber-600 dark:text-amber-400 mt-2">
            {stats.draft}
          </p>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-3.5 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients by name..."
            className="w-full pl-10 pr-9 py-2 text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-800 rounded-none focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="inline-flex border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-none self-start sm:self-auto">
          {[
            { key: "all", label: "All", count: stats.total },
            { key: "published", label: "Published", count: stats.published },
            { key: "draft", label: "Draft", count: stats.draft },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-none transition-colors cursor-pointer flex items-center gap-1.5 ${
                statusFilter === tab.key
                  ? "bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] tabular-nums ${
                  statusFilter === tab.key
                    ? "text-emerald-100 dark:text-slate-900"
                    : "text-slate-400 dark:text-slate-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none overflow-hidden">
        {loading ? (
          <div className="p-14 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
            <p className="text-xs font-semibold uppercase tracking-widest">
              Loading clients...
            </p>
          </div>
        ) : error ? (
          <div className="p-14 text-center space-y-4">
            <p className="text-sm text-red-600 dark:text-red-400 font-medium">
              {error}
            </p>
            <button
              type="button"
              onClick={fetchClients}
              className="px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-white bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 rounded-none cursor-pointer transition-colors"
            >
              Retry
            </button>
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="p-14 text-center space-y-3">
            <div className="w-12 h-12 mx-auto border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-center rounded-none">
              <ImageIcon className="w-5 h-5 text-slate-400 dark:text-slate-500" />
            </div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              No clients found
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Try adjusting your search filter or add a new client partner.
            </p>
            {(search || statusFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
                className="mt-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/10 rounded-none cursor-pointer transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4 w-20">Order</th>
                  <th className="py-3.5 px-4 w-36">Logo</th>
                  <th className="py-3.5 px-4">Client Name</th>
                  <th className="py-3.5 px-4">Website</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredClients.map((client) => (
                  <tr
                    key={client.id}
                    className="group hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {String(client.sort_order).padStart(2, "0")}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="w-28 h-12 rounded-none bg-white border border-slate-200 dark:border-slate-700 p-2 flex items-center justify-center">
                        <img
                          src={resolveLogoSrc(client.logo_url)}
                          alt={client.name}
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-white">
                      {client.name}
                    </td>

                    <td className="py-3.5 px-4">
                      {client.website_url ? (
                        <a
                          href={client.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 hover:underline text-xs font-medium"
                        >
                          Visit site
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400 dark:text-slate-600">
                          —
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(client)}
                        disabled={togglingId === client.id}
                        title="Click to toggle visibility"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none text-[11px] font-semibold uppercase tracking-wider border transition-colors cursor-pointer disabled:opacity-50 ${
                          client.is_published
                            ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30 hover:bg-emerald-100 dark:hover:bg-emerald-500/20"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700"
                        }`}
                      >
                        {togglingId === client.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : client.is_published ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                        {client.is_published ? "Published" : "Draft"}
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(client)}
                          className="p-2 text-slate-500 dark:text-slate-400 border border-transparent hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-none transition-colors cursor-pointer"
                          title="Edit client"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(client)}
                          disabled={deletingId === client.id}
                          className="p-2 text-slate-500 dark:text-slate-400 border border-transparent hover:border-red-500/40 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-none transition-colors cursor-pointer disabled:opacity-50"
                          title="Delete client"
                        >
                          {deletingId === client.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-none shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col border border-slate-200 dark:border-slate-800 border-t-2 border-t-emerald-500"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                  {editingClient ? "Update Record" : "New Record"}
                </p>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
                  {editingClient ? "Edit Client" : "Add New Client"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-none transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleSubmit}
              className="flex flex-col flex-1 overflow-hidden"
            >
              <div className="p-6 space-y-5 overflow-y-auto">
                {formError && (
                  <div className="p-3.5 rounded-none bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 border-l-2 border-l-red-500 text-xs text-red-700 dark:text-red-400 font-medium">
                    {formError}
                  </div>
                )}

                {/* Client Name */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-[0.15em] mb-2">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Ezecom"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 border border-slate-300 dark:border-slate-700 rounded-none focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                  />
                </div>

                {/* Logo Upload + Preview */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-[0.15em] mb-2">
                    Client Logo (Cloudinary Upload) *
                  </label>

                  <div className="flex items-stretch gap-3">
                    <div className="w-32 h-20 rounded-none bg-white border border-slate-300 dark:border-slate-700 p-2.5 flex items-center justify-center shrink-0">
                      {logoPreview ? (
                        <img
                          src={logoPreview}
                          alt="Logo preview"
                          className="max-w-full max-h-full object-contain"
                        />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-slate-300" />
                      )}
                    </div>

                    <label className="flex-1 flex flex-col items-center justify-center px-4 py-3 border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-emerald-500 dark:hover:border-emerald-500 hover:bg-emerald-50/40 dark:hover:bg-emerald-500/5 rounded-none transition-colors cursor-pointer text-center">
                      <Upload className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mb-1" />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-200 line-clamp-1">
                        {logoFile
                          ? logoFile.name
                          : "Click to upload PNG, JPG, WEBP, SVG"}
                      </span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                        Max size 2MB
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Optional Direct URL Fallback */}
                  <input
                    type="text"
                    value={form.logo_url}
                    onChange={(e) => {
                      setForm({ ...form, logo_url: e.target.value });
                      if (!logoFile) setLogoPreview(resolveLogoSrc(e.target.value));
                    }}
                    placeholder="Or paste an existing logo URL / path (optional)"
                    className="mt-2.5 w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-600 border border-slate-200 dark:border-slate-800 rounded-none focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                {/* Website URL & Sort Order */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-[0.15em] mb-2">
                      Website URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={form.website_url}
                      onChange={(e) =>
                        setForm({ ...form, website_url: e.target.value })
                      }
                      placeholder="https://example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 border border-slate-300 dark:border-slate-700 rounded-none focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-[0.15em] mb-2">
                      Sort Order
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.sort_order}
                      onChange={(e) =>
                        setForm({ ...form, sort_order: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 rounded-none focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Publish Toggle Box */}
                <label className="flex items-center justify-between gap-4 p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 rounded-none cursor-pointer select-none transition-colors">
                  <div>
                    <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Publish immediately
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      Show this partner on the public Clients page right away.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) =>
                      setForm({ ...form, is_published: e.target.checked })
                    }
                    className="w-4 h-4 rounded-none accent-emerald-600 dark:accent-emerald-500 cursor-pointer shrink-0"
                  />
                </label>
              </div>

              {/* Modal Footer Actions */}
              <div className="flex items-center justify-end gap-2.5 px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-none cursor-pointer transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 border border-emerald-600 dark:border-emerald-500 rounded-none cursor-pointer transition-colors disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {saving
                    ? "Saving..."
                    : editingClient
                    ? "Update Client"
                    : "Create Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}