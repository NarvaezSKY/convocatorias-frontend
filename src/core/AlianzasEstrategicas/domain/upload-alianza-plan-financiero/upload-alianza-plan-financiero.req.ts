import { IUploadPlanFinancieroReq } from "@/core/planFinanciero/domain/upload";

export interface IUploadAlianzaPlanFinancieroReq
  extends Omit<IUploadPlanFinancieroReq, "convocatoria"> {
  alianza: string;
}
