require('dotenv').config();
const db = require('../models');

const MATERIALS = {
  upholstery: [
    ['light-gray-fabric', 'Light Gray Fabric', '#b7b8bf', 0],
    ['beige-fabric', 'Beige Fabric', '#cab79e', 40],
    ['brown-leather', 'Brown Leather', '#8b5b37', 100],
    ['cream-fabric', 'Cream Fabric', '#dfd3c3', 60],
  ],
  wood: [
    ['oak-wood', 'Oak Wood', '#b78655', 0],
    ['walnut-wood', 'Walnut Wood', '#6f4d32', 25],
    ['black-wood', 'Black Wood', '#2c2c2c', 30],
    ['gold-metal', 'Gold Metal', '#c5a254', 60],
  ],
};

(async () => {
  try {
    await db.sequelize.authenticate();
    await db.sequelize.sync({ force: true });

    const upholsteryGroup = await db.MaterialGroup.create({ code: 'upholstery', name: 'Upholstery', sortOrder: 1, status: 'active' });
    const woodGroup = await db.MaterialGroup.create({ code: 'wood', name: 'Wood', sortOrder: 2, status: 'active' });

    for (const [groupCode, rows] of Object.entries(MATERIALS)) {
      const group = groupCode === 'upholstery' ? upholsteryGroup : woodGroup;
      for (const [idx, row] of rows.entries()) {
        const [materialCode, name, colorCode, priceAdjustment] = row;
        await db.Material.create({
          materialGroupId: group.id,
          materialCode,
          name,
          colorCode,
          priceAdjustment,
          sortOrder: idx + 1,
          status: 'active',
        });
      }
    }

    console.log('Seed completed successfully with material groups only. No default product was created.');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
})();
