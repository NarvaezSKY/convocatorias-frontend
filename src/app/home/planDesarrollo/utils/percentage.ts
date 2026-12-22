export const PERCENTAGE_TOLERANCE = 0.01;

const normalizeNumberString = (raw: string): string => {
    const trimmed = raw.trim();
    if (trimmed.includes(",") && trimmed.includes(".")) {
        return trimmed.replace(/\./g, "").replace(",", ".");
    }
    return trimmed.replace(",", ".");
};

export const toNumber = (value: string | number | null | undefined): number => {
    if (typeof value === "number") return Number.isFinite(value) ? value : 0;
    if (value === null || value === undefined || value === "") return 0;

    const parsed = Number.parseFloat(normalizeNumberString(String(value)));
    return Number.isFinite(parsed) ? parsed : 0;
};

export const isValidNumberInput = (value: string): boolean => {
    if (value.trim() === "") return true;
    return Number.isFinite(Number.parseFloat(normalizeNumberString(value)));
};

export const formatPercentage = (value: number, decimals = 2): string => {
    const safe = Number.isFinite(value) ? value : 0;
    return `${new Intl.NumberFormat("es-CO", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(safe)}%`;
};

export const formatMoney = (value: number): string => {
    const safe = Number.isFinite(value) ? value : 0;
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(safe);
};

/** El monto se calcula con el porcentaje completo: nunca se redondea antes de multiplicar. */
export const calculateAmount = (total: number, percentage: number): number =>
    (toNumber(total) * toNumber(percentage)) / 100;

export const isWithinTolerance = (
    value: number,
    target = 100,
    tolerance = PERCENTAGE_TOLERANCE
): boolean => Math.abs(toNumber(value) - target) <= tolerance;

/** Texto apto para <input type="number">: sin separadores de miles y punto decimal. */
export const numberForInput = (value: number): string => {
    const safe = Number.isFinite(value) ? value : 0;
    const rounded = Number(safe.toFixed(2));
    return String(Object.is(rounded, -0) ? 0 : rounded);
};

/** Formato de almacenamiento de montos: puntos como separadores de miles, coma decimal. */
export const formatNumber = (value: number): string => {
    const safe = Number.isFinite(value) ? value : 0;
    return new Intl.NumberFormat("es-CO", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(safe);
};
