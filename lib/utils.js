export const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
export const isoDate = (d) => new Date(d).toISOString().slice(0, 10);
export const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
