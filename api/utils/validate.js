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
