const db = require('../models');
const { Product, Category, Part, MaterialGroup, Material, DefaultConfig } = db;

exports.getConfigurator = async (req, res, next) => {
  try {
    const where = { status: 'published' };
    if (req.query.slug) where.slug = req.query.slug;
    const product = await Product.findOne({ where, order: [['id', 'DESC']] });
    if (!product) return res.status(404).json({ message: 'No published product found' });

    const categories = await Category.findAll({
      where: { productId: product.id, status: 'active' },
      include: [{
        model: Part,
        as: 'parts',
        where: { status: 'active' },
        required: false,
        include: [{
          model: Material,
          as: 'materials',
          through: { attributes: [] },
          where: { status: 'active' },
          required: false,
          include: [{ model: MaterialGroup, as: 'group' }],
        }],
      }],
      order: [['sortOrder', 'ASC'], [{ model: Part, as: 'parts' }, 'sortOrder', 'ASC']],
    });

    const defaultConfigs = await DefaultConfig.findAll({
      where: { productId: product.id },
      include: [
        { model: Part, as: 'part' },
        { model: Material, as: 'material', include: [{ model: MaterialGroup, as: 'group' }] },
      ],
    });

    res.json({ product, categories, defaultConfigs });
  } catch (error) { next(error); }
};

exports.saveSelection = async (req, res, next) => {
  try {
    const { productId, sessionToken, selections, totalPrice } = req.body;
    const session = await db.CustomizerSession.create({ productId, sessionToken, totalPrice });
    const rows = await Promise.all((selections || []).map((item) => db.CustomizerSelection.create({
      sessionId: session.id,
      partId: item.partId,
      materialId: item.materialId,
      priceSnapshot: item.priceSnapshot || 0,
    })));
    res.status(201).json({ message: 'Selection saved', session, selections: rows });
  } catch (error) { next(error); }
};
