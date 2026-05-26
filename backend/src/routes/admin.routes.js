const router = require('express').Router();
const controller = require('../controllers/admin.controller');
const { createUploader } = require('../middleware/upload');

const partPreviewUpload = createUploader('parts', 'image');
const materialUpload = createUploader('materials', 'image');
const partModelUpload = createUploader('part-models', 'model');

router.get('/dashboard', controller.getAdminDashboard);
router.post('/products', controller.createProduct);
router.put('/products/:id', controller.updateProduct);
router.post('/parts/:id/model', partModelUpload.single('model'), controller.uploadPartModel);
router.post('/parts/:id/preview-image', partPreviewUpload.single('image'), controller.uploadPartPreview);
router.put('/parts/:id/transform', controller.updatePartTransform);
router.post('/materials', materialUpload.single('image'), controller.createMaterial);
router.post('/part-materials', controller.assignMaterialToPart);
router.post('/default-configs', controller.setDefaultMaterial);

module.exports = router;
