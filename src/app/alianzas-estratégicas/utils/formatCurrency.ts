export const formatCurrency = (value?: number | string | null) => {
  if (value === undefined || value === null || Number.isNaN(Number(value))) return "N/A";
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(value));
};
