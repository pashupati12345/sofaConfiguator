const slugify = require('slugify');
const db = require('../models');
const { Product, Category, Part, MaterialGroup, Material, PartMaterial, DefaultConfig } = db;

const PART_TEMPLATES = [
  {
    title: 'Main Body', code: 'main_body', parts: [
      ['base', 'Base'], ['seat', 'Seat'], ['back_high', 'Back High'], ['arm_left_curved', 'Arm Left Curved'], ['arm_right_curved', 'Arm Right Curved'],
    ],
  },
  {
    title: 'Legs', code: 'legs', parts: [
      ['leg_wood', 'Leg Wood'],
    ],
  },
];

async function ensureProductStructure(product) {
  const existingCategories = await Category.findAll({ where: { productId: product.id } });
  if (existingCategories.length) return;

  for (const [catIdx, cat] of PART_TEMPLATES.entries()) {
    const createdCategory = await Category.create({
      productId: product.id,
      title: cat.title,
      code: cat.code,
      sortOrder: catIdx + 1,
      status: 'active',
    });

    for (const [partIdx, [partKey, name]] of cat.parts.entries()) {
      await Part.create({
        productId: product.id,
        categoryId: createdCategory.id,
        partKey,
        name,
        sortOrder: partIdx + 1,
        status: 'active',
        defaultImageUrl: null,
      });
    }
  }
}

async function getSelectedProduct(productId) {
  let product = null;
  if (productId) product = await Product.findByPk(productId);
  if (!product) product = await Product.findOne({ order: [['id', 'ASC']] });
  if (!product) return null;
  await ensureProductStructure(product);

  return Product.findByPk(product.id, {
    include: [
      {
        model: Category,
        as: 'categories',
        include: [{ model: Part, as: 'parts' }],
      },
      {
        model: DefaultConfig,
        as: 'defaultConfigs',
        include: [
          { model: Part, as: 'part' },
          { model: Material, as: 'material' },
        ],
      },
    ],
    order: [
      [{ model: Category, as: 'categories' }, 'sortOrder', 'ASC'],
      [{ model: Category, as: 'categories' }, { model: Part, as: 'parts' }, 'sortOrder', 'ASC'],
    ],
  });
}

exports.getAdminDashboard = async (req, res, next) => {
  try {
    const selectedProduct = await getSelectedProduct(req.query.productId);
    const products = await Product.findAll({ order: [['id', 'DESC']] });
    const materialGroups = await MaterialGroup.findAll({
      include: [{ model: Material, as: 'materials' }],
      order: [['sortOrder', 'ASC'], [{ model: Material, as: 'materials' }, 'sortOrder', 'ASC']],
    });
    res.json({ products, selectedProduct, materialGroups, partTemplates: PART_TEMPLATES });
  } catch (error) {
    next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const { name, description, basePrice, status } = req.body;
    const product = await Product.create({
      name,
      slug: slugify(name, { lower: true, strict: true }),
      description,
      basePrice: Number(basePrice || 0),
      status: status || 'draft',
    });
    await ensureProductStructure(product);
    res.status(201).json({ message: 'Product created', data: product });
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const { name, description, basePrice, status } = req.body;
    product.name = name ?? product.name;
    product.slug = name ? slugify(name, { lower: true, strict: true }) : product.slug;
    product.description = description ?? product.description;
    product.basePrice = basePrice !== undefined ? Number(basePrice) : product.basePrice;
    product.status = status ?? product.status;
    await product.save();
    res.json({ message: 'Product updated', data: product });
  } catch (error) {
    next(error);
  }
};

exports.uploadPartModel = async (req, res, next) => {
  try {
    const part = await Part.findByPk(req.params.id);
    if (!part) return res.status(404).json({ message: 'Part not found' });
    if (!req.file) return res.status(400).json({ message: 'Please choose a .glb or .gltf file.' });
    part.glbUrl = `/uploads/part-models/${req.file.filename}`;
    await part.save();
    res.json({ message: 'Part GLB uploaded', data: part });
  } catch (error) { next(error); }
};

exports.uploadPartPreview = async (req, res, next) => {
  try {
    const part = await Part.findByPk(req.params.id);
    if (!part) return res.status(404).json({ message: 'Part not found' });
    if (!req.file) return res.status(400).json({ message: 'Please choose an image file.' });
    part.previewImageUrl = `/uploads/parts/${req.file.filename}`;
    await part.save();
    res.json({ message: 'Part preview uploaded', data: part });
  } catch (error) { next(error); }
};

exports.updatePartTransform = async (req, res, next) => {
  try {
    const part = await Part.findByPk(req.params.id);
    if (!part) return res.status(404).json({ message: 'Part not found' });
    const fields = ['positionX','positionY','positionZ','rotationX','rotationY','rotationZ','scaleX','scaleY','scaleZ'];
    for (const f of fields) if (req.body[f] !== undefined) part[f] = Number(req.body[f]);
    await part.save();
    res.json({ message: 'Part transform updated', data: part });
  } catch (error) { next(error); }
};

exports.createMaterial = async (req, res, next) => {
  try {
    const { materialGroupId, materialCode, name, colorCode, priceAdjustment, sortOrder } = req.body;
    const material = await Material.create({
      materialGroupId,
      materialCode,
      name,
      colorCode,
      priceAdjustment: Number(priceAdjustment || 0),
      sortOrder: Number(sortOrder || 0),
      swatchImageUrl: req.file ? `/uploads/materials/${req.file.filename}` : null,
      defaultSwatchImageUrl: null,
      status: 'active',
    });
    res.status(201).json({ message: 'Material created', data: material });
  } catch (error) { next(error); }
};

exports.assignMaterialToPart = async (req, res, next) => {
  try {
    const { partId, materialId } = req.body;
    const existing = await PartMaterial.findOne({ where: { partId, materialId } });
    if (existing) return res.json({ message: 'Already assigned', data: existing });
    const assignment = await PartMaterial.create({ partId, materialId, status: 'active' });
    res.status(201).json({ message: 'Material assigned', data: assignment });
  } catch (error) { next(error); }
};

exports.setDefaultMaterial = async (req, res, next) => {
  try {
    const { productId, partId, materialId } = req.body;
    const existing = await DefaultConfig.findOne({ where: { productId, partId } });
    if (existing) {
      existing.materialId = materialId;
      await existing.save();
      return res.json({ message: 'Default updated', data: existing });
    }
    const created = await DefaultConfig.create({ productId, partId, materialId });
    res.status(201).json({ message: 'Default created', data: created });
  } catch (error) { next(error); }
};
