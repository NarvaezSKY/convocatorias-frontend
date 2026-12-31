import { usePlanFinancieroStore } from "@/app/shared/planFinanciero.store";
import { IGetPlanFinancieroByIdRes } from "@/core/planFinanciero/domain/get-by-id";
import { IUploadPlanFinancieroReq } from "@/core/planFinanciero/domain/upload";
import { IGetAlianzaPlanFinancieroByIdRes } from "@/core/AlianzasEstrategicas/domain/get-alianza-plan-financiero";
import { IUploadAlianzaPlanFinancieroReq } from "@/core/AlianzasEstrategicas/domain/upload-alianza-plan-financiero";
import {
    DEFAULT_PHYSICAL_COLUMNS,
    IFinancialMatrixData,
    IPhysicalMatrixColumn,
    IPhysicalMatrixData,
    IPlanGridData,
    isPlanDataV2,
    renameCorte,
    renameCumplimiento,
} from "@/core/planFinanciero/domain/plan-financiero-data";
import { toast } from "sonner";
import { toNumber } from "../utils/percentage";

export type IPlanFinancieroResponse = Omit<IGetPlanFinancieroByIdRes, "convocatoria">;

export type IPlanFinancieroPayload =
  | IUploadPlanFinancieroReq
  | IUploadAlianzaPlanFinancieroReq;

export interface IPlanFinancieroService {
  createPlanFinanciero(data: IPlanFinancieroPayload): Promise<void>;
  getSinglePlanFinanciero(id: string): Promise<IGetPlanFinancieroByIdRes | IGetAlianzaPlanFinancieroByIdRes>;
  updatePlanFinanciero(id: string, data: IPlanFinancieroPayload): Promise<void>;
  planFinanciero: IPlanFinancieroResponse | null;
  loading: boolean;
}

export const UsePlanFinanciero = (service?: IPlanFinancieroService) => {
  const defaultService = usePlanFinancieroStore();
  const {
    createPlanFinanciero,
    getSinglePlanFinanciero,
    updatePlanFinanciero,
    planFinanciero,
    loading,
  } = service ?? defaultService;

  const handleCreatePlanFinanciero = async (data: IPlanFinancieroPayload) => {
    try {
      await createPlanFinanciero(data);
      toast.success("Plan financiero creado correctamente");
    } catch (error) {
      console.error("Error creating plan financiero:", error);
      toast.error("Ocurrió un error al guardar el plan financiero");
    }
  };

  const handleUpdatePlanFinanciero = async (
    id: string,
    data: IPlanFinancieroPayload
  ) => {
    try {
      await updatePlanFinanciero(id, data);
      toast.success("Plan financiero actualizado correctamente");
    } catch (error) {
      console.error("Error updating plan financiero:", error);
      toast.error("Ocurrió un error al actualizar el plan financiero");
    }
  };

  const handleGetPlanFinanciero = async (id: string) => {
    try {
      const plan = await getSinglePlanFinanciero(id);

      if (!plan || Object.keys(plan).length === 0) {
        toast.error("Este proyecto no tiene plan financiero");
        return null;
      }

      return plan;
    } catch {
      toast.error("Este proyecto no tiene plan financiero");
      return null;
    }
  };

  /**
   * Adapta cualquier versión guardada al formato actual y renombra los
   * nombres antiguos ("Objetivo N" / "Mes N") a los nuevos.
   */
  const formatPlanFinancieroForInitialValues = (data: IPlanFinancieroResponse) => {
    const oldRows = data.structure?.rows ?? [];
    const oldColumns = data.structure?.columns ?? [];
    const rows = oldRows.map(renameCumplimiento);
    const columns = oldColumns.map(renameCorte);

    const rawData = data.data;
    const isV2 = isPlanDataV2(rawData);
    const legacyGrid = isV2 ? rawData.celdas : rawData;

    const gridData: IPlanGridData = {};
    rows.forEach((row, rowIdx) => {
      gridData[row] = {};
      columns.forEach((column, columnIdx) => {
        gridData[row][column] =
          legacyGrid?.[oldRows[rowIdx]]?.[oldColumns[columnIdx]] ?? {
            proyectado: "",
            ejecutado: "",
          };
      });
    });

    const rawFinancial = isV2 ? rawData.matrizFinanciera : {};
    const matrizFinanciera: IFinancialMatrixData = {};
    rows.forEach((row, rowIdx) => {
      const previous = rawFinancial?.[oldRows[rowIdx]];
      const ejecutadoPorCorte: { [corte: string]: string } = {};
      columns.forEach((column, columnIdx) => {
        ejecutadoPorCorte[column] =
          previous?.ejecutadoPorCorte?.[oldColumns[columnIdx]] ?? "";
      });
      matrizFinanciera[row] = {
        valorProyecto: previous?.valorProyecto ?? "",
        ejecutadoPorCorte,
      };
    });

    const rawPhysical = isV2 ? rawData.matrizFisica : {};
    const savedColumns = isV2 ? rawData.matrizFisicaColumns : undefined;
    const matrizFisicaColumns: IPhysicalMatrixColumn[] =
      Array.isArray(savedColumns) && savedColumns.length > 0
        ? savedColumns
        : DEFAULT_PHYSICAL_COLUMNS.map((column) => ({ ...column }));

    const matrizFisica: IPhysicalMatrixData = {};
    rows.forEach((row, rowIdx) => {
      const previous = rawPhysical?.[oldRows[rowIdx]] ?? {};
      const entry: { [columnId: string]: string } = {};
      matrizFisicaColumns.forEach((column) => {
        entry[column.id] = previous[column.id] ?? "";
      });
      // Conservar claves adicionales de planes sin matrizFisicaColumns.
      Object.keys(previous).forEach((key) => {
        if (!(key in entry)) entry[key] = previous[key] ?? "";
      });
      matrizFisica[row] = entry;
    });

    // Valor completo guardado por el backend; el redondeo es solo visual.
    const executionPercentage = toNumber(data.metadata?.totalExecutionPercentage);

    return {
      rows,
      columns,
      gridData,
      matrizFinanciera,
      matrizFisica,
      matrizFisicaColumns,
      executionPercentage,
    };
  };

  return {
    handleCreatePlanFinanciero,
    handleUpdatePlanFinanciero,
    handleGetPlanFinanciero,
    formatPlanFinancieroForInitialValues,
    planFinanciero,
    loading,
  };
};
