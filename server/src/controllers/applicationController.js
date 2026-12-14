const Application = require('../models/Application');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const parsePositiveInteger = (value, fallback) => {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return fallback;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : fallback;
};

exports.list = async (req, res, next) => {
  try {
    const { status, search, sort } = req.query;
    const page = parsePositiveInteger(req.query.page, 1);
    const limit = Math.min(parsePositiveInteger(req.query.limit, 5), 50);
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ company: rx }, { role: rx }];
    }
    const sortOptions = {
      newest: { appliedDate: -1 },
      oldest: { appliedDate: 1 },
      company: { company: 1 }
    };
    const sortBy = sortOptions[sort] || sortOptions.newest;
    const total = await Application.countDocuments(filter);
    const items = await Application.find(filter)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit);
    res.json({ items, page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

exports.stats = async (req, res, next) => {
  try {
    const rows = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    const stats = { Applied: 0, Interview: 0, Offer: 0, Rejected: 0, total: 0 };
    rows.forEach((r) => { stats[r._id] = r.count; stats.total += r.count; });
    res.json(stats);
  } catch (err) { next(err); }
};

exports.getOne = async (req, res, next) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const app = await Application.create(req.body);
    res.status(201).json(app);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const app = await Application.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const app = await Application.findByIdAndDelete(req.params.id);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};
