import { useState } from 'react';
import http from '../api/http';

export default function AdminPartUploadCard({ part, onRefresh, apiBase }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const imageSrc = `${apiBase}${part.imageUrl || part.defaultImageUrl}`;

  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setLoading(true);
    try {
      await http.post(`/api/admin/parts/${part.id}/image`, formData);
      alert(`${part.name} image uploaded successfully.`);
      setFile(null);
      await onRefresh();
    } catch (error) {
      alert(error?.response?.data?.message || 'Part image upload failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-card">
      <div>
        <h4>{part.name}</h4>
        <p>{part.imageUrl ? 'Custom uploaded image' : 'Using default fallback image'}</p>
      </div>
      <img src={imageSrc} alt={part.name} className="admin-card__preview" />
      <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <button onClick={handleUpload} disabled={!file || loading}>{loading ? 'Uploading...' : `Upload ${part.name} Image`}</button>
    </div>
  );
}