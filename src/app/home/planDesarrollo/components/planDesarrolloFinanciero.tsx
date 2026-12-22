
import { Card, CardHeader, CardBody, Input } from "@heroui/react";
import { IFinancialMatrixData } from "@/core/planFinanciero/domain/plan-financiero-data";
import {
    calculateAmount,
    formatMoney,
    numberForInput,
    toNumber,
} from "../utils/percentage";

interface ProjectFinancialMatrixProps {
  valorTotalProyecto: number;
  /** Total ejecutado completo guardado en metadata; las celdas solo son el desglose. */
  executionPercentage: number;
  cumplimientos: string[];
  cortes: string[];
  porcentajesEjecutado: number[][];
  matrizFinanciera: IFinancialMatrixData;
  onEjecutadoPorCorteChange: (cumplimiento: string, corte: string, value: string) => void;
}

export function ProjectFinancialMatrix({
  valorTotalProyecto,
  executionPercentage,
  cumplimientos,
  cortes,
  porcentajesEjecutado,
  matrizFinanciera,
  onEjecutadoPorCorteChange,
}: ProjectFinancialMatrixProps) {
  const getEjecutadoOverride = (cumplimiento: string, corte: string) =>
    matrizFinanciera[cumplimiento]?.ejecutadoPorCorte?.[corte];
  // El total ejecutado sale del metadata completo (90,54255422222222%),
  // no de la suma redondeada de las celdas (90,54%).
  const totalEjecutado = calculateAmount(valorTotalProyecto, executionPercentage);
  const totalPorComprometer = valorTotalProyecto - totalEjecutado;

  const baseEjecutado = (actIdx: number, corteIdx: number) => {
    return calculateAmount(
      valorTotalProyecto,
      porcentajesEjecutado[actIdx]?.[corteIdx] || 0
    );
  };

  const hasOverride = (actIdx: number, corteIdx: number) => {
    const override = getEjecutadoOverride(cumplimientos[actIdx], cortes[corteIdx]);
    return override !== undefined && override !== "";
  };

  // Las sobrescrituras se respetan; el resto se escala para que el desglose
  // cuadre con el total exacto del metadata.
  const sumaSobrescrituras = cumplimientos.reduce(
    (total, _, actIdx) =>
      total +
      cortes.reduce(
        (acc, __, corteIdx) =>
          acc + (hasOverride(actIdx, corteIdx)
            ? toNumber(getEjecutadoOverride(cumplimientos[actIdx], cortes[corteIdx]))
            : 0),
        0
      ),
    0
  );
  const sumaCalculada = cumplimientos.reduce(
    (total, _, actIdx) =>
      total +
      cortes.reduce(
        (acc, __, corteIdx) =>
          acc + (hasOverride(actIdx, corteIdx) ? 0 : baseEjecutado(actIdx, corteIdx)),
        0
      ),
    0
  );
  const factor =
    sumaCalculada > 0
      ? Math.max(totalEjecutado - sumaSobrescrituras, 0) / sumaCalculada
      : 1;

  const getEjecutado = (actIdx: number, corteIdx: number) =>
    hasOverride(actIdx, corteIdx)
      ? toNumber(getEjecutadoOverride(cumplimientos[actIdx], cortes[corteIdx]))
      : baseEjecutado(actIdx, corteIdx) * factor;

  const totalesPorCorte = cortes.map((_, corteIdx) =>
    cumplimientos.reduce(
      (acc, _, actIdx) => acc + getEjecutado(actIdx, corteIdx),
      0
    )
  );

  return (
    <Card className="mt-8">
      <CardHeader className="flex items-center justify-between">
        <div className="font-bold">Matriz Financiera</div>
        <div className="flex items-end flex-col justify-end gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold">Valor total del proyecto:</span>
            <Input
              className="w-48"
              isDisabled
              radius="sm"
              value={formatMoney(valorTotalProyecto)}
              variant="bordered"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">Total ejecutado hasta la fecha:</span>
            <Input
              className="w-48"
              isDisabled
              radius="sm"
              value={formatMoney(totalEjecutado)}
              variant="bordered"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">Valor por comprometer:</span>
            <Input
              className="w-48"
              isDisabled
              radius="sm"
              value={formatMoney(totalPorComprometer)}
              variant="bordered"
            />
          </div>
        </div>
      </CardHeader>
      <CardBody>
        <div className="overflow-x-auto">
          <table className="min-w-max border-collapse w-full text-sm">
            <thead>
              <tr>
                <th className="border px-2 py-1 bg-gray-100">
                  Cumplimiento objetivo
                </th>
                <th className="border px-2 py-1 bg-gray-100">Valor proyecto</th>
                <th
                  className="border px-2 py-1 bg-gray-100"
                  colSpan={cortes.length}
                >
                  Valor ejecutado por corte
                </th>
              </tr>
              <tr>
                <th className="border px-2 py-1" />
                <th className="border px-2 py-1" />
                {cortes.map((corte) => (
                  <th key={corte} className="border px-2 py-1 bg-gray-50">
                    {corte}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cumplimientos.map((cumplimiento, actIdx) => {
                return (
                  <tr key={cumplimiento}>
                    <td className="border px-2 py-1">{cumplimiento}</td>
                    <td className="border px-2 py-1 bg-yellow-100 font-semibold">
                      <Input
                        aria-label={`Valor proyecto de ${cumplimiento}`}
                        className="w-40"
                        isDisabled
                        radius="sm"
                        size="sm"
                        startContent="$"
                        step="any"
                        type="number"
                        value={numberForInput(valorTotalProyecto)}
                        variant="flat"
                      />
                    </td>
                    {cortes.map((corte, corteIdx) => {
                      const override = getEjecutadoOverride(cumplimiento, corte);
                      return (
                        <td
                          key={corte}
                          className={`border px-2 py-1 ${getEjecutado(actIdx, corteIdx) > 0
                              ? "bg-default-400 text-white"
                              : ""
                            }`}
                        >
                          <Input
                            aria-label={`Valor ejecutado de ${cumplimiento} en ${corte}`}
                            className="w-36"
                            min={0}
                            radius="sm"
                            size="sm"
                            startContent="$"
                            step="any"
                            type="number"
                            value={override ?? ""}
                            variant="flat"
                            onValueChange={(value) =>
                              onEjecutadoPorCorteChange(cumplimiento, corte, value)
                            }
                          />
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              <tr>
                <td className="border px-2 py-1 font-bold bg-gray-50" />
                <td className="border px-2 py-1 font-bold bg-gray-50" />
                {totalesPorCorte.map((total, idx) => (
                  <td
                    key={idx}
                    className="border px-2 py-1 font-bold bg-gray-50"
                  >
                    {formatMoney(total)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}
