import { IPlanFinancieroData } from "../plan-financiero-data";

export interface IUploadPlanFinancieroReq {
  convocatoria: string;
  metadata: {
    rows: number;
    columns: number;
    totalExecutionPercentage: number;
    valorTotalProyecto?: number;
    createdAt?: string;
  };
  structure: {
    rows: string[];
    columns: string[];
  };
  data: IPlanFinancieroData;
}
