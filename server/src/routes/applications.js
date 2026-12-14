const router = require('express').Router();
const c = require('../controllers/applicationController');
const { validateCreate, validateUpdate, validateId } = require('../middleware/validate');

router.get('/', c.list);
router.get('/stats', c.stats); // must be before '/:id'
router.get('/:id', validateId, c.getOne);
router.post('/', validateCreate, c.create);
router.put('/:id', validateUpdate, c.update);
router.delete('/:id', validateId, c.remove);

module.exports = router;
