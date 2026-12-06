// Small helpers shared by the controllers.

// Returns a positive integer, or null if the value is not one.
exports.parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// Returns the list of fields that are missing or empty in body.
exports.missingFields = (body, fields) => {
  const data = body || {};
  return fields.filter((f) => data[f] === undefined || data[f] === null || data[f] === '');
};

// Returns true if value is a real calendar date in the format YYYY-MM-DD (e.g. rejects 2026-02-31).
exports.isValidDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
};
