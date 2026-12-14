// helper functions for the controllers

// returns the id as a number, or null if it is not a valid id
exports.parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// returns the names of the fields that are missing in the body
exports.missingFields = (body, fields) => {
  const data = body || {};
  return fields.filter((f) => data[f] === undefined || data[f] === null || data[f] === '');
};

// checks that the date is in the format YYYY-MM-DD and is a real date
exports.isValidDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
};
