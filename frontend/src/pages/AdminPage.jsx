import { useEffect, useMemo, useState } from 'react';
import http from '../api/http';
import ProductCreateForm from '../components/ProductCreateForm';
import PartGlbUploadCard from '../components/PartGlbUploadCard';
import MaterialCreateForm from '../components/MaterialCreateForm';
import AssignMaterialForm from '../components/AssignMaterialForm';
import DefaultConfigForm from '../components/DefaultConfigForm';

export default function AdminPage() {
  const [data, setData] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  const load = async (productId = selectedProductId) => {
    const res = await http.get('/api/admin/dashboard', { params: productId ? { productId } : {} });
    setData(res.data);
    if (!productId && !selectedProductId && res.data.selectedProduct) {
      setSelectedProductId(String(res.data.selectedProduct.id));
    }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (selectedProductId) load(selectedProductId);
  }, [selectedProductId]);

  const allParts = useMemo(() => data?.selectedProduct?.categories?.flatMap((c) => c.parts || []) || [], [data]);
  const allMaterials = useMemo(() => data?.materialGroups?.flatMap((g) => g.materials || []) || [], [data]);

  if (!data) return <div className="page"><p>Loading admin dashboard...</p></div>;

  const selectedProduct = data.selectedProduct;
  const hasProducts = (data.products || []).length > 0;

  return (
    <div className="page">
      <div className="hero-panel hero-panel--split">
        <div>
          <h2>Admin Panel</h2>
          <p>Create products in a popup, upload one GLB per part, assign materials, and preview the real project flow.</p>
        </div>
        <div className="hero-panel__tips">
          <strong>Best workflow</strong>
          <span>1. Create product</span>
          <span>2. Upload GLB parts</span>
          <span>3. Assign materials and defaults</span>
        </div>
      </div>

      <div className="layout-admin">
        <div>
          <section className="panel panel--toolbar">
            <div>
              <h3>Products</h3>
              <p className="panel-help">No fake default product. Only real products created by admin are listed here.</p>
            </div>
            <div className="toolbar-actions">
              <div className="toolbar-select-wrap">
                <select value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)} disabled={!hasProducts}>
                  {!hasProducts ? (
                    <option value="">No product yet</option>
                  ) : (
                    <>
                      <option value="">Select product</option>
                      {(data.products || []).map((product) => (
                        <option key={product.id} value={product.id}>{product.name} ({product.status})</option>
                      ))}
                    </>
                  )}
                </select>
              </div>
              <button type="button" onClick={() => setIsCreateOpen(true)}>+ Add Product</button>
            </div>
          </section>

          {!hasProducts && (
            <section className="panel panel--empty">
              <h3>No product created yet</h3>
              <p>Create your first sofa product from the popup. After that, upload GLB parts and assign materials.</p>
              <button type="button" onClick={() => setIsCreateOpen(true)}>Create First Product</button>
            </section>
          )}

          {selectedProduct && (
            <section className="panel">
              <div className="section-heading">
                <div>
                  <h3>Editing: {selectedProduct.name}</h3>
                  <p className="panel-help">Slug: {selectedProduct.slug} | Base price: ${Number(selectedProduct.basePrice || 0).toFixed(2)} | Status: {selectedProduct.status}</p>
                </div>
                <div className="status-chip">{selectedProduct.status}</div>
              </div>
              <div className="admin-grid">
                {(selectedProduct.categories || []).flatMap((category) => (category.parts || []).map((part) => (
                  <PartGlbUploadCard key={part.id} part={part} apiBase={apiBase} onRefresh={() => load(selectedProduct.id)} />
                )))}
              </div>
            </section>
          )}
        </div>

        <div className="sidebar-stack">
          <MaterialCreateForm groups={data.materialGroups} onRefresh={() => load(selectedProduct?.id)} />
          {selectedProduct ? (
            <>
              <AssignMaterialForm parts={allParts} materials={allMaterials} onRefresh={() => load(selectedProduct.id)} />
              <DefaultConfigForm productId={selectedProduct.id} parts={allParts} materials={allMaterials} onRefresh={() => load(selectedProduct.id)} />
              <section className="panel">
                <h3>Recommended GLB part pack</h3>
                <ul>
                  <li>base.glb</li>
                  <li>seat.glb</li>
                  <li>back_high.glb</li>
                  <li>arm_left_curved.glb</li>
                  <li>arm_right_curved.glb</li>
                  <li>leg_wood.glb</li>
                </ul>
              </section>
            </>
          ) : (
            <section className="panel panel--empty panel--compact">
              <h3>Waiting for first product</h3>
              <p>Once you create a product, GLB upload cards, material assignment, and default configuration will appear here.</p>
            </section>
          )}
        </div>
      </div>

      <ProductCreateForm
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={(product) => {
          if (product?.id) setSelectedProductId(String(product.id));
          load(product?.id ? String(product.id) : '');
        }}
      />
    </div>
  );
}
