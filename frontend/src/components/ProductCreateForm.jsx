import { useEffect, useState } from 'react';
import http from '../api/http';

export default function ProductCreateForm({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', description: '', basePrice: 0, status: 'draft' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm({ name: '', description: '', basePrice: 0, status: 'draft' });
      setLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await http.post('/api/admin/products', form);
      onCreated?.(res.data?.data);
      onClose?.();
    } catch (error) {
      alert(error?.response?.data?.message || 'Failed to create product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-card__header">
          <div>
            <h3>Create Product</h3>
            <p className="panel-help">Create the sofa first, then upload GLB parts, assign materials, and set defaults.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>×</button>
        </div>

        <form className="form-stack" onSubmit={submit}>
          <label>
            <span>Product Name</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Luxury 3 Seater" required />
          </label>

          <label>
            <span>Description</span>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short product description" rows={4} />
          </label>

          <div className="grid-2">
            <label>
              <span>Base Price</span>
              <input type="number" min="0" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: e.target.value })} />
            </label>
            <label>
              <span>Status</span>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </label>
          </div>

          <div className="modal-card__actions">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Product'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
