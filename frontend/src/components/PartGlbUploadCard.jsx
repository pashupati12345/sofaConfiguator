import { useMemo, useState } from 'react';
import http from '../api/http';

function getFileNameFromUrl(url) {
  if (!url) return '';
  return url.split('/').pop();
}

export default function PartGlbUploadCard({ part, apiBase, onRefresh }) {
  const [glbFile, setGlbFile] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [form, setForm] = useState({
    positionX: part.positionX || 0,
    positionY: part.positionY || 0,
    positionZ: part.positionZ || 0,
    rotationX: part.rotationX || 0,
    rotationY: part.rotationY || 0,
    rotationZ: part.rotationZ || 0,
    scaleX: part.scaleX || 1,
    scaleY: part.scaleY || 1,
    scaleZ: part.scaleZ || 1,
  });
  const [loading, setLoading] = useState(false);

  const previewUrl = useMemo(() => {
    if (!part.previewImageUrl) return '';
    if (/^https?:\/\//i.test(part.previewImageUrl)) return part.previewImageUrl;
    return `${apiBase}${part.previewImageUrl}`;
  }, [apiBase, part.previewImageUrl]);

  const uploadModel = async () => {
    if (!glbFile) return;
    const fd = new FormData();
    fd.append('model', glbFile);
    setLoading(true);
    try {
      await http.post(`/api/admin/parts/${part.id}/model`, fd);
      setGlbFile(null);
      await onRefresh();
    } catch (error) {
      alert(error?.response?.data?.message || 'GLB upload failed');
    } finally { setLoading(false); }
  };

  const uploadPreview = async () => {
    if (!imageFile) return;
    const fd = new FormData();
    fd.append('image', imageFile);
    setLoading(true);
    try {
      await http.post(`/api/admin/parts/${part.id}/preview-image`, fd);
      setImageFile(null);
      await onRefresh();
    } catch (error) {
      alert(error?.response?.data?.message || 'Preview upload failed');
    } finally { setLoading(false); }
  };

  const saveTransform = async () => {
    setLoading(true);
    try {
      await http.put(`/api/admin/parts/${part.id}/transform`, form);
      await onRefresh();
    } catch (error) {
      alert(error?.response?.data?.message || 'Transform save failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="admin-card">
      <div>
        <h4>{part.name}</h4>
        <p>{part.glbUrl ? 'GLB uploaded' : 'Upload part GLB'}</p>
      </div>

      <div className="panel-help">
        {part.glbUrl ? (
          <div style={{ display: 'grid', gap: 4 }}>
            <strong>File:</strong>
            <span>{getFileNameFromUrl(part.glbUrl)}</span>
          </div>
        ) : 'No GLB yet'}
      </div>

      {previewUrl && <img src={previewUrl} alt={part.name} className="admin-card__preview" />}

      <label><span>Part GLB</span><input type="file" accept=".glb,.gltf" onChange={(e) => setGlbFile(e.target.files?.[0] || null)} /></label>
      <button onClick={uploadModel} disabled={!glbFile || loading}>{loading ? 'Uploading...' : `Upload ${part.name} GLB`}</button>

      <label><span>Preview Image</span><input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} /></label>
      <button onClick={uploadPreview} disabled={!imageFile || loading}>{loading ? 'Uploading...' : `Upload ${part.name} Preview`}</button>

      <div className="grid-2">
        {Object.keys(form).map((key) => (
          <label key={key}><span>{key}</span><input type="number" step="0.01" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>
        ))}
      </div>
      <button onClick={saveTransform} disabled={loading}>Save Transform</button>
    </div>
  );
}
