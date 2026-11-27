export const formatCAD = (amount) => {
  const num = Number(amount);
  if (isNaN(num)) return "$0.00 CAD";
  return `$${num.toFixed(2)} CAD`;
};


export const formatCurrency = formatCAD;
export const formatINR = formatCAD;


// The canteen operates on Regina (Saskatchewan) time regardless of where
// the browser viewing the page happens to be, so dates and times are
// always rendered in that zone instead of the viewer's local one.
export const CANADA_TIMEZONE = "America/Regina";


export const formatDateCA = (dateVal, options = {}) => {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleDateString("en-CA", { timeZone: CANADA_TIMEZONE, ...options });
};


export const formatTimeCA = (dateVal, options = {}) => {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleTimeString("en-CA", { timeZone: CANADA_TIMEZONE, ...options });
};


// YYYY-MM-DD for "today" in Canada/Eastern time, for use as a default in
// date pickers and filters so they match the canteen's operating day
// instead of the viewer's local date.
export const getCanadaDateString = (date = new Date()) =>
  date.toLocaleDateString("en-CA", { timeZone: CANADA_TIMEZONE });
