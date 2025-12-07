const router = require('express').Router();
const auth = require('../../middleware/auth');
const userController = require('./user.controller');

router.post('/signup', userController.signup);
router.post('/login', userController.login);
router.get('/me', userController.me);

module.exports = router;
