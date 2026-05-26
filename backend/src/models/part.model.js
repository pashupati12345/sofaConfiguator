module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Part', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    productId: { type: DataTypes.INTEGER, allowNull: false },
    categoryId: { type: DataTypes.INTEGER, allowNull: false },
    partKey: { type: DataTypes.STRING, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    glbUrl: { type: DataTypes.STRING, allowNull: true },
    previewImageUrl: { type: DataTypes.STRING, allowNull: true },
    defaultImageUrl: { type: DataTypes.STRING, allowNull: true },
    positionX: { type: DataTypes.DECIMAL(10, 3), defaultValue: 0 },
    positionY: { type: DataTypes.DECIMAL(10, 3), defaultValue: 0 },
    positionZ: { type: DataTypes.DECIMAL(10, 3), defaultValue: 0 },
    rotationX: { type: DataTypes.DECIMAL(10, 3), defaultValue: 0 },
    rotationY: { type: DataTypes.DECIMAL(10, 3), defaultValue: 0 },
    rotationZ: { type: DataTypes.DECIMAL(10, 3), defaultValue: 0 },
    scaleX: { type: DataTypes.DECIMAL(10, 3), defaultValue: 1 },
    scaleY: { type: DataTypes.DECIMAL(10, 3), defaultValue: 1 },
    scaleZ: { type: DataTypes.DECIMAL(10, 3), defaultValue: 1 },
    isRequired: { type: DataTypes.BOOLEAN, defaultValue: true },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.ENUM('active', 'inactive'), defaultValue: 'active' },
  }, { tableName: 'parts' });
};
