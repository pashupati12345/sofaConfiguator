const router = require('express').Router();
const controller = require('../controllers/client.controller');

router.get('/configurator', controller.getConfigurator);
router.post('/save-selection', controller.saveSelection);

module.exports = router;
