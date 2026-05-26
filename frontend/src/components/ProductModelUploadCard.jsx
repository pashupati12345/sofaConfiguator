import { useState } from 'react';
import http from '../api/http';

export default function ProductModelUploadCard({ product, onRefresh, apiBase }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append('model', file);
    setLoading(true);
    try {
      await http.post(`/api/admin/product/${product.id}/model`, formData);
      alert('3D model uploaded successfully.');
      setFile(null);
      await onRefresh();
    } catch (error) {
      alert(error?.response?.data?.message || 'Model upload failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="panel">
      <h3>3D Product Model</h3>
      <p className="panel-help">Upload a .glb or .gltf file. The client page will render the latest uploaded model.</p>
      <div className="admin-card">
        <div>
          <strong>Current model</strong>
          <p className="panel-help">{product.modelUrl ? `${apiBase}${product.modelUrl}` : 'No model uploaded yet'}</p>
        </div>
        <input type="file" accept=".glb,.gltf,model/gltf-binary,model/gltf+json" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button onClick={handleUpload} disabled={!file || loading}>{loading ? 'Uploading model...' : 'Upload 3D Model'}</button>
      </div>
    </section>
  );
}