module.exports = (sequelize, DataTypes) => {
  return sequelize.define('PartMaterial', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    partId: { type: DataTypes.INTEGER, allowNull: false },
    materialId: { type: DataTypes.INTEGER, allowNull: false },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.ENUM('active', 'inactive'), defaultValue: 'active' },
  }, { tableName: 'part_materials' });
};
