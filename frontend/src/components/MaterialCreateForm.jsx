import { useEffect, useState } from 'react';
import http from '../api/http';

export default function MaterialCreateForm({ groups, onRefresh }) {
  const [form, setForm] = useState({ materialGroupId: '', materialCode: '', name: '', colorCode: '#cccccc', priceAdjustment: 0, sortOrder: 99 });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (groups[0] && !form.materialGroupId) {
      setForm((prev) => ({ ...prev, materialGroupId: groups[0].id }));
    }
  }, [groups, form.materialGroupId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([key, value]) => fd.append(key, value));
    if (file) fd.append('image', file);
    setLoading(true);
    try {
      await http.post('/api/admin/materials', fd);
      setForm({ materialGroupId: groups[0]?.id || '', materialCode: '', name: '', colorCode: '#cccccc', priceAdjustment: 0, sortOrder: 99 });
      setFile(null);
      onRefresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h3>Add Material</h3>
      <p className="panel-help">Create upholstery or wood options that the client will see dynamically.</p>
      <div className="form-stack">
        <label>
          <span>Material Group</span>
          <select value={form.materialGroupId} onChange={(e) => setForm({ ...form, materialGroupId: e.target.value })}>
            {groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
          </select>
        </label>
        <div className="grid-2">
          <label>
            <span>Material Code</span>
            <input placeholder="brown-leather" value={form.materialCode} onChange={(e) => setForm({ ...form, materialCode: e.target.value })} required />
          </label>
          <label>
            <span>Material Name</span>
            <input placeholder="Brown Leather" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>
            <span>Color</span>
            <input type="color" value={form.colorCode} onChange={(e) => setForm({ ...form, colorCode: e.target.value })} />
          </label>
          <label>
            <span>Price Adjustment</span>
            <input type="number" placeholder="99" value={form.priceAdjustment} onChange={(e) => setForm({ ...form, priceAdjustment: e.target.value })} />
          </label>
          <label>
            <span>Sort Order</span>
            <input type="number" placeholder="1" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} />
          </label>
          <label>
            <span>Swatch Image</span>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </label>
        </div>
      </div>
      <button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Create Material'}</button>
    </form>
  );
}
