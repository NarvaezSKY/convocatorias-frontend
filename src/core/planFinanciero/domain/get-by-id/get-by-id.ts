import { IGetAllConvocatoriasRes } from "@/core/convocatorias/domain/get-all-convocatorias";
import { IPlanFinancieroData } from "../plan-financiero-data";

export interface IGetPlanFinancieroByIdRes {
  _id: string;
  convocatoria: IGetAllConvocatoriasRes;
  metadata: {
    rows: number;
    columns: number;
    totalExecutionPercentage: number;
    valorTotalProyecto?: number;
    createdAt: string;
  };
  structure: {
    rows: string[];
    columns: string[];
  };
  data: IPlanFinancieroData;
  createdAt: string;
  updatedAt: string;
  __v: number;
}
