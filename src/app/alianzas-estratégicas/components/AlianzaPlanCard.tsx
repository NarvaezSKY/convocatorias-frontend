import { Card, CardBody, CardHeader, Chip, Divider } from "@heroui/react";
import { MdLocationOn } from "react-icons/md";
import { IGetAllAlianzaRes } from "@/core/AlianzasEstrategicas/domain/get-all-alianzas";
import { ImpactMap } from "@/app/home/components/ImpactMap";

export const renderList = (value?: string[]) => {
  if (!Array.isArray(value) || value.length === 0) return "N/A";
  return (
    <div className="flex flex-wrap gap-1">
      {value.map((item, idx) => (
        <Chip key={`${item}-${idx}`} size="sm" variant="flat" color="primary">
          {item}
        </Chip>
      ))}
    </div>
  );
};

const toLocationList = (value: unknown): string[] => {
  if (!value) return [];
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

const getEstadoColor = (estado?: string): "success" | "secondary" | "warning" =>
  estado === "aprobado" ? "success" : estado === "terminado" ? "secondary" : "warning";

const DetailSection = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm space-y-2">
    <h3 className="text-xs font-semibold uppercase tracking-wide text-default-500">{title}</h3>
    {children}
  </div>
);

interface AlianzaPlanCardProps {
  alianza: IGetAllAlianzaRes;
}

export function AlianzaPlanCard({ alianza }: AlianzaPlanCardProps) {
  const departamentosList = toLocationList(alianza.departamentosDeImpacto);
  const municipiosList = toLocationList(alianza.municipiosDeImpacto);
  const hasUbicacion = departamentosList.length > 0 || municipiosList.length > 0;

  return (
    <Card className="bg-default-100">
      <CardHeader className="pb-2">
        <h2 className="text-2xl font-bold text-success dark:text-success">
          Plan de Desarrollo de la Alianza
        </h2>
      </CardHeader>
      <Divider />
      <CardBody className="gap-4 p-6">
        <DetailSection title="Estado">
          <Chip size="sm" variant="flat" color={getEstadoColor(alianza.estado)}>
            {alianza.estado || "N/A"}
          </Chip>
        </DetailSection>

        <DetailSection title="Responsabilidades del SENA">
          {renderList(alianza.responsabilidadesDelSen)}
        </DetailSection>

        <DetailSection title="Obligaciones">
          <p className="text-sm text-default-700 whitespace-pre-wrap wrap-break-word">
            {alianza.obligaciones || "N/A"}
          </p>
        </DetailSection>

        <DetailSection title="Comunidades">
          {renderList(alianza.comunidades)}
        </DetailSection>

        <DetailSection title="Sector empresarial">
          {renderList(alianza.sectorEmpresarial)}
        </DetailSection>

        <DetailSection title="Entidades públicas">
          {renderList(alianza.entidadesPublicas)}
        </DetailSection>

        <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-primary-700 dark:text-primary-400 flex items-center gap-2">
            <MdLocationOn className="text-2xl" />
            Impacto Geográfico y Social
          </h3>

          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-default-500 font-semibold">UBICACIÓN GEOGRÁFICA</p>
            <p className="text-xs text-default-500">
              Departamentos: <span className="font-semibold">{departamentosList.length}</span>
              {" · "}
              Municipios: <span className="font-semibold">{municipiosList.length}</span>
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
              <span className="text-sm text-default-500">Departamento: 0</span>
            )}
          </div>

          {municipiosList.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-default-500 font-semibold">
                {municipiosList.length === 1 ? "MUNICIPIO" : "MUNICIPIOS"}
              </span>
              {municipiosList.map((municipio, idx) => (
                <Chip key={`${municipio}-${idx}`} color="success" size="sm" variant="flat">
                  {municipio}
                </Chip>
              ))}
            </div>
          )}

          <div className="h-80 md:h-96 w-full overflow-hidden rounded-lg">
            <ImpactMap
              departamentos={alianza.departamentosDeImpacto}
              municipios={alianza.municipiosDeImpacto}
            />
          </div>

          {!hasUbicacion && (
            <p className="text-xs text-default-400 mt-2">
              La alianza no registra departamento o municipio de impacto.
            </p>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
