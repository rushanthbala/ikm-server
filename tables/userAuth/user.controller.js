const userService = require('./user.service');

module.exports = {
  signup: (req, res) => userService.signup(req, res),
  login: (req, res) => userService.login(req, res),
  me: (req, res) => userService.me(req, res),
};
