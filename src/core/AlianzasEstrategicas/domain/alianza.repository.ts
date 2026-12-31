import { IGetAllAlianzaRes } from "./get-all-alianzas";
import { IUploadAlianzaReq } from "./upload-alianza";
import { IPatchAlianzaReq } from "./patch-alianza";
import { ISearchAlianzaReq } from "./search-alianza";

export interface IAlianzaRepository {
  getAllAlianzas(): Promise<IGetAllAlianzaRes[]>;
  searchAlianzas(data: ISearchAlianzaReq, signal?: AbortSignal): Promise<IGetAllAlianzaRes[]>;
  uploadAlianza(data: IUploadAlianzaReq): Promise<any>;
  deleteAlianza(id: string): Promise<any>;
  getSingleAlianza(id: string): Promise<IGetAllAlianzaRes>;
  patchAlianza(id: string, data: IPatchAlianzaReq): Promise<any>;
}
