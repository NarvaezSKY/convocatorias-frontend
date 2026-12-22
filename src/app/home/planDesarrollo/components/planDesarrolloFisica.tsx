import { useState } from "react";
import { Card, CardHeader, CardBody, Input, Button, Tooltip } from "@heroui/react";
import { FaRegPlusSquare } from "react-icons/fa";
import { RiDeleteBin2Line } from "react-icons/ri";
import {
  DEFAULT_PHYSICAL_COLUMNS,
  IPhysicalMatrixColumn,
  IPhysicalMatrixData,
} from "@/core/planFinanciero/domain/plan-financiero-data";
import { formatPercentage, toNumber } from "../utils/percentage";

interface ProjectPhysicalMatrixProps {
  cumplimientos: string[];
  columns: IPhysicalMatrixColumn[];
  matrizFisica: IPhysicalMatrixData;
  /** Máximo de pares (programado + avance) = número de cortes de las demás matrices. */
  maxColumnPairs: number;
  onCellChange: (cumplimiento: string, columnId: string, value: string) => void;
  onAddRow: () => void;
  onRemoveRow: (index: number) => void;
  onAddColumnsPair: () => void;
  onRemoveColumn: (id: string) => void;
  onRenameColumn: (id: string, label: string) => void;
}

export function ProjectPhysicalMatrix({
  cumplimientos,
  columns,
  matrizFisica,
  maxColumnPairs,
  onCellChange,
  onAddRow,
  onRemoveRow,
  onAddColumnsPair,
  onRemoveColumn,
  onRenameColumn,
}: ProjectPhysicalMatrixProps) {
  const [editingColumnLabels, setEditingColumnLabels] = useState<{ [id: string]: string }>({});

  const programadoCount = columns.filter((column) => column.type === "programado").length;
  const avanceCount = columns.filter((column) => column.type === "avance").length;
  const canAddPair = programadoCount < maxColumnPairs && avanceCount < maxColumnPairs;

  const cellValue = (cumplimiento: string, columnId: string) =>
    matrizFisica[cumplimiento]?.[columnId] ?? "";

  const totalByColumn = (columnId: string) =>
    cumplimientos.reduce(
      (acc, cumplimiento) => acc + toNumber(cellValue(cumplimiento, columnId)),
      0
    );

  // Ambos porcentajes se digitan manualmente; no se toman de la cuadrícula.
  const totalProgramado = columns
    .filter((column) => column.type === "programado")
    .reduce((acc, column) => acc + totalByColumn(column.id), 0);
  const totalAvance = columns
    .filter((column) => column.type === "avance")
    .reduce((acc, column) => acc + totalByColumn(column.id), 0);

  return (
    <Card className="mt-8">
      <CardHeader className="flex items-center justify-between">
        <div className="font-bold">Ejecución física</div>
        <div className="flex items-end flex-col justify-end gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold">Avance general total:</span>
            <Input
              className="w-40"
              isDisabled
              radius="sm"
              value={formatPercentage(totalAvance)}
              variant="bordered"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">Por ejecutar:</span>
            <Input
              className="w-40"
              isDisabled
              radius="sm"
              value={formatPercentage(totalProgramado - totalAvance)}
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
                <th className="border px-2 py-1 bg-gray-100 p-0">
                  <div className="flex">
                    <div className="flex-1 p-2 font-semibold">
                      Cumplimiento objetivo
                    </div>
                    <Tooltip classNames={{ content: "text-white" }} color="success" content="Agregar cumplimiento objetivo" placement="top">
                      <Button
                        className="h-10 w-8 p-0 rounded-none border-l"
                        color="success"
                        size="sm"
                        variant="ghost"
                        aria-label="Agregar cumplimiento objetivo"
                        onClick={onAddRow}
                      >
                        <FaRegPlusSquare className="w-4 h-4" />
                      </Button>
                    </Tooltip>
                  </div>
                </th>
                {columns.map((column) => {
                  const isDefault = DEFAULT_PHYSICAL_COLUMNS.some(
                    (col) => col.id === column.id
                  );
                  return (
                    <th key={column.id} className="border p-0 bg-gray-100">
                      <div className="flex">
                        <Input
                          className="border-0 rounded-none bg-transparent font-semibold text-center"
                          radius="none"
                          value={editingColumnLabels[column.id] ?? column.label}
                          variant="flat"
                          onBlur={() => {
                            const newLabel = editingColumnLabels[column.id];
                            if (newLabel && newLabel !== column.label) {
                              onRenameColumn(column.id, newLabel);
                            }
                            setEditingColumnLabels((prev) => {
                              const copy = { ...prev };
                              delete copy[column.id];
                              return copy;
                            });
                          }}
                          onChange={(e) =>
                            setEditingColumnLabels((prev) => ({
                              ...prev,
                              [column.id]: e.target.value,
                            }))
                          }
                        />
                        {!isDefault && (
                          <Tooltip classNames={{ content: "text-white" }} color="success" content={`Eliminar columna ${column.label}`} placement="top">
                            <Button
                              className="h-10 w-8 p-0 rounded-none border-l text-danger hover:text-white"
                              color="danger"
                              size="sm"
                              variant="ghost"
                              aria-label={`Eliminar columna ${column.label}`}
                              onClick={() => onRemoveColumn(column.id)}
                            >
                              <RiDeleteBin2Line className="w-5 h-5" />
                            </Button>
                          </Tooltip>
                        )}
                      </div>
                    </th>
                  );
                })}
                <th className="border px-2 py-1 bg-gray-100">
                  <div className="flex">
                    <Tooltip
                      classNames={{ content: "text-white" }}
                      color="success"
                      content={
                        canAddPair
                          ? "Agregar Programado al corte y Avance general para el siguiente corte"
                          : `Agrega más cortes (hay ${maxColumnPairs}) para habilitar nuevas columnas`
                      }
                      placement="top"
                    >
                      <span>
                        <Button
                          className="h-10 w-8 p-0"
                          color="success"
                          isDisabled={!canAddPair}
                          size="sm"
                          variant="ghost"
                          title={
                            canAddPair
                              ? "Agregar Programado al corte y Avance general"
                              : "Agrega más cortes para habilitar nuevas columnas"
                          }
                          aria-label="Agregar columnas de Programado al corte y Avance general"
                          onClick={onAddColumnsPair}
                        >
                          <FaRegPlusSquare className="w-4 h-4" />
                        </Button>
                      </span>
                    </Tooltip>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {cumplimientos.map((cumplimiento, index) => (
                <tr key={cumplimiento}>
                  <td className="border px-2 py-1">
                    <div className="flex">
                      <div className="flex-1">{cumplimiento}</div>
                      {cumplimientos.length > 1 && (
                        <Tooltip classNames={{ content: "text-white" }} color="success" content={`Eliminar ${cumplimiento}`} placement="top">
                          <Button
                            className="h-10 w-8 p-0 rounded-none border-l text-danger hover:text-white"
                            color="danger"
                            size="sm"
                            variant="ghost"
                            aria-label={`Eliminar ${cumplimiento}`}
                            onClick={() => onRemoveRow(index)}
                          >
                            <RiDeleteBin2Line className="w-5 h-5" />
                          </Button>
                        </Tooltip>
                      )}
                    </div>
                  </td>
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={`border px-2 py-1 ${column.type === "programado" ? "bg-blue-100" : "bg-green-100"}`}
                    >
                      <Input
                        aria-label={`${column.label} de ${cumplimiento}`}
                        className="w-40"
                        inputMode="decimal"
                        placeholder="0"
                        radius="sm"
                        size="sm"
                        step="any"
                        type="text"
                        value={cellValue(cumplimiento, column.id)}
                        variant="flat"
                        onValueChange={(value) =>
                          onCellChange(cumplimiento, column.id, value)
                        }
                      />
                    </td>
                  ))}
                  <td className="border px-2 py-1" />
                </tr>
              ))}
              <tr className="font-bold bg-gray-50">
                <td className="border px-2 py-1">Totales</td>
                {columns.map((column) => (
                  <td key={column.id} className="border px-2 py-1 text-center">
                    {formatPercentage(totalByColumn(column.id))}
                  </td>
                ))}
                <td className="border px-2 py-1" />
              </tr>
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}
