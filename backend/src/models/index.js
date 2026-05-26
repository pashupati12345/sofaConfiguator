const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const db = {};
db.sequelize = sequelize;

db.Product = require('./product.model')(sequelize, DataTypes);
db.Category = require('./category.model')(sequelize, DataTypes);
db.Part = require('./part.model')(sequelize, DataTypes);
db.MaterialGroup = require('./materialGroup.model')(sequelize, DataTypes);
db.Material = require('./material.model')(sequelize, DataTypes);
db.PartMaterial = require('./partMaterial.model')(sequelize, DataTypes);
db.DefaultConfig = require('./defaultConfig.model')(sequelize, DataTypes);
db.CustomizerSession = require('./customizerSession.model')(sequelize, DataTypes);
db.CustomizerSelection = require('./customizerSelection.model')(sequelize, DataTypes);

db.Product.hasMany(db.Category, { foreignKey: 'productId', as: 'categories' });
db.Category.belongsTo(db.Product, { foreignKey: 'productId', as: 'product' });
db.Product.hasMany(db.Part, { foreignKey: 'productId', as: 'parts' });
db.Part.belongsTo(db.Product, { foreignKey: 'productId', as: 'product' });
db.Category.hasMany(db.Part, { foreignKey: 'categoryId', as: 'parts' });
db.Part.belongsTo(db.Category, { foreignKey: 'categoryId', as: 'category' });
db.MaterialGroup.hasMany(db.Material, { foreignKey: 'materialGroupId', as: 'materials' });
db.Material.belongsTo(db.MaterialGroup, { foreignKey: 'materialGroupId', as: 'group' });
db.Part.belongsToMany(db.Material, { through: db.PartMaterial, foreignKey: 'partId', otherKey: 'materialId', as: 'materials' });
db.Material.belongsToMany(db.Part, { through: db.PartMaterial, foreignKey: 'materialId', otherKey: 'partId', as: 'parts' });
db.Part.hasMany(db.DefaultConfig, { foreignKey: 'partId', as: 'defaultConfigs' });
db.DefaultConfig.belongsTo(db.Part, { foreignKey: 'partId', as: 'part' });
db.Material.hasMany(db.DefaultConfig, { foreignKey: 'materialId', as: 'defaultConfigs' });
db.DefaultConfig.belongsTo(db.Material, { foreignKey: 'materialId', as: 'material' });
db.Product.hasMany(db.DefaultConfig, { foreignKey: 'productId', as: 'defaultConfigs' });
db.DefaultConfig.belongsTo(db.Product, { foreignKey: 'productId', as: 'product' });
db.CustomizerSession.belongsTo(db.Product, { foreignKey: 'productId', as: 'product' });
db.CustomizerSession.hasMany(db.CustomizerSelection, { foreignKey: 'sessionId', as: 'selections' });
db.CustomizerSelection.belongsTo(db.CustomizerSession, { foreignKey: 'sessionId', as: 'session' });
db.CustomizerSelection.belongsTo(db.Part, { foreignKey: 'partId', as: 'part' });
db.CustomizerSelection.belongsTo(db.Material, { foreignKey: 'materialId', as: 'material' });

module.exports = db;
