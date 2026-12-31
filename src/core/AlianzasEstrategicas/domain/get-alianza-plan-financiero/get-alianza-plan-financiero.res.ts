import { IGetPlanFinancieroByIdRes } from "@/core/planFinanciero/domain/get-by-id";
import { IGetAllAlianzaRes } from "../get-all-alianzas";

export interface IGetAlianzaPlanFinancieroByIdRes
  extends Omit<IGetPlanFinancieroByIdRes, "convocatoria"> {
  alianza: IGetAllAlianzaRes | string;
}
