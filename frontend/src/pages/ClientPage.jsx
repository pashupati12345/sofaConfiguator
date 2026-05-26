import { useEffect, useMemo, useState } from 'react';
import http from '../api/http';
import Product3DScene from '../components/Product3DScene';
import ConfigOptionField from '../components/ConfigOptionField';
import {
  sizeOptions,
  dimensionOptions,
  baseDesignOptions,
  armDesignOptions,
  backDesignOptions,
  legDesignOptions,
  legColorOptions,
  zoneAFabricOptions,
  zoneBFabricOptions,
  textureOptionsA,
  textureOptionsB,
} from '../constants/configuratorFields';

export default function ClientPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selectedPartId, setSelectedPartId] = useState(null);
  const [selectedMaterials, setSelectedMaterials] = useState({});
  const [viewMode, setViewMode] = useState('full');
  const [saving, setSaving] = useState(false);

  const [selectedConfig, setSelectedConfig] = useState({
    size: '01-S',
    dimensions: 'compact',
    baseDesign: 'base-a',
    armDesign: 'curved',
    backDesign: 'back-high',
    legDesign: null,
    legColor: 'golden',
    zoneAFabric: 'U01.02',
    textureA: 'T-04',
    zoneBFabric: 'U01.01',
    textureB: 'T-01',
    quantity: 1,
  });

  const loadConfigurator = async () => {
    try {
      setError('');
      const res = await http.get('/api/client/configurator');
      const payload = res.data;

      console.log('[ClientPage] /api/client/configurator payload =>', payload);
      console.log('[ClientPage] payload.categories =>', payload?.categories);

      setData(payload);

      const defaults = {};
      (payload.defaultConfigs || []).forEach((row) => {
        defaults[row.partId] = row.material;
      });

      setSelectedMaterials(defaults);

      const firstPart = payload.categories?.[0]?.parts?.[0];
      setSelectedPartId(firstPart?.id || null);
    } catch (err) {
      console.error('[ClientPage] loadConfigurator failed =>', err);
      setError(err?.response?.data?.message || 'Failed to load configurator');
    }
    
  };

  useEffect(() => {
    loadConfigurator();
  }, []);

  const allParts = useMemo(
    () =>
      (data?.categories || []).flatMap((category) =>
        (category.parts || []).map((part) => ({
          ...part,
          categoryTitle: category.title,
        }))
      ),
    [data]
  );

  const selectedPart = useMemo(
    () => allParts.find((part) => String(part.id) === String(selectedPartId)),
    [allParts, selectedPartId]
  );

  const selectedMaterialCards = selectedPart?.materials || [];
  const activeMaterial = selectedMaterials[selectedPartId];

  const handlePartClick = (part) => {
    setSelectedPartId(part.id);
    setViewMode('part-only');
  };

  const handleFullView = () => setViewMode('full');
  const handleFocusView = () => setViewMode('focus');
  const handlePartOnlyView = () => setViewMode('part-only');

  const handleSelectMaterial = (material) => {
    if (!selectedPart) return;
    setSelectedMaterials((prev) => ({
      ...prev,
      [selectedPart.id]: material,
    }));
  };

  const handleFieldChange = (fieldKey, value) => {
    console.log('[ClientPage] handleFieldChange =>', { fieldKey, value });

    setSelectedConfig((prev) => ({
      ...prev,
      [fieldKey]: value,
    }));
  };

  // ARM
  const selectedArmDesignOption = useMemo(
    () => armDesignOptions.find((opt) => opt.value === selectedConfig.armDesign),
    [selectedConfig.armDesign]
  );

  const armGlbUrl = selectedArmDesignOption?.glb || null;

  // LEG
  const selectedLegDesignOption = useMemo(
    () => legDesignOptions.find((opt) => opt.value === selectedConfig.legDesign),
    [selectedConfig.legDesign]
  );

  const legGlbUrl = selectedLegDesignOption?.glb || null;

  const selectedLegColorOption = useMemo(
    () => legColorOptions.find((opt) => opt.value === selectedConfig.legColor),
    [selectedConfig.legColor]
  );

  const legColorHex = selectedLegColorOption?.color || null;

  // FABRIC
  const selectedZoneAFabricOption = useMemo(
    () => zoneAFabricOptions.find((opt) => opt.value === selectedConfig.zoneAFabric),
    [selectedConfig.zoneAFabric]
  );

  const fabricImageUrl = selectedZoneAFabricOption?.image || null;

  // IMPORTANT DEBUG: see every part coming from API
  useEffect(() => {
    console.log(
      '[ClientPage] allParts =>',
      allParts.map((p) => ({
        id: p.id,
        name: p.name,
        categoryTitle: p.categoryTitle,
        glbUrl: p.glbUrl,
      }))
    );

    const armPartsOnly = allParts.filter((p) => {
      const text = `${p.categoryTitle || ''} ${p.name || ''}`.toLowerCase();
      return text.includes('arm');
    });

    console.log('[ClientPage] armPartsOnly =>', armPartsOnly);

    const partsWithoutGlb = allParts.filter((p) => !p.glbUrl);
    console.log('[ClientPage] partsWithoutGlb =>', partsWithoutGlb);
  }, [allParts]);

  useEffect(() => {
    console.log('[ClientPage] selectedConfig =>', selectedConfig);
    console.log('[ClientPage] selectedArmDesignOption =>', selectedArmDesignOption);
    console.log('[ClientPage] armGlbUrl =>', armGlbUrl);
    console.log('[ClientPage] legGlbUrl =>', legGlbUrl);
    console.log('[ClientPage] fabricImageUrl =>', fabricImageUrl);
    console.log(
      '[ClientPage] arm parts found =>',
      allParts
        .filter((part) => {
          const text = `${part?.categoryTitle || ''} ${part?.name || ''}`.toLowerCase();
          return text.includes('arm');
        })
        .map((part) => ({
          id: part.id,
          name: part.name,
          categoryTitle: part.categoryTitle,
          glbUrl: part.glbUrl,
        }))
    );
  }, [
    selectedConfig,
    selectedArmDesignOption,
    armGlbUrl,
    legGlbUrl,
    fabricImageUrl,
    allParts,
  ]);

  const extraDropdownPrice = useMemo(() => {
    const lookupSets = [
      sizeOptions,
      dimensionOptions,
      baseDesignOptions,
      armDesignOptions,
      backDesignOptions,
      legDesignOptions,
      legColorOptions,
      zoneAFabricOptions,
      textureOptionsA,
      zoneBFabricOptions,
      textureOptionsB,
    ];

    const selectedValues = [
      selectedConfig.size,
      selectedConfig.dimensions,
      selectedConfig.baseDesign,
      selectedConfig.armDesign,
      selectedConfig.backDesign,
      selectedConfig.legDesign,
      selectedConfig.legColor,
      selectedConfig.zoneAFabric,
      selectedConfig.textureA,
      selectedConfig.zoneBFabric,
      selectedConfig.textureB,
    ];

    return selectedValues.reduce((sum, value, index) => {
      const option = lookupSets[index].find((item) => item.value === value);
      return sum + Number(option?.price || 0);
    }, 0);
  }, [selectedConfig]);

  const swatchPrice = useMemo(() => {
    return Object.values(selectedMaterials).reduce(
      (sum, material) => sum + Number(material?.priceAdjustment || 0),
      0
    );
  }, [selectedMaterials]);

  const basePrice = Number(data?.product?.basePrice || 0);

  const unitPrice = useMemo(() => {
    return basePrice + extraDropdownPrice + swatchPrice;
  }, [basePrice, extraDropdownPrice, swatchPrice]);

  const totalPrice = useMemo(() => {
    return unitPrice * Number(selectedConfig.quantity || 1);
  }, [unitPrice, selectedConfig.quantity]);

  const generatedCode = useMemo(() => {
    return [
      data?.product?.name || 'Sofa',
      selectedConfig.size,
      selectedConfig.armDesign || 'no-arm',
      selectedConfig.legDesign || 'no-leg',
      selectedConfig.legColor,
      selectedConfig.zoneAFabric,
      selectedConfig.textureA,
      selectedConfig.zoneBFabric,
      selectedConfig.textureB,
    ].join('_');
  }, [data, selectedConfig]);

  const saveSelection = async () => {
    if (!data) return;

    setSaving(true);
    try {
      await http.post('/api/client/save-selection', {
        productId: data.product.id,
        sessionToken: `session-${Date.now()}`,
        totalPrice,
        generatedCode,
        quantity: Number(selectedConfig.quantity || 1),
        config: selectedConfig,
        selections: Object.entries(selectedMaterials)
          .filter(([, m]) => m?.id)
          .map(([partId, material]) => ({
            partId: Number(partId),
            materialId: material.id,
            priceSnapshot: material.priceAdjustment,
          })),
      });

      alert('Selection saved successfully.');
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to save selection.');
    } finally {
      setSaving(false);
    }
  };

  if (error) {
    return (
      <div className="page">
        <div className="panel">
          <h3>Client page error</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page">
        <p>Loading configurator...</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="hero-panel hero-panel--split">
        <div>
          <h2>{data.product.name}</h2>
          <p>{data.product.description}</p>
        </div>
        <div className="hero-panel__tips">
          <strong>Real GLB configurator</strong>
          <span>Drag to rotate</span>
          <span>Mouse wheel to zoom</span>
          <span>Each uploaded GLB = one real part</span>
        </div>
      </div>

      <div className="client-layout client-layout--scene">
        <aside className="left-panel left-panel--sticky left-panel--configurator">
          <h3>Configurator</h3>

          <div className="config-grid">
            <ConfigOptionField
              label="Size"
              type="image"
              options={sizeOptions}
              value={selectedConfig.size}
              onChange={(value) => handleFieldChange('size', value)}
            />

            <ConfigOptionField
              label="Dimensions"
              type="image"
              options={dimensionOptions}
              value={selectedConfig.dimensions}
              onChange={(value) => handleFieldChange('dimensions', value)}
            />

            <ConfigOptionField
              label="Base Design"
              type="image"
              options={baseDesignOptions}
              value={selectedConfig.baseDesign}
              onChange={(value) => handleFieldChange('baseDesign', value)}
            />

            <ConfigOptionField
              label="Arm Design"
              type="image"
              options={armDesignOptions}
              value={selectedConfig.armDesign}
              onChange={(value) => handleFieldChange('armDesign', value)}
            />

            <ConfigOptionField
              label="Back Design"
              type="image"
              options={backDesignOptions}
              value={selectedConfig.backDesign}
              onChange={(value) => handleFieldChange('backDesign', value)}
            />

            <ConfigOptionField
              label="Leg Design"
              type="image"
              options={legDesignOptions}
              value={selectedConfig.legDesign}
              onChange={(value) => handleFieldChange('legDesign', value)}
            />

            <ConfigOptionField
              label="Leg Color"
              type="color"
              options={legColorOptions}
              value={selectedConfig.legColor}
              onChange={(value) => handleFieldChange('legColor', value)}
            />

            <ConfigOptionField
              label="Zone A Fabric"
              type="fabric"
              options={zoneAFabricOptions}
              value={selectedConfig.zoneAFabric}
              onChange={(value) => handleFieldChange('zoneAFabric', value)}
            />

            <ConfigOptionField
              label="Texture A"
              type="texture"
              options={textureOptionsA}
              value={selectedConfig.textureA}
              onChange={(value) => handleFieldChange('textureA', value)}
            />

            <ConfigOptionField
              label="Zone B Fabric"
              type="fabric"
              options={zoneBFabricOptions}
              value={selectedConfig.zoneBFabric}
              onChange={(value) => handleFieldChange('zoneBFabric', value)}
            />

            <ConfigOptionField
              label="Texture B"
              type="texture"
              options={textureOptionsB}
              value={selectedConfig.textureB}
              onChange={(value) => handleFieldChange('textureB', value)}
            />
          </div>

          <div className="part-group">
            <h4>Parts</h4>

            {(data.categories || []).map((category) => (
              <div key={category.id} className="part-group">
                <h4>{category.title}</h4>

                {(category.parts || []).map((part) => (
                  <button
                    key={part.id}
                    className={`part-btn ${selectedPartId === part.id ? 'active' : ''}`}
                    onClick={() => handlePartClick(part)}
                  >
                    {part.name}
                  </button>
                ))}
              </div>
            ))}
          </div>

          <div className="part-group">
            <h4>View Mode</h4>
            <div className="view-switcher view-switcher--grid">
              <button
                className={viewMode === 'full' ? 'active' : ''}
                onClick={handleFullView}
              >
                Full
              </button>

              <button
                className={viewMode === 'focus' ? 'active' : ''}
                onClick={handleFocusView}
              >
                Focus
              </button>

              <button
                className={viewMode === 'part-only' ? 'active' : ''}
                onClick={handlePartOnlyView}
              >
                Part Only
              </button>
            </div>
          </div>

          {selectedPart && (
            <div className="part-group">
              <h4>Swatches</h4>
              <div className="material-grid material-grid--three">
                {selectedMaterialCards.map((material) => {
                  const active = selectedMaterials[selectedPart.id]?.id === material.id;

                  return (
                    <button
                      key={material.id}
                      className={`material-card ${active ? 'active' : ''}`}
                      onClick={() => handleSelectMaterial(material)}
                    >
                      <div
                        style={{
                          width: '100%',
                          height: 90,
                          borderRadius: 12,
                          background: material.colorCode,
                          marginBottom: 8,
                        }}
                      />
                      <span>{material.name}</span>
                      <small>+ ${Number(material.priceAdjustment).toFixed(2)}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="summary-box">
            <div className="summary-box__row summary-box__full">
              <label>Generated Code</label>
              <input value={generatedCode} readOnly />
            </div>

            <div className="summary-box__row">
              <label>Quantity</label>
              <input
                type="number"
                min="1"
                value={selectedConfig.quantity}
                onChange={(e) =>
                  handleFieldChange('quantity', Math.max(1, Number(e.target.value || 1)))
                }
              />
            </div>

            <div className="summary-box__row">
              <label>MRP</label>
              <input value={unitPrice.toFixed(2)} readOnly />
            </div>

            <div className="total-box">
              <div>
                <span>Total</span>
                <strong>${totalPrice.toFixed(2)}</strong>
              </div>

              <button onClick={saveSelection} disabled={saving}>
                {saving ? 'Saving...' : 'Save / Add To Cart'}
              </button>
            </div>
          </div>
        </aside>

        <section className="preview-panel preview-panel--canvas">
          <div className="preview-box preview-box--canvas preview-box--reference">
            <Product3DScene
              parts={allParts}
              selectedPartId={selectedPartId}
              selectedMaterials={selectedMaterials}
              viewMode={viewMode}
              onSelectPart={setSelectedPartId}
              armGlbUrl={armGlbUrl}
              legGlbUrl={legGlbUrl}
              legColorHex={legColorHex}
              fabricImageUrl={fabricImageUrl}
            />

            <div className="preview-meta preview-meta--footer">
              <div>
                <div className="preview-meta__label">Selected Part</div>
                <div className="preview-meta__value">{selectedPart?.name || 'None'}</div>
              </div>

              <div>
                <div className="preview-meta__label">Material</div>
                <div className="preview-meta__value">{activeMaterial?.name || 'None'}</div>
              </div>

              <div>
                <div className="preview-meta__label">Arm Design</div>
                <div className="preview-meta__value">
                  {selectedArmDesignOption?.label || 'None'}
                </div>
              </div>

              <div>
                <div className="preview-meta__label">Leg Design</div>
                <div className="preview-meta__value">
                  {selectedLegDesignOption?.label || 'None'}
                </div>
              </div>

              <div>
                <div className="preview-meta__label">Leg Color</div>
                <div
                  className="preview-meta__value"
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  {legColorHex && (
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        background: legColorHex,
                        display: 'inline-block',
                        border: '1px solid rgba(255,255,255,0.3)',
                      }}
                    />
                  )}
                  {selectedLegColorOption?.label || 'None'}
                </div>
              </div>

              <div>
                <div className="preview-meta__label">Mode</div>
                <div className="preview-meta__value">
                  {viewMode === 'part-only'
                    ? 'Part Only'
                    : viewMode === 'focus'
                    ? 'Focus'
                    : 'Full'}
                </div>
              </div>

              <div>
                <div className="preview-meta__label">Type</div>
                <div className="preview-meta__value">GLB Parts</div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}