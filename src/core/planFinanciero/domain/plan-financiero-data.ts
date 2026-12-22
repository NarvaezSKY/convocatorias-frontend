export interface IPlanGridCell {
    proyectado: string;
    ejecutado: string;
}

export interface IPlanGridData {
    [actividad: string]: {
        [corte: string]: IPlanGridCell;
    };
}

export interface IFinancialMatrixData {
    [actividad: string]: {
        valorProyecto: string;
        ejecutadoPorCorte: {
            [corte: string]: string;
        };
    };
}

export type PhysicalColumnType = "programado" | "avance";

export interface IPhysicalMatrixColumn {
    id: string;
    type: PhysicalColumnType;
    label: string;
}

export const DEFAULT_PHYSICAL_COLUMNS: IPhysicalMatrixColumn[] = [
    { id: "programadoAlCorte", type: "programado", label: "Programado al corte" },
    { id: "avanceGeneral", type: "avance", label: "Avance general" },
];

export interface IPhysicalMatrixData {
    [actividad: string]: {
        [columnId: string]: string;
    };
}

export interface IPlanFinancieroDataV2 {
    version: 2;
    celdas: IPlanGridData;
    matrizFinanciera: IFinancialMatrixData;
    matrizFisica: IPhysicalMatrixData;
    /** Columnas dinámicas de la matriz física; ausente en planes guardados antes de esta versión. */
    matrizFisicaColumns?: IPhysicalMatrixColumn[];
}

/** Formato antiguo: la raíz de `data` era directamente la cuadrícula. */
export type IPlanFinancieroData = IPlanGridData | IPlanFinancieroDataV2;

export const isPlanDataV2 = (
    data: IPlanFinancieroData | null | undefined
): data is IPlanFinancieroDataV2 =>
    !!data &&
    typeof data === "object" &&
    "version" in data &&
    (data as IPlanFinancieroDataV2).version === 2;

export const renameCumplimiento = (name: string): string =>
    name.replace(/^Objetivo\s*(\d+)$/i, "Cumplimiento objetivo $1");

export const renameCorte = (name: string): string =>
    name.replace(/^Mes\s*(\d+)$/i, "Corte $1");
