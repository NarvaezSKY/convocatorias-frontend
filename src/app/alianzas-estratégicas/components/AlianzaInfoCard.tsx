import { Card, CardBody, CardHeader, Divider } from "@heroui/react";
import { HiDocumentText, HiOfficeBuilding } from "react-icons/hi";
import { BsFileEarmarkText } from "react-icons/bs";
import { IGetAllAlianzaRes } from "@/core/AlianzasEstrategicas/domain/get-all-alianzas";
import { formatCurrency } from "../utils/formatCurrency";
import { renderList } from "./AlianzaPlanCard";

interface AlianzaInfoCardProps {
  alianza: IGetAllAlianzaRes;
}

const InfoBox = ({
  label,
  children,
  icon,
}: {
  label: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}) => (
  <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
    <div className="flex items-center gap-2 mb-2">
      {icon}
      <p className="text-xs text-default-500 font-semibold">{label}</p>
    </div>
    <div className="text-sm wrap-break-word">{children}</div>
  </div>
);

export function AlianzaInfoCard({ alianza }: AlianzaInfoCardProps) {
  return (
    <Card className="bg-default-100">
      <CardHeader className="flex flex-col gap-1 pb-4">
        <h2 className="text-2xl font-bold text-success dark:text-success">
          Información de la Alianza
        </h2>
        {alianza.consecutivo && (
          <p className="text-sm text-default-500">{alianza.consecutivo}</p>
        )}
      </CardHeader>
      <Divider />
      <CardBody className="gap-4 p-6">
        <div className="bg-white dark:bg-default-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <HiDocumentText className="text-2xl text-primary mt-1 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-default-500 font-semibold mb-1">NOMBRE DE LA ALIANZA</p>
              <p className="text-base font-medium wrap-break-word">{alianza.nombre || "N/A"}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InfoBox
            label="CONSECUTIVO"
            icon={<BsFileEarmarkText className="text-lg text-primary" />}
          >
            {alianza.consecutivo || "N/A"}
          </InfoBox>

          <InfoBox
            label="AÑO"
            icon={<BsFileEarmarkText className="text-lg text-primary" />}
          >
            {alianza.year || "N/A"}
          </InfoBox>

          <InfoBox
            label="CONVOCATORIA"
            icon={<BsFileEarmarkText className="text-lg text-primary" />}
          >
            {alianza.convocatoria || "N/A"}
          </InfoBox>

          <InfoBox
            label="ALIANZA"
            icon={<BsFileEarmarkText className="text-lg text-primary" />}
          >
            {alianza.alianza || "N/A"}
          </InfoBox>

          <InfoBox
            label="CENTROS VINCULADOS"
            icon={<HiOfficeBuilding className="text-lg text-warning" />}
          >
            {renderList(alianza.centrosVinculados)}
          </InfoBox>
        </div>

        {alianza.valor_solicitado !== undefined && (
          <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
            <p className="text-xs text-default-500 font-semibold mb-2">VALOR SOLICITADO</p>
            <p className="text-base font-semibold wrap-break-word">
              {formatCurrency(alianza.valor_solicitado)}
            </p>
          </div>
        )}

        {alianza.valor_proyecto !== undefined && (
          <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
            <p className="text-xs text-default-500 font-semibold mb-2">VALOR DEL PROYECTO</p>
            <p className="text-base font-semibold wrap-break-word">
              {formatCurrency(alianza.valor_proyecto)}
            </p>
          </div>
        )}

        {alianza.link && (
          <div className="bg-white dark:bg-default-100 rounded-lg p-4 shadow-sm">
            <p className="text-xs text-default-500 font-semibold mb-2">LINK</p>
            <a
              className="text-sm text-primary underline break-all"
              href={alianza.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              {alianza.link}
            </a>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
