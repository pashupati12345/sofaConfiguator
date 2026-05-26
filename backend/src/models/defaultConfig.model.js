module.exports = (sequelize, DataTypes) => {
  return sequelize.define('DefaultConfig', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    productId: { type: DataTypes.INTEGER, allowNull: false },
    partId: { type: DataTypes.INTEGER, allowNull: false },
    materialId: { type: DataTypes.INTEGER, allowNull: false },
  }, { tableName: 'default_configs' });
};
