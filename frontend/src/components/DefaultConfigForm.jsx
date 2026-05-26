import { useState } from 'react';
import http from '../api/http';

export default function DefaultConfigForm({ productId, parts, materials, onRefresh }) {
  const [partId, setPartId] = useState(parts[0]?.id || '');
  const [materialId, setMaterialId] = useState(materials[0]?.id || '');

  const submit = async (e) => {
    e.preventDefault();
    await http.post('/api/admin/default-configs', { productId, partId, materialId });
    onRefresh();
  };

  return (
    <form className="panel" onSubmit={submit}>                                                                                                                                                                                                                                                                                        
      <h3>Set Default Material</h3>
      <div className="grid-2">
        <select value={partId} onChange={(e) => setPartId(e.target.value)}>
          {parts.map((part) => <option key={part.id} value={part.id}>{part.name}</option>)}
        </select>
        <select value={materialId} onChange={(e) => setMaterialId(e.target.value)}>
          {materials.map((material) => <option key={material.id} value={material.id}>{material.name}</option>)}
        </select>
      </div>
      <button type="submit">Save Default</button>
    </form>
  );
}
