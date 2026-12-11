import { useEffect, useState } from 'react';
import { STATUSES, toInputDate } from '../constants.js';

const today = () => new Date().toISOString().slice(0, 10);

const EMPTY = {
  company: '',
  position: '',
  location: '',
  status: 'applied',
  appliedDate: today(),
  followUpDate: '',
  jobUrl: '',
  salaryRange: '',
  notes: '',
};


function validate(v) {
  const errors = {};

  if (!v.company.trim()) {
    errors.company = 'Company name is required';
  } else if (v.company.trim().length < 2) {
    errors.company = 'Company name must be at least 2 characters';
  }

  if (!v.position.trim()) {
    errors.position = 'Job position is required';
  } else if (v.position.trim().length < 2) {
    errors.position = 'Position must be at least 2 characters';
  }

  if (v.jobUrl.trim()) {
    try {
      const url = new URL(v.jobUrl.trim());
      if (!['http:', 'https:'].includes(url.protocol)) {
        errors.jobUrl = 'Enter a valid HTTP or HTTPS URL';
      }
    } catch {
      errors.jobUrl = 'Please enter a valid job URL';
    }
  }

  if (v.notes.length > 1000) {
    errors.notes = 'Notes must be at most 1000 characters';
  }

  if (
    v.followUpDate &&
    v.appliedDate &&
    v.followUpDate < v.appliedDate
  ) {
    errors.followUpDate =
      'Follow-up date cannot be before the applied date';
  }

  return errors;
}

export default function ApplicationForm({ editing, onSubmit, onCancel }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setValues(
      editing
        ? {
            ...EMPTY,
            ...editing,
            appliedDate: toInputDate(editing.appliedDate),
            followUpDate: toInputDate(editing.followUpDate),
          }
        : { ...EMPTY, appliedDate: today() }
    );
    setErrors({});
    setFormError('');
  }, [editing]);

  const change = (e) => {
  const { name, value } = e.target;

  setValues((v) => ({ ...v, [name]: value }));

  setErrors((prev) => ({
    ...prev,
    [name]: '',
  }));

  setFormError('');
};

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setFormError('');
    try {
      await onSubmit({
        company: values.company.trim(),
        position: values.position.trim(),
        location: values.location.trim(),
        status: values.status,
        appliedDate: values.appliedDate || undefined,
        followUpDate: values.followUpDate || '',
        jobUrl: values.jobUrl.trim(),
        salaryRange: values.salaryRange.trim(),
        notes: values.notes.trim(),
      });
      if (!editing) setValues({ ...EMPTY, appliedDate: today() });
    } catch (err) {
      setErrors(err.details || {});
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const field = (name, label, props = {}) => (
    <label>
      {label}
      <input
  name={name}
  value={values[name]}
  onChange={change}
  required={['company', 'position'].includes(name)}
  aria-invalid={Boolean(errors[name])}
  className={errors[name] ? 'input-invalid' : ''}
  {...props}
/>
      {errors[name] && <span className="error">{errors[name]}</span>}
    </label>
  );

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>{editing ? 'Edit application' : 'Add application'}</h2>
      {formError && <p className="error banner">{formError}</p>}

      {field('company', 'Company', { maxLength: 100 })}
      {field('position', 'Position', { maxLength: 100 })}
      {field('location', 'Location', { maxLength: 100, placeholder: 'e.g. Remote, Pune' })}

      <label>
        Status
        <select name="status" value={values.status} onChange={change}>
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </label>

      <div className="row">
        {field('appliedDate', 'Applied on', { type: 'date' })}
        {field('followUpDate', 'Follow up on', { type: 'date' })}
      </div>

      {field('jobUrl', 'Job posting URL', { type: 'url', placeholder: 'https://…' })}
      {field('salaryRange', 'Salary range', { maxLength: 50, placeholder: 'e.g. 6–8 LPA' })}

      <label>
        Notes
        <textarea name="notes" rows={3} maxLength={1000} value={values.notes} onChange={change} />
        {errors.notes && <span className="error">{errors.notes}</span>}
      </label>

      <div className="actions">
        <button type="submit" className="primary" disabled={saving}>
          {saving ? 'Saving…' : editing ? 'Save changes' : 'Add application'}
        </button>
        {editing && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
