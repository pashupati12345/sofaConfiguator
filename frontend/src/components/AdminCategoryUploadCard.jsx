import { useState } from 'react';
import http from '../api/http';

export default function AdminCategoryUploadCard({ category, onRefresh, apiBase }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const imageSrc = `${apiBase}${category.imageUrl || category.defaultImageUrl}`;

  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setLoading(true);
    try {
      await http.post(`/api/admin/categories/${category.id}/image`, formData);
      alert(`${category.title} image uploaded successfully.`);
      setFile(null);
      await onRefresh();
    } catch (error) {
      alert(error?.response?.data?.message || 'Category image upload failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-card">
      <div>
        <h4>{category.title}</h4>
        <p>{category.imageUrl ? 'Custom uploaded image' : 'Using default fallback image'}</p>
      </div>
      <img src={imageSrc} alt={category.title} className="admin-card__preview" />
      <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <button onClick={handleUpload} disabled={!file || loading}>{loading ? 'Uploading...' : `Upload ${category.title} Image`}</button>
    </div>
  );
}