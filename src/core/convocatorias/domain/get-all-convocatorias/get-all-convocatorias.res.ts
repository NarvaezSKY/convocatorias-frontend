import { IBeneficiarioPorMunicipio } from "../upload-convocatorias";

export interface IGetAllConvocatoriasRes {
    _id: string;
    convocatoria: number | string;
    consecutivo: string;
    direccion_oficina_regional: string;
    tipo_postulacion: string;
    nuevo_estado: string;
    nombre: string;
    fecha_aprobacion: string | null;
    fecha_inicio: string | null;
    fecha_fin: string | null;
    observaciones: string | null;
    caso_o_sentencia?: string | null;
    user_id: number;
    url: string;
    valor_solicitado: number;
    valor_aprobado: number;
    valor_comprometido?: number;
    valor_pagado?: number;
    diferencia_presupuesto: number;
    users?: string[]
    departamentosDeImpacto?: string[]
    municipiosDeImpacto?: string[]
    tiposPoblacionesAtendidas?: string[]
    numeroBeneficiariosDirectos?: number
    numeroBeneficiariosIndirectos?: number
    beneficiariosPorMunicipio?: IBeneficiarioPorMunicipio[]
    programasRelacionados?: string[]
}