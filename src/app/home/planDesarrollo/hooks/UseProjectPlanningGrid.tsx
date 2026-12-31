import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
export interface IPlanningProjectTarget {
  _id: string;
  valor_aprobado?: number;
  valor_comprometido?: number;
  valor_pagado?: number;
}
import {
    DEFAULT_PHYSICAL_COLUMNS,
    IFinancialMatrixData,
    IPhysicalMatrixColumn,
    IPhysicalMatrixData,
    IPlanGridData,
} from "@/core/planFinanciero/domain/plan-financiero-data";
import {
    formatPercentage,
    isWithinTolerance,
    PERCENTAGE_TOLERANCE,
    isValidNumberInput,
    toNumber,
} from "../utils/percentage";
import { IPlanFinancieroPayload, IPlanFinancieroService, UsePlanFinanciero } from "./UsePlanFinanciero";
import { useConvocatoriasStore } from "@/app/shared/convocatorias.store";

export interface IPlanningGridOptions {
  planFinancieroService?: IPlanFinancieroService;
  relationField?: "convocatoria" | "alianza";
  relatedLoading?: boolean;
}

type GridData = IPlanGridData;

const buildEmptyFinancialEntry = (): IFinancialMatrixData[string] => ({
    valorProyecto: "",
    ejecutadoPorCorte: {},
});

const buildEmptyPhysicalEntry = (
    columns: IPhysicalMatrixColumn[]
): IPhysicalMatrixData[string] => {
    const entry: IPhysicalMatrixData[string] = {};
    columns.forEach((column) => {
        entry[column.id] = "";
    });
    return entry;
};

const renameMatrixRow = <T,>(
    matrix: { [key: string]: T },
    oldName: string,
    newName: string
): { [key: string]: T } => {
    if (oldName === newName || !(oldName in matrix)) return matrix;
    const copy = { ...matrix, [newName]: matrix[oldName] };
    delete copy[oldName];
    return copy;
};

export const useProjectPlanningGrid = (
    convocatoria: IPlanningProjectTarget,
    options?: IPlanningGridOptions
) => {
    const [editingRowNames, setEditingRowNames] = useState<{ [key: string]: string }>({});
    const [editingColumnNames, setEditingColumnNames] = useState<{ [key: string]: string }>({});

    const relationField = options?.relationField ?? "convocatoria";

    const {
        handleCreatePlanFinanciero,
        handleUpdatePlanFinanciero,
        planFinanciero,
        handleGetPlanFinanciero,
        formatPlanFinancieroForInitialValues,
        loading: planFinancieroLoading
    } = UsePlanFinanciero(options?.planFinancieroService);

    const { loading: convocatoriasLoading } = useConvocatoriasStore();
    const relatedLoading = options?.relatedLoading ?? convocatoriasLoading;

    const loadingPlanFinanciero = useMemo(() => {
        return planFinancieroLoading || relatedLoading;
    }, [planFinancieroLoading, relatedLoading]);

    const [rows, setRows] = useState<string[]>([]);
    const [columns, setColumns] = useState<string[]>([]);
    const [gridData, setGridData] = useState<GridData>({});
    const [matrizFinanciera, setMatrizFinanciera] = useState<IFinancialMatrixData>({});
    const [matrizFisica, setMatrizFisica] = useState<IPhysicalMatrixData>({});
    const [matrizFisicaColumns, setMatrizFisicaColumns] = useState<IPhysicalMatrixColumn[]>(() =>
        DEFAULT_PHYSICAL_COLUMNS.map((column) => ({ ...column }))
    );
    const [executionPercentage, setExecutionPercentage] = useState<number>(0);
    const [rowCounter, setRowCounter] = useState<number>(1);
    const [columnCounter, setColumnCounter] = useState<number>(1);

    const lastIdRef = useRef<string | undefined>(undefined);
    useEffect(() => {
        if (!convocatoria?._id) return;
        // Evitar llamadas repetidas si el ID no ha cambiado
        if (lastIdRef.current === convocatoria._id) return;
        lastIdRef.current = convocatoria._id;
        const fetchData = async () => {
            try {
                const data = await handleGetPlanFinanciero(convocatoria._id);
                if (data) {
                    const { rows, columns, gridData, matrizFinanciera, matrizFisica, matrizFisicaColumns, executionPercentage: loadedExecutionPercentage } =
                        formatPlanFinancieroForInitialValues(data);
                    setRows(rows);
                    setColumns(columns);
                    setGridData(gridData);
                    setMatrizFinanciera(matrizFinanciera);
                    setMatrizFisica(matrizFisica);
                    setMatrizFisicaColumns(matrizFisicaColumns);
                    setExecutionPercentage(loadedExecutionPercentage);
                    setRowCounter(rows.length + 1);
                    setColumnCounter(columns.length + 1);
                } else {
                    const row = "Cumplimiento objetivo 1";
                    const column = "Corte 1";
                    setRows([row]);
                    setColumns([column]);
                    setGridData({ [row]: { [column]: { proyectado: "", ejecutado: "" } } });
                    setMatrizFinanciera({ [row]: buildEmptyFinancialEntry() });
                    setMatrizFisicaColumns(DEFAULT_PHYSICAL_COLUMNS.map((col) => ({ ...col })));
                    setMatrizFisica({ [row]: buildEmptyPhysicalEntry(DEFAULT_PHYSICAL_COLUMNS) });
                    setExecutionPercentage(0);
                    setRowCounter(2);
                    setColumnCounter(2);
                }
            } catch (error) {
                console.error("Error al cargar plan financiero:", error);
            }
        };

        fetchData();
    }, [convocatoria?._id]);

    const totalsByColumn = useMemo(() => {
        return columns.map((column) => {
            let proyectado = 0;
            let ejecutado = 0;
            rows.forEach((row) => {
                proyectado += toNumber(gridData[row]?.[column]?.proyectado);
                ejecutado += toNumber(gridData[row]?.[column]?.ejecutado);
            });
            return { proyectado, ejecutado };
        });
    }, [gridData, rows, columns]);

    // Valores numéricos completos: jamás se redondean antes de calcular.
    const totalProyectadoValue = useMemo(
        () => totalsByColumn.reduce((acc, curr) => acc + curr.proyectado, 0),
        [totalsByColumn]
    );
    const totalEjecutadoValue = useMemo(
        () => totalsByColumn.reduce((acc, curr) => acc + curr.ejecutado, 0),
        [totalsByColumn]
    );
    // El ejecutado se toma del metadata completo guardado por el backend.
    const porEjecutarValue = totalProyectadoValue - executionPercentage;

    // Solo para mostrar: redondeo a 2 decimales al formatear.
    const totalProyectadoPercentage = formatPercentage(totalProyectadoValue);
    const totalExecutionPercentage = formatPercentage(executionPercentage);
    const porEjecutar = formatPercentage(porEjecutarValue);

    const sumEjecutado = (data: GridData, currentRows: string[], currentColumns: string[]) =>
        currentRows.reduce(
            (total, row) =>
                total + currentColumns.reduce(
                    (acc, column) => acc + toNumber(data[row]?.[column]?.ejecutado),
                    0
                ),
            0
        );

    const addRow = () => {
        const newRow = `Cumplimiento objetivo ${rowCounter}`;
        setRows([...rows, newRow]);
        setGridData((prev) => ({ ...prev, [newRow]: {} }));
        setMatrizFinanciera((prev) => ({ ...prev, [newRow]: buildEmptyFinancialEntry() }));
        setMatrizFisica((prev) => ({ ...prev, [newRow]: buildEmptyPhysicalEntry(matrizFisicaColumns) }));
        setRowCounter((prev) => prev + 1);
    };

    const addColumn = () => {
        const newColumn = `Corte ${columnCounter}`;
        setColumns([...columns, newColumn]);
        setMatrizFinanciera((prev) => {
            const copy = { ...prev };
            rows.forEach((row) => {
                const previous = copy[row] ?? buildEmptyFinancialEntry();
                copy[row] = {
                    ...previous,
                    ejecutadoPorCorte: { ...previous.ejecutadoPorCorte, [newColumn]: "" },
                };
            });
            return copy;
        });
        setColumnCounter((prev) => prev + 1);
    };

    const removeRow = (index: number) => {
        if (rows.length <= 1) return;
        const rowToRemove = rows[index];
        const newRows = rows.filter((_, i) => i !== index);
        const newGridData = { ...gridData };
        delete newGridData[rowToRemove];
        setRows(newRows);
        setGridData(newGridData);
        setExecutionPercentage(sumEjecutado(newGridData, newRows, columns));
        setMatrizFinanciera((prev) => {
            const copy = { ...prev };
            delete copy[rowToRemove];
            return copy;
        });
        setMatrizFisica((prev) => {
            const copy = { ...prev };
            delete copy[rowToRemove];
            return copy;
        });

        // Calcular el próximo número disponible basado en los objetivos existentes
        const existingNumbers = newRows
            .map(row => {
                const match = row.match(/^Cumplimiento objetivo\s*(\d+)$/i);
                return match ? parseInt(match[1]) : 0;
            })
            .filter(num => num > 0);

        const nextRowCounter = existingNumbers.length > 0
            ? Math.max(...existingNumbers) + 1
            : 1;

        setRowCounter(nextRowCounter);
    };

    const removeColumn = (index: number) => {
        if (columns.length <= 1) return;
        const columnToRemove = columns[index];
        const newColumns = columns.filter((_, i) => i !== index);
        const newGridData = { ...gridData };
        Object.keys(newGridData).forEach((row) => {
            delete newGridData[row][columnToRemove];
        });
        setColumns(newColumns);
        setGridData(newGridData);
        setExecutionPercentage(sumEjecutado(newGridData, rows, newColumns));
        setMatrizFinanciera((prev) => {
            const copy = { ...prev };
            Object.keys(copy).forEach((row) => {
                const ejecutadoPorCorte = { ...(copy[row]?.ejecutadoPorCorte ?? {}) };
                delete ejecutadoPorCorte[columnToRemove];
                copy[row] = { ...(copy[row] ?? buildEmptyFinancialEntry()), ejecutadoPorCorte };
            });
            return copy;
        });

        const existingNumbers = newColumns
            .map(column => {
                const match = column.match(/^Corte\s*(\d+)$/i);
                return match ? parseInt(match[1]) : 0;
            })
            .filter(num => num > 0);

        const nextColumnCounter = existingNumbers.length > 0
            ? Math.max(...existingNumbers) + 1
            : 1;

        setColumnCounter(nextColumnCounter);

        // La matriz física admite máximo un par de columnas por corte: recortar
        // los pares que queden por encima del nuevo número de cortes.
        const keptPhysicalIds: string[] = [];
        let programadoCount = 0;
        let avanceCount = 0;
        matrizFisicaColumns.forEach((col) => {
            const current = col.type === "programado" ? programadoCount : avanceCount;
            if (current < newColumns.length) {
                keptPhysicalIds.push(col.id);
                if (col.type === "programado") programadoCount += 1;
                else avanceCount += 1;
            }
        });
        if (keptPhysicalIds.length !== matrizFisicaColumns.length) {
            const keptSet = new Set(keptPhysicalIds);
            setMatrizFisicaColumns((prev) => prev.filter((col) => keptSet.has(col.id)));
            setMatrizFisica((prev) => {
                const copy: IPhysicalMatrixData = {};
                Object.keys(prev).forEach((row) => {
                    const entry: { [columnId: string]: string } = {};
                    Object.keys(prev[row] ?? {}).forEach((key) => {
                        if (keptSet.has(key)) entry[key] = prev[row][key];
                    });
                    copy[row] = entry;
                });
                return copy;
            });
        }
    };

    const updateCell = (row: string, column: string, type: "proyectado" | "ejecutado", value: string) => {
        if (type === "ejecutado" && !isValidNumberInput(value)) return;
        if (type === "ejecutado") {
            // Lo digitado en la cuadrícula manda: se descarta el override previo
            // de la Matriz Financiera para esa celda.
            setMatrizFinanciera((prev) => {
                const entry = prev[row];
                if (!entry?.ejecutadoPorCorte || !(column in entry.ejecutadoPorCorte)) {
                    return prev;
                }
                const ejecutadoPorCorte = { ...entry.ejecutadoPorCorte };
                delete ejecutadoPorCorte[column];
                return { ...prev, [row]: { ...entry, ejecutadoPorCorte } };
            });
            const nextGridData: GridData = {
                ...gridData,
                [row]: {
                    ...gridData[row],
                    [column]: { ...gridData[row]?.[column], ejecutado: value },
                },
            };
            setExecutionPercentage(sumEjecutado(nextGridData, rows, columns));
        }
        setGridData((prev) => ({
            ...prev,
            [row]: {
                ...prev[row],
                [column]: {
                    ...prev[row]?.[column],
                    [type]: value,
                },
            },
        }));
    };

    const updateRowName = (oldName: string, newName: string) => {
        if (oldName === newName) return;
        const newGridData = renameMatrixRow(gridData, oldName, newName);
        setRows((prev) => prev.map((r) => (r === oldName ? newName : r)));
        setGridData(newGridData);
        setMatrizFinanciera((prev) => renameMatrixRow(prev, oldName, newName));
        setMatrizFisica((prev) => renameMatrixRow(prev, oldName, newName));
    };

    const updateColumnName = (oldName: string, newName: string) => {
        if (oldName === newName) return;
        const newGridData = { ...gridData };
        Object.keys(newGridData).forEach((row) => {
            if (newGridData[row][oldName]) {
                newGridData[row][newName] = { ...newGridData[row][oldName] };
                delete newGridData[row][oldName];
            }
        });
        setColumns((prev) => prev.map((c) => (c === oldName ? newName : c)));
        setGridData(newGridData);
        setMatrizFinanciera((prev) => {
            const copy = { ...prev };
            Object.keys(copy).forEach((row) => {
                const ejecutadoPorCorte = { ...(copy[row]?.ejecutadoPorCorte ?? {}) };
                if (oldName in ejecutadoPorCorte) {
                    ejecutadoPorCorte[newName] = ejecutadoPorCorte[oldName];
                    delete ejecutadoPorCorte[oldName];
                }
                copy[row] = { ...(copy[row] ?? buildEmptyFinancialEntry()), ejecutadoPorCorte };
            });
            return copy;
        });
    };

    const getCellValue = (row: string, column: string, type: "proyectado" | "ejecutado") =>
        gridData[row]?.[column]?.[type] || "";

    const getColumnPercentage = (column: string) => {
        let proyectado = 0;
        let ejecutado = 0;
        rows.forEach((row) => {
            proyectado += toNumber(gridData[row]?.[column]?.proyectado);
            ejecutado += toNumber(gridData[row]?.[column]?.ejecutado);
        });
        return {
            proyectado,
            ejecutado,
            percentage: proyectado > 0 ? (ejecutado / proyectado) * 100 : 0,
        };
    };

    const getRowTotals = (row: string) => {
        let proyectado = 0;
        let ejecutado = 0;
        columns.forEach((column) => {
            proyectado += toNumber(gridData[row]?.[column]?.proyectado);
            ejecutado += toNumber(gridData[row]?.[column]?.ejecutado);
        });
        return { proyectado, ejecutado };
    };

    const valorTotalProyecto = toNumber(convocatoria?.valor_aprobado);

    const updateFinancialEjecutadoPorCorte = (row: string, corte: string, value: string) => {
        if (value !== "" && !isValidNumberInput(value)) return;

        // Guardar el texto digitado tal cual (sin formateo ni ceros previos).
        // Vacío significa "sin sobrescritura": se elimina la clave.
        setMatrizFinanciera((prev) => {
            const entry = prev[row] ?? buildEmptyFinancialEntry();
            const ejecutadoPorCorte = { ...(entry.ejecutadoPorCorte ?? {}) };
            if (value === "") {
                delete ejecutadoPorCorte[corte];
            } else {
                ejecutadoPorCorte[corte] = value;
            }
            return { ...prev, [row]: { ...entry, ejecutadoPorCorte } };
        });

        // Derivar el porcentaje del corte a partir del monto y el total del proyecto.
        const percentStr =
            value === "" || valorTotalProyecto <= 0
                ? ""
                : String((toNumber(value) / valorTotalProyecto) * 100);

        const nextGridData: GridData = {
            ...gridData,
            [row]: {
                ...gridData[row],
                [corte]: {
                    ...gridData[row]?.[corte],
                    ejecutado: percentStr,
                },
            },
        };
        setGridData(nextGridData);
        setExecutionPercentage(sumEjecutado(nextGridData, rows, columns));
    };

    const updatePhysicalValue = (
        row: string,
        columnId: string,
        value: string
    ) => {
        setMatrizFisica((prev) => ({
            ...prev,
            [row]: {
                ...(prev[row] ?? buildEmptyPhysicalEntry(matrizFisicaColumns)),
                [columnId]: value,
            },
        }));
    };

    // Un clic agrega un par (programado + avance) por cada corte disponible.
    const addPhysicalColumnPair = () => {
        const countProgramado = matrizFisicaColumns.filter((col) => col.type === "programado").length;
        const countAvance = matrizFisicaColumns.filter((col) => col.type === "avance").length;
        if (countProgramado >= columns.length || countAvance >= columns.length) return;

        let suffix = Math.max(countProgramado, countAvance) + 1;
        while (
            matrizFisicaColumns.some(
                (col) =>
                    col.label === `Programado al corte ${suffix}` ||
                    col.label === `Avance general ${suffix}`
            )
        ) {
            suffix += 1;
        }
        const token = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const newPair: IPhysicalMatrixColumn[] = [
            { id: `programado-${token}`, type: "programado", label: `Programado al corte ${suffix}` },
            { id: `avance-${token}`, type: "avance", label: `Avance general ${suffix}` },
        ];
        setMatrizFisicaColumns((prev) => [...prev, ...newPair]);
        setMatrizFisica((prev) => {
            const copy: IPhysicalMatrixData = {};
            rows.forEach((row) => {
                const entry = { ...(prev[row] ?? {}) };
                newPair.forEach((col) => {
                    entry[col.id] = "";
                });
                copy[row] = entry;
            });
            return copy;
        });
    };

    const removePhysicalColumn = (id: string) => {
        // Las dos columnas base se conservan para mantener los totales.
        if (DEFAULT_PHYSICAL_COLUMNS.some((col) => col.id === id)) return;
        setMatrizFisicaColumns((prev) => prev.filter((col) => col.id !== id));
        setMatrizFisica((prev) => {
            const copy: IPhysicalMatrixData = {};
            Object.keys(prev).forEach((row) => {
                const entry = { ...prev[row] };
                delete entry[id];
                copy[row] = entry;
            });
            return copy;
        });
    };

    const renamePhysicalColumn = (id: string, label: string) => {
        const trimmed = label.trim();
        if (!trimmed) return;
        setMatrizFisicaColumns((prev) =>
            prev.map((col) => (col.id === id ? { ...col, label: trimmed } : col))
        );
    };

    const saveAsJSON = () => {
        if (!isWithinTolerance(totalProyectadoValue)) {
            toast.error(
                `El porcentaje total proyectado debe ser 100% (actual: ${formatPercentage(totalProyectadoValue)})`
            );
            return;
        }
        if (executionPercentage > 100 + PERCENTAGE_TOLERANCE) {
            toast.error(
                `El porcentaje total ejecutado no puede ser mayor al 100% (actual: ${formatPercentage(executionPercentage)})`
            );
            return;
        }
        const jsonData = {
            metadata: {
                rows: rows.length,
                columns: columns.length,
                totalExecutionPercentage: executionPercentage,
                createdAt: new Date().toISOString(),
            },
            structure: { rows, columns },
            data: {
                version: 2 as const,
                celdas: gridData,
                matrizFinanciera,
                matrizFisica,
                matrizFisicaColumns,
            },
        };
        const payload: IPlanFinancieroPayload =
            relationField === "alianza"
                ? { ...jsonData, alianza: convocatoria._id }
                : { ...jsonData, convocatoria: convocatoria._id };
        if (planFinanciero && planFinanciero._id) {
            handleUpdatePlanFinanciero(planFinanciero._id, payload);
        } else {
            handleCreatePlanFinanciero(payload);
        }
    };

    return {
        rows,
        columns,
        gridData,
        matrizFinanciera,
        matrizFisica,
        matrizFisicaColumns,
        maxPhysicalColumnPairs: columns.length,
        totalProyectadoPercentage,
        totalExecutionPercentage,
        porEjecutar,
        totalProyectadoValue,
        totalEjecutadoValue,
        executionPercentage,
        porEjecutarValue,
        editingRowNames,
        editingColumnNames,
        setEditingRowNames,
        setEditingColumnNames,
        addRow,
        addColumn,
        removeRow,
        removeColumn,
        updateCell,
        updateRowName,
        updateColumnName,
        getCellValue,
        getColumnPercentage,
        getRowTotals,
        updateFinancialEjecutadoPorCorte,
        updatePhysicalValue,
        addPhysicalColumnPair,
        removePhysicalColumn,
        renamePhysicalColumn,
        saveAsJSON,
        loadingPlanFinanciero
    };
};
