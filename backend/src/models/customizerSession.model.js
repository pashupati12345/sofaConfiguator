module.exports = (sequelize, DataTypes) => {
  return sequelize.define('CustomizerSession', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    productId: { type: DataTypes.INTEGER, allowNull: false },
    sessionToken: { type: DataTypes.STRING, allowNull: false, unique: true },
    totalPrice: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  }, { tableName: 'customizer_sessions' });
};
