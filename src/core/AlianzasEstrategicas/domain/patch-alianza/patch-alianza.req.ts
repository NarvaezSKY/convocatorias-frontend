export interface IPatchAlianzaReq {
  consecutivo?: string;
  nombre?: string;
  year?: number | string;
  alianza?: string;
  valor_solicitado?: number | string;
  valor_proyecto?: number | string;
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
