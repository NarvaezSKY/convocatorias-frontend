import { IGetAlianzaPlanFinancieroByIdRes } from "./get-alianza-plan-financiero";
import { IUploadAlianzaPlanFinancieroReq } from "./upload-alianza-plan-financiero";

export interface IAlianzaPlanFinancieroRepository {
  getSinglePlanFinanciero(id: string): Promise<IGetAlianzaPlanFinancieroByIdRes>;
  createPlanFinanciero(data: IUploadAlianzaPlanFinancieroReq): Promise<any>;
  updatePlanFinanciero(id: string, data: IUploadAlianzaPlanFinancieroReq): Promise<any>;
}
