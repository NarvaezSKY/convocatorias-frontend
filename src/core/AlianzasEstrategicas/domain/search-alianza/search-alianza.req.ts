export interface ISearchAlianzaReq {
  _id?: string;
  consecutivo?: string | string[];
  nombre?: string | string[];
  year?: string | number | string[];
  alianza?: string | string[];
  valor_solicitado?: string | number;
  valor_proyecto?: string | number;
  estado?: string | string[];
  responsabilidadesDelSen?: string | string[];
  obligaciones?: string | string[];
  convocatoria?: string | string[];
  centrosVinculados?: string | string[];
  comunidades?: string | string[];
  sectorEmpresarial?: string | string[];
  entidadesPublicas?: string | string[];
  departamentosDeImpacto?: string | string[];
  municipiosDeImpacto?: string | string[];
  link?: string | string[];
}
