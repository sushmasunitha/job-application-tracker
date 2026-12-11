const JobApplication = require('../models/JobApplication');
const ApiError = require('../utils/ApiError');

// Whitelist of client-settable fields (prevents mass-assignment of _id, timestamps, etc.)
const ALLOWED_FIELDS = [
  'company',
  'position',
  'location',
  'status',
  'appliedDate',
  'followUpDate',
  'jobUrl',
  'salaryRange',
  'notes',
];

function pickAllowed(body) {
  return Object.fromEntries(
    Object.entries(body || {})
      .filter(([key]) => ALLOWED_FIELDS.includes(key))
      // Treat empty strings for optional dates as "not set"
      .map(([key, value]) => [key, key === 'followUpDate' && value === '' ? null : value])
  );
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const SORTS = {
  '-appliedDate': { appliedDate: -1 },
  appliedDate: { appliedDate: 1 },
  company: { company: 1 },
  newest: { createdAt: -1 },
};

// GET /api/applications?status=&search=&sort=
exports.list = async (req, res, next) => {
  try {
    const { status, search, sort = '-appliedDate' } = req.query;
    const filter = {};
    if (status) filter.status = String(status);
    if (search) {
      const rx = new RegExp(escapeRegex(String(search)), 'i');
      filter.$or = [{ company: rx }, { position: rx }];
    }
    const items = await JobApplication.find(filter).sort(SORTS[sort] || SORTS['-appliedDate']);
    res.json(items);
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/stats
exports.stats = async (req, res, next) => {
  try {
    const now = new Date();
    const [byStatus, followUpsDue] = await Promise.all([
      JobApplication.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      JobApplication.countDocuments({
        status: { $in: ['applied', 'interview'] },
        followUpDate: { $ne: null, $lte: now },
      }),
    ]);

    const counts = { wishlist: 0, applied: 0, interview: 0, offer: 0, rejected: 0 };
    byStatus.forEach(({ _id, count }) => {
      counts[_id] = count;
    });

    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    // Share of submitted applications that got any response (interview, offer or rejection)
    const submitted = total - counts.wishlist;
    const responded = counts.interview + counts.offer + counts.rejected;
    const responseRate = submitted ? Math.round((responded / submitted) * 100) : 0;

    res.json({ total, ...counts, followUpsDue, responseRate });
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/:id
exports.getOne = async (req, res, next) => {
  try {
    const item = await JobApplication.findById(req.params.id);
    if (!item) throw new ApiError(404, 'Application not found');
    res.json(item);
  } catch (err) {
    next(err);
  }
};

// POST /api/applications
exports.create = async (req, res, next) => {
  try {
    const item = await JobApplication.create(pickAllowed(req.body));
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
};

// PUT /api/applications/:id
exports.update = async (req, res, next) => {
  try {
    const item = await JobApplication.findByIdAndUpdate(req.params.id, pickAllowed(req.body), {
      new: true,
      runValidators: true,
    });
    if (!item) throw new ApiError(404, 'Application not found');
    res.json(item);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/applications/:id
exports.remove = async (req, res, next) => {
  try {
    const item = await JobApplication.findByIdAndDelete(req.params.id);
    if (!item) throw new ApiError(404, 'Application not found');
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};
