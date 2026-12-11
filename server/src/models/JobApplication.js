const mongoose = require('mongoose');

const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];
const URL_REGEX = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

const jobApplicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      minlength: [2, 'Company must be at least 2 characters'],
      maxlength: [100, 'Company must be at most 100 characters'],
    },
    position: {
      type: String,
      required: [true, 'Position is required'],
      trim: true,
      minlength: [2, 'Position must be at least 2 characters'],
      maxlength: [100, 'Position must be at most 100 characters'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location must be at most 100 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: `Status must be one of: ${STATUSES.join(', ')}`,
      },
      default: 'applied',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: (v) => !v || URL_REGEX.test(v),
        message: 'Job URL must start with http:// or https://',
      },
    },
    salaryRange: {
      type: String,
      trim: true,
      maxlength: [50, 'Salary range must be at most 50 characters'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes must be at most 1000 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

jobApplicationSchema.index({ status: 1, appliedDate: -1 });

module.exports = mongoose.model('JobApplication', jobApplicationSchema);
module.exports.STATUSES = STATUSES;
