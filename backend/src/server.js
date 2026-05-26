
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const db = require('./models');

const app = express();

/* ✅ CORS */
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);

app.use(express.json());

/* ===================================================
   ✅ GLB MIME TYPE FIX (IMPORTANT)
   =================================================== */
app.use((req, res, next) => {
  if (req.path.endsWith('.glb')) {
    res.setHeader('Content-Type', 'model/gltf-binary');
  }
  next();
});

/* ===================================================
   ✅ STATIC FILE SERVING (CORRECT PATH)
   =================================================== */
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

/* ===================================================
   ✅ ROUTES
   =================================================== */
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/client', require('./routes/client.routes'));

app.get('/', (_req, res) => {
  res.send('Sofa Configurator API running');
});

/* ===================================================
   ✅ ERROR HANDLER
   =================================================== */
app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(400).json({
    message: error.message || 'Server error',
  });
});

/* ===================================================
   ✅ SERVER START
   =================================================== */
const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await db.sequelize.authenticate();
    await db.sequelize.sync();
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Server start failed:', error.message);
  }
})();
