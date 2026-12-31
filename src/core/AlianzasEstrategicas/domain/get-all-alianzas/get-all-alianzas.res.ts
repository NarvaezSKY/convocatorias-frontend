export interface IGetAllAlianzaRes {
  _id: string;
  consecutivo: string;
  nombre: string;
  year?: number | string;
  alianza?: string;
  valor_solicitado?: number;
  valor_proyecto?: number;
  estado?: string;
  responsabilidadesDelSen?: string[];
  obligaciones?: string;
  convocatoria?: string;
  centrosVinculados?: string[];
  comunidades?: string[];
  sectorEmpresarial?: string[];
  entidadesPublicas?: string[];
  departamentosDeImpacto?: string[];
  municipiosDeImpacto?: string[];
  link?: string;
}
