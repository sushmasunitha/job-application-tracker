const express = require('express');
const ctrl = require('../controllers/applicationController');
const { validateObjectId } = require('../middleware/errorHandler');

const router = express.Router();

router.get('/stats', ctrl.stats); // must be registered before '/:id'
router.route('/').get(ctrl.list).post(ctrl.create);
router
  .route('/:id')
  .all(validateObjectId)
  .get(ctrl.getOne)
  .put(ctrl.update)
  .delete(ctrl.remove);

module.exports = router;
