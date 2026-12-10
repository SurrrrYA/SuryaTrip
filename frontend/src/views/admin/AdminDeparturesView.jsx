import React, { useEffect, useState } from 'react';
import { Calendar, Plus, Edit, Trash2, AlertCircle, X, Users, Clock } from 'lucide-react';
import { api } from '../../api/client';
import { formatRupiah, formatDate, formatDateTime } from '../../utils/format';

export default function AdminDeparturesView() {
  const [departures, setDepartures] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDep, setEditingDep] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    tour_package_id: '',
    departure_date: '',
    booking_deadline: '',
    price_per_person: '',
    capacity: 15,
    status: 'open',
  });

  const fetchDepartures = async () => {
    setLoading(true);
    try {
      const [depRes, pkgRes] = await Promise.all([
        api.admin.getDepartures(),
        api.admin.getPackages({ per_page: 100 }),
      ]);
      setDepartures(depRes.data || []);
      setPackages(pkgRes.data || []);
    } catch (err) {
      console.error('Error fetching departures:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartures();
  }, []);

  const openCreateModal = () => {
    setEditingDep(null);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 7);
    const dateStr = tomorrow.toISOString().split('T')[0];

    const deadline = new Date(tomorrow);
    deadline.setDate(deadline.getDate() - 2);
    const deadlineStr = deadline.toISOString().slice(0, 16);

    const defaultPkg = packages[0];

    setFormData({
      tour_package_id: defaultPkg?.id || '',
      departure_date: dateStr,
      booking_deadline: deadlineStr,
      price_per_person: defaultPkg?.base_price || 2000000,
      capacity: 15,
      status: 'open',
    });
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (dep) => {
    setEditingDep(dep);
    setFormData({
      tour_package_id: dep.tour_package_id,
      departure_date: dep.departure_date ? dep.departure_date.split('T')[0] : '',
      booking_deadline: dep.booking_deadline ? dep.booking_deadline.slice(0, 16) : '',
      price_per_person: dep.price_per_person,
      capacity: dep.capacity,
      status: dep.status,
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handlePackageSelect = (pkgId) => {
    const selected = packages.find((p) => p.id === Number(pkgId));
    setFormData((prev) => ({
      ...prev,
      tour_package_id: pkgId,
      price_per_person: selected?.base_price || prev.price_per_person,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      tour_package_id: Number(formData.tour_package_id),
      departure_date: formData.departure_date,
      booking_deadline: formData.booking_deadline,
      price_per_person: Number(formData.price_per_person),
      capacity: Number(formData.capacity),
      status: formData.status,
    };

    try {
      if (editingDep) {
        await api.admin.updateDeparture(editingDep.id, payload);
      } else {
        await api.admin.createDeparture(payload);
      }
      setIsModalOpen(false);
      fetchDepartures();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan jadwal keberangkatan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Apakah Anda yakin ingin menghapus jadwal ini?')) return;
    try {
      const res = await api.admin.deleteDeparture(id);
      alert(res.message);
      fetchDepartures();
    } catch (err) {
      alert(err.message || 'Gagal menghapus jadwal keberangkatan.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Jadwal & Manajemen Kuota</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Atur tanggal keberangkatan, harga per batch, kapasitas kursi, dan pantau keterisian kuota secara real-time.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm self-start"
        >
          <Plus className="w-4 h-4" />
          Buka Jadwal Baru
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-400 uppercase text-[10px] font-bold">
                <th className="py-3.5 px-4">Paket Wisata</th>
                <th className="py-3.5 px-4">Tanggal Berangkat</th>
                <th className="py-3.5 px-4">Batas Booking</th>
                <th className="py-3.5 px-4">Harga / Orang</th>
                <th className="py-3.5 px-4">Kapasitas</th>
                <th className="py-3.5 px-4">Terisi</th>
                <th className="py-3.5 px-4">Sisa Kuota</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Memuat jadwal keberangkatan...
                  </td>
                </tr>
              ) : departures.length > 0 ? (
                departures.map((dep) => (
                  <tr key={dep.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900 leading-tight">
                        {dep.tour_package?.name || '-'}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {dep.tour_package?.destination?.name}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {formatDate(dep.departure_date)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                      {formatDate(dep.booking_deadline)}
                    </td>
                    <td className="py-3.5 px-4 font-black text-emerald-700">
                      {formatRupiah(dep.price_per_person)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {dep.capacity} Kursi
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {dep.booked_seats || 0} Kursi
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                          dep.remaining_seats <= 2
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {dep.remaining_seats} Kursi
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          dep.status === 'open'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : dep.status === 'closed'
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {dep.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(dep)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-emerald-700 hover:bg-slate-50"
                          title="Edit Jadwal"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(dep.id)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-600 hover:bg-rose-50"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Belum ada jadwal keberangkatan yang dibuat.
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
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 border border-slate-100 shadow-sm text-left">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">
                {editingDep ? 'Edit Jadwal Keberangkatan' : 'Buka Jadwal Keberangkatan Baru'}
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

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Paket Wisata</label>
                <select
                  value={formData.tour_package_id}
                  onChange={(e) => handlePackageSelect(e.target.value)}
                  required
                  disabled={!!editingDep}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500 disabled:bg-slate-100"
                >
                  <option value="">Pilih Paket Wisata</option>
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tanggal Keberangkatan</label>
                  <input
                    type="date"
                    required
                    value={formData.departure_date}
                    onChange={(e) => setFormData({ ...formData, departure_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Batas Waktu Booking</label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.booking_deadline}
                    onChange={(e) => setFormData({ ...formData, booking_deadline: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Harga / Peserta (Rp)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formData.price_per_person}
                    onChange={(e) => setFormData({ ...formData, price_per_person: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kapasitas Kursi (Kuota Total)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Status Jadwal</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                >
                  <option value="open">Open (Menerima Reservasi)</option>
                  <option value="closed">Closed (Ditutup Sementara)</option>
                  <option value="cancelled">Cancelled (Dibatalkan)</option>
                </select>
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
                  {saving ? 'Menyimpan...' : 'Simpan Jadwal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
