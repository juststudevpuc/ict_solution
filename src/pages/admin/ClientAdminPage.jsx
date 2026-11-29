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
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Clients CMS
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage client logos, display order, and visibility on the public Clients page.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchClients}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Client
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Total Clients
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-600">
            Published
          </p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{stats.published}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-amber-600">
            Hidden / Draft
          </p>
          <p className="text-2xl font-bold text-amber-700 mt-1">{stats.draft}</p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients by name..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 p-1 bg-slate-50 self-start sm:self-auto">
          {[
            { key: "all", label: "All" },
            { key: "published", label: "Published" },
            { key: "draft", label: "Draft" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-500 gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <p className="text-sm">Loading clients...</p>
          </div>
        ) : error ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm text-red-600 font-medium">{error}</p>
            <button
              type="button"
              onClick={fetchClients}
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-2">
            <ImageIcon className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-sm font-medium text-slate-700">No clients found</p>
            <p className="text-xs text-slate-500">
              Try adjusting your search or add a new client.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Logo</th>
                  <th className="py-3.5 px-4">Client Name</th>
                  <th className="py-3.5 px-4">Website</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredClients.map((client) => (
                  <tr
                    key={client.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">
                      #{client.sort_order}
                    </td>

                    <td className="py-3 px-4">
                      <div className="w-24 h-12 rounded-md bg-slate-900 border border-slate-800 p-2 flex items-center justify-center">
                        <img
                          src={resolveLogoSrc(client.logo_url)}
                          alt={client.name}
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    </td>

                    <td className="py-3 px-4 font-medium text-slate-900">
                      {client.name}
                    </td>

                    <td className="py-3 px-4">
                      {client.website_url ? (
                        <a
                          href={client.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 hover:underline text-xs"
                        >
                          Visit
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(client)}
                        disabled={togglingId === client.id}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                          client.is_published
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200"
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

                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(client)}
                          className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit client"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(client)}
                          disabled={deletingId === client.id}
                          className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-900">
                {editingClient ? "Edit Client" : "Add New Client"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {formError}
                </div>
              )}

              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Client Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Ezecom"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              {/* Logo Upload + Preview */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Client Logo (Cloudinary Upload) *
                </label>

                <div className="flex items-center gap-4">
                  <div className="w-28 h-16 rounded-lg bg-slate-900 border border-slate-800 p-2 flex items-center justify-center shrink-0">
                    {logoPreview ? (
                      <img
                        src={logoPreview}
                        alt="Logo preview"
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-slate-600" />
                    )}
                  </div>

                  <label className="flex-1 flex flex-col items-center justify-center px-4 py-3 border-2 border-dashed border-slate-300 rounded-lg hover:border-blue-500 hover:bg-blue-50/40 transition-colors cursor-pointer text-center">
                    <Upload className="w-4 h-4 text-slate-500 mb-1" />
                    <span className="text-xs font-medium text-slate-700">
                      {logoFile ? logoFile.name : "Click to upload PNG, JPG, WEBP, SVG"}
                    </span>
                    <span className="text-[11px] text-slate-400 mt-0.5">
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

                {/* Optional direct URL fallback */}
                <input
                  type="text"
                  value={form.logo_url}
                  onChange={(e) => {
                    setForm({ ...form, logo_url: e.target.value });
                    if (!logoFile) setLogoPreview(resolveLogoSrc(e.target.value));
                  }}
                  placeholder="Or paste an existing logo URL / path (optional)"
                  className="mt-2.5 w-full px-3.5 py-2 text-xs border border-slate-200 rounded-lg text-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Website URL & Sort Order */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Website URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={form.website_url}
                    onChange={(e) =>
                      setForm({ ...form, website_url: e.target.value })
                    }
                    placeholder="https://example.com"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm({ ...form, sort_order: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Publish Checkbox */}
              <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) =>
                    setForm({ ...form, is_published: e.target.checked })
                  }
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-slate-700">
                  Publish immediately on the public Clients page
                </span>
              </label>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer disabled:opacity-60"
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