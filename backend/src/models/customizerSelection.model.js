module.exports = (sequelize, DataTypes) => {
  return sequelize.define('CustomizerSelection', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    sessionId: { type: DataTypes.INTEGER, allowNull: false },
    partId: { type: DataTypes.INTEGER, allowNull: false },
    materialId: { type: DataTypes.INTEGER, allowNull: false },
    priceSnapshot: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  }, { tableName: 'customizer_selections' });
};
