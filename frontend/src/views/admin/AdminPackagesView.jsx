import React, { useEffect, useState } from 'react';
import { Package, Plus, Edit, Trash2, Search, Check, AlertCircle, X, MapPin } from 'lucide-react';
import { api } from '../../api/client';
import { formatRupiah } from '../../utils/format';

export default function AdminPackagesView() {
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    destination_id: '',
    name: '',
    slug: '',
    base_price: '',
    duration_days: 1,
    meeting_point: '',
    status: 'published',
    featured: false,
    description: '',
    highlights: '',
    inclusions: '',
    exclusions: '',
    image_url: '',
  });

  const fetchPackages = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.q = search;
      if (statusFilter) params.status = statusFilter;

      const [pkgRes, destRes] = await Promise.all([
        api.admin.getPackages(params),
        api.admin.getDestinations(),
      ]);
      setPackages(pkgRes.data || []);
      setDestinations(destRes.data || []);
    } catch (err) {
      console.error('Error fetching admin packages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, [search, statusFilter]);

  const openCreateModal = () => {
    setEditingPackage(null);
    setFormData({
      destination_id: destinations[0]?.id || '',
      name: '',
      slug: '',
      base_price: '',
      duration_days: 3,
      meeting_point: '',
      status: 'published',
      featured: false,
      description: '',
      highlights: '',
      inclusions: '',
      exclusions: '',
      image_url: 'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=1000&q=80',
    });
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (pkg) => {
    setEditingPackage(pkg);
    setFormData({
      destination_id: pkg.destination_id,
      name: pkg.name,
      slug: pkg.slug,
      base_price: pkg.base_price,
      duration_days: pkg.duration_days,
      meeting_point: pkg.meeting_point || '',
      status: pkg.status,
      featured: pkg.featured,
      description: pkg.description,
      highlights: (pkg.highlights || []).join('\n'),
      inclusions: (pkg.inclusions || []).join('\n'),
      exclusions: (pkg.exclusions || []).join('\n'),
      image_url: pkg.primary_image?.image_path || pkg.images?.[0]?.image_path || '',
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      destination_id: Number(formData.destination_id),
      name: formData.name,
      slug: formData.slug || undefined,
      base_price: Number(formData.base_price),
      duration_days: Number(formData.duration_days),
      meeting_point: formData.meeting_point,
      status: formData.status,
      featured: formData.featured,
      description: formData.description,
      highlights: formData.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
      inclusions: formData.inclusions.split('\n').map((s) => s.trim()).filter(Boolean),
      exclusions: formData.exclusions.split('\n').map((s) => s.trim()).filter(Boolean),
      images: formData.image_url ? [{ image_path: formData.image_url, is_primary: true }] : [],
    };

    try {
      if (editingPackage) {
        await api.admin.updatePackage(editingPackage.id, payload);
      } else {
        await api.admin.createPackage(payload);
      }
      setIsModalOpen(false);
      fetchPackages();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan paket wisata.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Apakah Anda yakin ingin menghapus atau mengarsipkan paket ini?')) {
      return;
    }

    try {
      const res = await api.admin.deletePackage(id);
      alert(res.message);
      fetchPackages();
    } catch (err) {
      alert(err.message || 'Gagal menghapus paket.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Manajemen Paket Wisata</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Buat, perbarui, dan atur katalog paket wisata nusantara beserta fasilitas dan status publikasinya.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm self-start"
        >
          <Plus className="w-4 h-4" />
          Tambah Paket Wisata
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Cari nama paket wisata..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-emerald-500 outline-none"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 focus:border-emerald-500 outline-none"
          >
            <option value="">Semua Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Packages Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-400 uppercase text-[10px] font-bold">
                <th className="py-3.5 px-4">Paket Wisata</th>
                <th className="py-3.5 px-4">Destinasi</th>
                <th className="py-3.5 px-4">Harga Dasar</th>
                <th className="py-3.5 px-4">Durasi</th>
                <th className="py-3.5 px-4">Jadwal Aktif</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Memuat paket wisata...
                  </td>
                </tr>
              ) : packages.length > 0 ? (
                packages.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            pkg.primary_image?.image_path ||
                            'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=200&q=80'
                          }
                          alt={pkg.name}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 bg-slate-100"
                        />
                        <div>
                          <p className="font-bold text-slate-900 leading-tight">{pkg.name}</p>
                          {pkg.featured && (
                            <span className="inline-block px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[9px] font-bold mt-1">
                              Featured
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {pkg.destination?.name || '-'}
                    </td>
                    <td className="py-3.5 px-4 font-black text-emerald-700">
                      {formatRupiah(pkg.base_price)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {pkg.duration_days} Hari
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-700">
                      {pkg.departures_count || 0} Jadwal
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          pkg.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : pkg.status === 'draft'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {pkg.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(pkg)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-emerald-700 hover:bg-slate-50"
                          title="Edit Paket"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(pkg.id)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-600 hover:bg-rose-50"
                          title="Hapus / Arsipkan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Tidak ada paket wisata ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50  flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 space-y-4 border border-slate-100 shadow-sm text-left max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">
                {editingPackage ? 'Edit Paket Wisata' : 'Tambah Paket Wisata Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama Paket Wisata</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Sailing Komodo 3D2N"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Destinasi</label>
                  <select
                    value={formData.destination_id}
                    onChange={(e) => setFormData({ ...formData, destination_id: e.target.value })}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                  >
                    <option value="">Pilih Destinasi</option>
                    {destinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Harga Dasar (Rp / pax)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    placeholder="2500000"
                    value={formData.base_price}
                    onChange={(e) => setFormData({ ...formData, base_price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Durasi (Hari)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formData.duration_days}
                    onChange={(e) => setFormData({ ...formData, duration_days: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status Publikasi</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                  >
                    <option value="published">Published (Tampil di Publik)</option>
                    <option value="draft">Draft (Tersimpan Belum Rilis)</option>
                    <option value="archived">Archived (Diarsipkan)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Meeting Point</label>
                  <input
                    type="text"
                    placeholder="Bandara Komodo / Hotel"
                    value={formData.meeting_point}
                    onChange={(e) => setFormData({ ...formData, meeting_point: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">URL Foto Utama</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Deskripsi Lengkap</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Jelajahi keindahan..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Fasilitas Termasuk (1 per baris)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Akomodasi Hotel&#10;Makan 3x sehari&#10;Alat Snorkeling"
                    value={formData.inclusions}
                    onChange={(e) => setFormData({ ...formData, inclusions: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Tidak Termasuk (1 per baris)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Tiket Pesawat PP&#10;Pengeluaran Pribadi"
                    value={formData.exclusions}
                    onChange={(e) => setFormData({ ...formData, exclusions: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="featuredCheck"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="featuredCheck" className="font-bold text-slate-700">
                  Tampilkan sebagai Paket Pilihan (Featured) di Beranda
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Paket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
