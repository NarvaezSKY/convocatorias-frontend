import {
    Card,
    CardBody,
    CardHeader,
    Chip,
    Divider,
} from "@heroui/react";
import { MdLocationOn, MdDateRange, MdDescription } from "react-icons/md";
import { HiDocumentText, HiOfficeBuilding } from "react-icons/hi";
import { BsFileEarmarkText } from "react-icons/bs";
import { IoMdPeople } from "react-icons/io";
import { formatCurrency } from "../utils/FormatCurrency";
import { ImpactMap } from "./ImpactMap";

interface ProjectInfoCardProps {
    project: any;
}

const toBeneficiariosNumber = (value: unknown): number | null => {
    if (value === null || value === undefined || value === "") {
        return null;
    }

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
};

const toLocationList = (value: unknown): string[] => {
    if (!value) {
        return [];
    }
    if (Array.isArray(value)) {
        return value
            .filter((item): item is string => typeof item === "string")
            .map((item) => item.trim())
            .filter(Boolean);
    }
    if (typeof value === "string") {
        return value
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);
    }
    return [];
};

export function ProjectInfoCard({ project }: ProjectInfoCardProps) {
    const beneficiariosDirectos = toBeneficiariosNumber(project?.numeroBeneficiariosDirectos);
    const beneficiariosIndirectos = toBeneficiariosNumber(project?.numeroBeneficiariosIndirectos);
    const hasBudgetValues =
        project?.valor_solicitado !== undefined ||
        project?.valor_aprobado !== undefined ||
        project?.valor_comprometido !== undefined ||
        project?.valor_pagado !== undefined ||
        project?.diferencia_presupuesto !== undefined;

    const departamentosList = toLocationList(project?.departamentosDeImpacto);
    const municipiosList = toLocationList(project?.municipiosDeImpacto);
    const hasUbicacion = departamentosList.length > 0 || municipiosList.length > 0;
    const beneficiariosPorMunicipio: Array<{
        municipio?: string;
        directos?: number;
        indirectos?: number;
    }> = Array.isArray(project?.beneficiariosPorMunicipio)
        ? project.beneficiariosPorMunicipio
        : [];

    return (
        <Card className="bg-default-100">
            <CardHeader className="flex gap-3 pb-4">
                <div className="flex flex-col w-full">
                    <h2 className="text-2xl font-bold text-success dark:text-success">
                        Información del Proyecto
                    </h2>
                    <p className="text-sm text-default-500">{project?.consecutivo}</p>
                </div>
            </CardHeader>
            <Divider />
            <CardBody className="gap-6 p-6">
                {/* Nombre del Proyecto */}
                <div className="bg-white dark:bg-default-100 rounded-xl p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                        <HiDocumentText className="text-2xl text-primary mt-1 shrink-0" />
                        <div className="flex-1 min-w-0">
                            <p className="text-xs text-default-500 font-semibold mb-1">
                                NOMBRE DEL PROYECTO
                            </p>
                            <p className="text-base font-medium wrap-break-word">
                                {project?.nombre}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Grid de información principal */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Año */}
                    <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <BsFileEarmarkText className="text-lg text-primary" />
                            <p className="text-xs text-default-500 font-semibold">AÑO</p>
                        </div>
                        <p className="text-sm wrap-break-word">{project?.year || "N/A"}</p>
                    </div>

                    {/* Convocatoria */}
                    <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <BsFileEarmarkText className="text-lg text-primary" />
                            <p className="text-xs text-default-500 font-semibold">CONVOCATORIA</p>
                        </div>
                        <p className="text-sm wrap-break-word">{project?.convocatoria || "N/A"}</p>
                    </div>

                    {/* Centro de Formación */}
                    <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <HiOfficeBuilding className="text-lg text-warning" />
                            <p className="text-xs text-default-500 font-semibold">
                                CENTRO DE FORMACIÓN
                            </p>
                        </div>
                        <p className="text-sm wrap-break-word">
                            {project?.direccion_oficina_regional}
                        </p>
                    </div>

                    {/* Mecanismo */}
                    <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <BsFileEarmarkText className="text-lg text-secondary" />
                            <p className="text-xs text-default-500 font-semibold">MECANISMO</p>
                        </div>
                        <Chip color="secondary" size="sm" variant="flat">
                            {project?.tipo_postulacion}
                        </Chip>
                    </div>

                    {/* Estado */}
                    <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <MdDescription className="text-lg text-success" />
                            <p className="text-xs text-default-500 font-semibold">ESTADO</p>
                        </div>
                        <Chip color="success" size="sm" variant="flat">
                            {project?.nuevo_estado}
                        </Chip>
                    </div>

                    {/* Caso o sentencia */}
                    <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <MdDescription className="text-lg text-primary" />
                            <p className="text-xs text-default-500 font-semibold">CASO O SENTENCIA</p>
                        </div>
                        <p className="text-sm wrap-break-word">{project?.caso_o_sentencia || "N/A"}</p>
                    </div>

                    {/* Fechas */}
                    <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <MdDateRange className="text-lg text-danger" />
                            <p className="text-xs text-default-500 font-semibold">PERÍODO</p>
                        </div>
                        <div className="flex flex-col gap-1 text-sm">
                            <p>
                                <span className="font-medium">Inicio:</span>{" "}
                                {project?.fecha_inicio || "N/A"}
                            </p>
                            <p>
                                <span className="font-medium">Aprobación:</span>{" "}
                                {project?.fecha_aprobacion || "N/A"}
                            </p>
                            <p>
                                <span className="font-medium">Fin:</span>{" "}
                                {project?.fecha_fin || "N/A"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Presupuesto */}
                {hasBudgetValues && (
                    <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
                        <p className="text-xs text-default-500 font-semibold mb-2">
                            PRESUPUESTO
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-sm">
                            <div>
                                <p className="text-default-500">Solicitado</p>
                                <p className="font-semibold wrap-break-word">
                                    {project?.valor_solicitado != null
                                        ? formatCurrency(project.valor_solicitado)
                                        : "N/A"}
                                </p>
                            </div>
                            <div>
                                <p className="text-default-500">Aprobado</p>
                                <p className="font-semibold wrap-break-word">
                                    {project?.valor_aprobado != null
                                        ? formatCurrency(project.valor_aprobado)
                                        : "N/A"}
                                </p>
                            </div>
                            <div>
                                <p className="text-default-500">Comprometido</p>
                                <p className="font-semibold wrap-break-word">
                                    {project?.valor_comprometido != null
                                        ? formatCurrency(project.valor_comprometido)
                                        : "N/A"}
                                </p>
                            </div>
                            <div>
                                <p className="text-default-500">Pagado</p>
                                <p className="font-semibold wrap-break-word">
                                    {project?.valor_pagado != null
                                        ? formatCurrency(project.valor_pagado)
                                        : "N/A"}
                                </p>
                            </div>
                            <div>
                                <p className="text-default-500">Diferencia</p>
                                <p className="font-semibold wrap-break-word">
                                    {project?.diferencia_presupuesto != null
                                        ? formatCurrency(project.diferencia_presupuesto)
                                        : "N/A"}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* URL */}
                {project?.url && (
                    <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
                        <p className="text-xs text-default-500 font-semibold mb-2">URL</p>
                        <a
                            className="text-sm text-primary underline break-all"
                            href={project.url}
                            rel="noopener noreferrer"
                            target="_blank"
                        >
                            {project.url}
                        </a>
                    </div>
                )}

                {/* Observaciones */}
                {project?.observaciones && (
                    <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <MdDescription className="text-lg text-default-400" />
                            <p className="text-xs text-default-500 font-semibold">
                                OBSERVACIONES
                            </p>
                        </div>
                        <p className="text-sm wrap-break-word text-default-700">
                            {project?.observaciones}
                        </p>
                    </div>
                )}

                {/* Programas relacionados */}
                {project?.programasRelacionados && (
                    <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
                        <p className="text-xs text-default-500 font-semibold mb-2">
                            PROGRAMAS DE FORMACION INVOLUCRADOS
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {Array.isArray(project.programasRelacionados) ? (
                                project.programasRelacionados.map((programa: string, idx: number) => (
                                    <Chip key={idx} color="primary" size="sm" variant="flat">
                                        {programa}
                                    </Chip>
                                ))
                            ) : (
                                <p className="text-sm wrap-break-word">
                                    {project.programasRelacionados}
                                </p>
                            )}
                        </div>
                    </div>
                )}

                <Divider className="my-2" />

                {/* Sección de Impacto */}
                <div className="space-y-4">
                    <h3 className="text-lg font-bold text-primary-700 dark:text-primary-400 flex items-center gap-2">
                        <MdLocationOn className="text-2xl" />
                        Impacto Geográfico y Social
                    </h3>

                    {/* Mapa + Beneficiarios */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm md:col-span-2">
                            {project?.consecutivo && (
                                <p className="text-sm font-semibold text-default-700 mb-2">
                                    {project.consecutivo}
                                </p>
                            )}
                            <div className="flex items-center justify-between gap-2 mb-2">
                                <p className="text-xs text-default-500 font-semibold">
                                    UBICACIÓN GEOGRÁFICA
                                </p>
                                <p className="text-xs text-default-500">
                                    Departamentos:{" "}
                                    <span className="font-semibold">{departamentosList.length}</span>
                                    {" · "}
                                    Municipios:{" "}
                                    <span className="font-semibold">{municipiosList.length}</span>
                                </p>
                            </div>
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                <MdLocationOn className="text-base text-primary" />
                                {departamentosList.length > 0 ? (
                                    departamentosList.map((dept) => (
                                        <Chip key={dept} color="primary" size="sm" variant="flat">
                                            {dept}
                                        </Chip>
                                    ))
                                ) : (
                                    <span className="text-sm text-default-500">
                                        Departamento: 0
                                    </span>
                                )}
                            </div>
                            <div className="h-80 md:h-96 w-full overflow-hidden rounded-lg">
                                <ImpactMap
                                    departamentos={project?.departamentosDeImpacto}
                                    municipios={project?.municipiosDeImpacto}
                                />
                            </div>
                            {!hasUbicacion && (
                                <p className="text-xs text-default-400 mt-2">
                                    El proyecto no registra departamento o municipio de impacto.
                                </p>
                            )}
                        </div>

                        <div className="bg-linear-to-r from-success-50 to-primary-50 dark:from-success-900/20 dark:to-primary-900/20 rounded-lg p-4 shadow-sm flex flex-col justify-center gap-6 md:col-span-1">
                            <div className="flex items-center justify-center gap-2">
                                <IoMdPeople className="text-2xl text-success" />
                                <p className="text-xs text-default-500 font-semibold">
                                    NÚMERO DE BENEFICIARIOS
                                </p>
                            </div>
                            <div className="flex flex-col gap-6">
                                <div className="text-center">
                                    <p className={`font-bold text-success ${beneficiariosDirectos && beneficiariosDirectos > 0 ? "text-4xl" : "text-xl sm:text-2xl"}`}>
                                        {beneficiariosDirectos && beneficiariosDirectos > 0
                                            ? beneficiariosDirectos.toLocaleString("es-CO")
                                            : "No se registra"}
                                    </p>
                                    <p className="text-xs text-default-500 mt-1">Directos</p>
                                </div>
                                <div className="text-center">
                                    <p className={`font-bold text-primary ${beneficiariosIndirectos && beneficiariosIndirectos > 0 ? "text-4xl" : "text-xl sm:text-2xl"}`}>
                                        {beneficiariosIndirectos && beneficiariosIndirectos > 0
                                            ? beneficiariosIndirectos.toLocaleString("es-CO")
                                            : "No se registra"}
                                    </p>
                                    <p className="text-xs text-default-500 mt-1">Indirectos</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {/* Tipos de Población */}
                        {project?.tiposPoblacionesAtendidas && (
                            <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
                                <p className="text-xs text-default-500 font-semibold mb-2">
                                    POBLACIONES BENEFICIADAS
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {Array.isArray(project.tiposPoblacionesAtendidas) ? (
                                        project.tiposPoblacionesAtendidas.map((tipo: string, idx: number) => (
                                            <Chip key={idx} color="secondary" size="sm" variant="flat">
                                                {tipo}
                                            </Chip>
                                        ))
                                    ) : (
                                        <p className="text-sm">{project.tiposPoblacionesAtendidas}</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Detalle de beneficiarios por municipio */}
                        {beneficiariosPorMunicipio.length > 0 && (
                            <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm md:col-span-2">
                                <p className="text-xs text-default-500 font-semibold mb-2">
                                    BENEFICIARIOS POR MUNICIPIO
                                </p>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="text-left text-default-500 border-b border-default-200">
                                                <th className="py-1 pr-2 font-medium">Municipio</th>
                                                <th className="py-1 px-2 font-medium text-right">Directos</th>
                                                <th className="py-1 pl-2 font-medium text-right">Indirectos</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {beneficiariosPorMunicipio.map((item, idx) => (
                                                <tr
                                                    key={`${item.municipio ?? "municipio"}-${idx}`}
                                                    className="border-b border-default-100 last:border-0"
                                                >
                                                    <td className="py-1 pr-2 wrap-break-word">
                                                        {item.municipio || "N/A"}
                                                    </td>
                                                    <td className="py-1 px-2 text-right font-semibold text-success">
                                                        {(Number(item.directos) === 0 ? "No se registra" : Number(item.directos).toLocaleString("es-CO"))}
                                                    </td>
                                                    <td className="py-1 pl-2 text-right font-semibold text-primary">
                                                        {(Number(item.indirectos) === 0 ? "No se registra" : Number(item.indirectos).toLocaleString("es-CO"))}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </CardBody>
        </Card>
    );
}
