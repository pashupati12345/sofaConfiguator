module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Material', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    materialGroupId: { type: DataTypes.INTEGER, allowNull: false },
    materialCode: { type: DataTypes.STRING, allowNull: false, unique: true },
    name: { type: DataTypes.STRING, allowNull: false },
    colorCode: { type: DataTypes.STRING, allowNull: false },
    swatchImageUrl: { type: DataTypes.STRING, allowNull: true },
    defaultSwatchImageUrl: { type: DataTypes.STRING, allowNull: true },
    priceAdjustment: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.ENUM('active', 'inactive'), defaultValue: 'active' },
  }, { tableName: 'materials' });
};
