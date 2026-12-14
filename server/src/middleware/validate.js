const { body, param, validationResult } = require('express-validator');
const { STATUSES } = require('../models/Application');

const checkResult = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const idRule = param('id').isMongoId().withMessage('Invalid application id');

const bodyRules = (isUpdate = false) => {
  const required = (chain, msg) => (isUpdate ? chain.optional() : chain.exists({ checkFalsy: true }).withMessage(msg));
  return [
    required(body('company'), 'Company is required').trim().isLength({ max: 100 }).withMessage('Company too long'),
    required(body('role'), 'Role is required').trim().isLength({ max: 100 }).withMessage('Role too long'),
    body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
    body('link').optional({ checkFalsy: true }).isURL().withMessage('Link must be a valid URL'),
    body('notes').optional().isLength({ max: 1000 }).withMessage('Notes too long'),
    body('appliedDate').optional({ checkFalsy: true }).isISO8601().withMessage('Invalid date'),
  ];
};

module.exports = {
  validateCreate: [...bodyRules(false), checkResult],
  validateUpdate: [idRule, ...bodyRules(true), checkResult],
  validateId: [idRule, checkResult],
};
