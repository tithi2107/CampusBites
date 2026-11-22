export const formatCAD = (amount) => {
  const num = Number(amount);
  if (isNaN(num)) return "$0.00 CAD";
  return `$${num.toFixed(2)} CAD`;
};


export const formatCurrency = formatCAD;
export const formatINR = formatCAD;


export const formatDateCA = (dateVal, options = {}) => {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleDateString("en-CA", options);
};


export const formatTimeCA = (dateVal, options = {}) => {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleTimeString("en-CA", options);
};
