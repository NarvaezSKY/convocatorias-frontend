import { RiDeleteBin2Line } from "react-icons/ri";
import { FaRegPlusSquare } from "react-icons/fa";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Card, CardBody, CardHeader, Spinner, Tooltip } from "@heroui/react";

import {
    IPlanningGridOptions,
    IPlanningProjectTarget,
    useProjectPlanningGrid,
} from "../hooks/UseProjectPlanningGrid";
import { IPlanFinancieroService } from "../hooks/UsePlanFinanciero";
import { MdCancel } from "react-icons/md";
import { FaRegSave } from "react-icons/fa";
import React from "react";
import { ProjectFinancialMatrix } from "./planDesarrolloFinanciero";
import { ProjectPhysicalMatrix } from "./planDesarrolloFisica";
import {
    formatPercentage,
    isWithinTolerance,
    PERCENTAGE_TOLERANCE,
    toNumber,
} from "../utils/percentage";

interface Props {
  convocatoria: IPlanningProjectTarget;
  onClose: () => void;
  relationField?: IPlanningGridOptions["relationField"];
  planFinancieroService?: IPlanFinancieroService;
  relatedLoading?: boolean;
}

const percentageStatusClass = (value: number): string => {
  if (value < 100 - PERCENTAGE_TOLERANCE) return "text-warning";
  return isWithinTolerance(value) ? "text-success" : "text-danger";
};

export default function ProjectPlanningGridV2({
  convocatoria,
  onClose,
  relationField,
  planFinancieroService,
  relatedLoading,
}: Props) {
  const {
    rows,
    columns,
    matrizFinanciera,
    matrizFisica,
    matrizFisicaColumns,
    maxPhysicalColumnPairs,
    totalProyectadoPercentage,
    totalExecutionPercentage,
    porEjecutar,
    totalProyectadoValue,
    executionPercentage,
    porEjecutarValue,
    editingRowNames,
    editingColumnNames,
    setEditingRowNames,
    setEditingColumnNames,
    addRow,
    addColumn,
    removeRow,
    removeColumn,
    updateCell,
    updateRowName,
    updateColumnName,
    getCellValue,
    getColumnPercentage,
    updateFinancialEjecutadoPorCorte,
    updatePhysicalValue,
    addPhysicalColumnPair,
    removePhysicalColumn,
    renamePhysicalColumn,
    saveAsJSON,
    loadingPlanFinanciero,
  } = useProjectPlanningGrid(convocatoria, {
    relationField,
    planFinancieroService,
    relatedLoading,
  });
  const cumplimientos = rows;
  const cortes = columns;
  const porcentajesEjecutado = rows.map((row) =>
    columns.map((col) => toNumber(getCellValue(row, col, "ejecutado")))
  );

  return (
    <div className="p-6 max-w-full mx-auto">
      {loadingPlanFinanciero ? (
        <div className="flex items-center justify-center h-screen">
          <Spinner />
        </div>
      ) : (
        <>
          <Card>
            <CardHeader className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">
                  Plan de Desarrollo de Proyecto
                </div>

                <div className="text-lg font-normal mt-1">
                  <p className={percentageStatusClass(executionPercentage)}>
                    Total Ejecutado: {totalExecutionPercentage}
                  </p>
                </div>

                <div className="text-lg font-normal mt-1">
                  <p className={percentageStatusClass(totalProyectadoValue)}>
                    Total Proyectado: {totalProyectadoPercentage}
                  </p>
                </div>

                <div className="text-lg font-normal mt-1">
                  <p
                    className={
                      porEjecutarValue > PERCENTAGE_TOLERANCE
                        ? "text-warning"
                        : isWithinTolerance(porEjecutarValue, 0)
                          ? "text-success"
                          : "text-danger"
                    }
                  >
                    Por ejecutar: {porEjecutar}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Tooltip content="Guardar plan financiero" placement="bottom">
                  <Button
                    className="flex items-center gap-2"
                    color="success"
                    radius="sm"
                    size="lg"
                    variant="bordered"
                    onClick={saveAsJSON}
                  >
                    <FaRegSave className="w-4 h-4" />
                    Guardar
                  </Button>
                </Tooltip>
                <Tooltip content="Cerrar sin guardar" placement="bottom">
                  <Button
                    className="flex items-center gap-2"
                    color="warning"
                    radius="sm"
                    size="lg"
                    variant="bordered"
                    onClick={onClose}
                  >
                    <MdCancel className="w-4 h-4" />
                    Cancelar
                  </Button>
                </Tooltip>
              </div>
            </CardHeader>
            <CardBody>
              <div className="overflow-auto">
                <div className="inline-block min-w-full">
                  <table className="border-collapse border border-gray-300">
                    <thead>
                      <tr>
                        <th
                          className="border border-gray-300 p-0 bg-gray-100 min-w-48"
                          rowSpan={2}
                        >
                          <div className="flex">
                            <div className="flex-1 p-3 font-semibold">
                              Valor proyecto
                            </div>
                            <Tooltip content="Agregar cumplimiento objetivo" placement="top"
                              className="flex items-center justify-center">
                              <Button
                                className="h-10 w-8 p-0 rounded-none border-l"
                                color="primary"
                                size="sm"
                                variant="ghost"
                                onClick={addRow}
                              >
                                <FaRegPlusSquare className="w-4 h-4" />
                              </Button>
                            </Tooltip>
                          </div>
                        </th>
                        {cortes.map((corte, index) => (
                          <th
                            key={corte}
                            className="border border-gray-300 p-0 bg-gray-100 min-w-32"
                            colSpan={2}
                          >
                            <div className="flex">
                              <Input
                                className="border-0 rounded-none bg-transparent font-semibold text-center"
                                radius="none"
                                value={editingColumnNames[corte] ?? corte}
                                variant="flat"
                                onBlur={() => {
                                  const newName = editingColumnNames[corte];
                                  if (newName && newName !== corte) {
                                    updateColumnName(corte, newName);
                                  }
                                  setEditingColumnNames((prev) => {
                                    const copy = { ...prev };
                                    delete copy[corte];
                                    return copy;
                                  });
                                }}
                                onChange={(e) =>
                                  setEditingColumnNames((prev) => ({
                                    ...prev,
                                    [corte]: e.target.value,
                                  }))
                                }
                              />
                              {cortes.length > 1 && (
                                <Tooltip content={`Eliminar ${corte}`} placement="top">
                                  <Button
                                    className="h-10 w-8 p-0 rounded-none border-l text-danger hover:text-white"
                                    color="danger"
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => removeColumn(index)}
                                  >
                                    <RiDeleteBin2Line className="w-5 h-5" />
                                  </Button>
                                </Tooltip>
                              )}
                            </div>
                          </th>
                        ))}
                        <th className="border border-gray-300 p-0 bg-gray-100">
                          <Tooltip content="Agregar corte" className="bg-[#01314d] text-white" placement="top" >
                            <Button
                              className="h-10 w-full rounded-none"
                              color="success"
                              size="sm"
                              variant="ghost"
                              onClick={addColumn}
                            >
                              <FaRegPlusSquare className="w-4 h-4" />
                            </Button>
                          </Tooltip>
                        </th>
                      </tr>
                      <tr>
                        {cortes.map((corte) => (
                          <React.Fragment key={corte}>
                            <th
                              key={`${corte}-proyectado`}
                              className="border border-gray-300 bg-blue-50 p-2 text-sm font-medium min-w-24"
                            >
                              Proyectado
                            </th>
                            <th
                              key={`${corte}-ejecutado`}
                              className="border border-gray-300 bg-green-50 p-2 text-sm font-medium min-w-24"
                            >
                              Ejecutado
                            </th>
                          </React.Fragment>
                        ))}

                        <th className="border border-gray-300 bg-blue-100 p-2 text-sm font-semibold min-w-24">
                          Total Proyectado
                        </th>
                        <th className="border border-gray-300 bg-green-100 p-2 text-sm font-semibold min-w-24">
                          Total Ejecutado
                        </th>
                        <th className="border border-gray-300 bg-gray-100" />
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, rowIndex) => {
                        let totalProyectado = 0;
                        let totalEjecutado = 0;
                        columns.forEach((column) => {
                          totalProyectado += toNumber(
                            getCellValue(row, column, "proyectado")
                          );
                          totalEjecutado += toNumber(
                            getCellValue(row, column, "ejecutado")
                          );
                        });

                        return (
                          <tr key={row}>
                            <td className="border border-gray-300 p-0 bg-gray-50 min-w-48">
                              <div className="flex">
                                <Input
                                  className="border-0 rounded-none bg-transparent font-medium"
                                  radius="none"
                                  value={editingRowNames[row] ?? row}
                                  variant="flat"
                                  onBlur={() => {
                                    const newName = editingRowNames[row];
                                    if (newName && newName !== row) {
                                      updateRowName(row, newName);
                                    }
                                    setEditingRowNames((prev) => {
                                      const copy = { ...prev };
                                      delete copy[row];
                                      return copy;
                                    });
                                  }}
                                  onChange={(e) =>
                                    setEditingRowNames((prev) => ({
                                      ...prev,
                                      [row]: e.target.value,
                                    }))
                                  }
                                />
                                {rows.length > 1 && (
                                  <Tooltip content={`Eliminar ${row}`} placement="top">
                                    <Button
                                      className="h-10 w-8 p-0 rounded-none border-l text-danger hover:text-white"
                                      color="danger"
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => removeRow(rowIndex)}
                                    >
                                      <RiDeleteBin2Line className="w-5 h-5" />
                                    </Button>
                                  </Tooltip>
                                )}
                              </div>
                            </td>
                            {columns.map((column) => (
                              <React.Fragment key={column}>
                                <td
                                  key={`${row}-${column}-proyectado`}
                                  className="border border-gray-300 p-0 bg-blue-25"
                                >
                                  <Input
                                    className="border-0 rounded-none h-10 text-center"
                                    placeholder="0"
                                    radius="none"
                                    value={getCellValue(
                                      row,
                                      column,
                                      "proyectado"
                                    )}
                                    variant={
                                      getCellValue(row, column, "proyectado")
                                        ? "flat"
                                        : "bordered"
                                    }
                                    onChange={(e) =>
                                      updateCell(
                                        row,
                                        column,
                                        "proyectado",
                                        e.target.value
                                      )
                                    }
                                  />
                                </td>
                                <td
                                  key={`${row}-${column}-ejecutado`}
                                  className="border border-gray-300 p-0 bg-green-25"
                                >
                                  <Input
                                    className="border-0 rounded-none h-10 text-center cursor-not-allowed"
                                    disabled={
                                      totalEjecutado >= totalProyectado &&
                                      (!getCellValue(row, column, "ejecutado") ||
                                        toNumber(
                                          getCellValue(row, column, "ejecutado")
                                        ) === 0)
                                    }
                                    max={totalProyectado}
                                    placeholder="0"
                                    radius="none"
                                    type="number"
                                    value={getCellValue(row, column, "ejecutado")}
                                    variant={
                                      getCellValue(row, column, "ejecutado")
                                        ? "flat"
                                        : "bordered"
                                    }
                                    onChange={(e) => {
                                      let value = e.target.value;
                                      if (value === "") {
                                        updateCell(row, column, "ejecutado", "");
                                        return;
                                      }
                                      let numValue = toNumber(value);
                                      if (numValue > totalProyectado)
                                        numValue = totalProyectado;
                                      updateCell(
                                        row,
                                        column,
                                        "ejecutado",
                                        numValue.toString()
                                      );
                                    }}
                                  />
                                </td>
                              </React.Fragment>
                            ))}
                            <td className="border border-gray-300 bg-blue-100 text-center font-semibold">
                              {formatPercentage(totalProyectado)}
                            </td>
                            <td className="border border-gray-300 bg-green-100 text-center font-semibold">
                              {formatPercentage(totalEjecutado)}
                            </td>
                            <td className="border border-gray-300 bg-gray-50" />
                          </tr>
                        );
                      })}
                      <tr className="bg-gray-100 font-semibold">
                        <td className="border border-gray-300 p-2 text-center">
                          Totales por Corte
                        </td>
                        {columns.map((column) => {
                          const stats = getColumnPercentage(column);
                          return (
                            <React.Fragment key={column}>
                              <td className="border border-gray-300 p-2 text-center bg-blue-100">
                                {formatPercentage(stats.proyectado)}
                              </td>
                              <td className="border border-gray-300 p-2 text-center bg-green-100">
                                {formatPercentage(stats.ejecutado)}
                              </td>
                            </React.Fragment>
                          );
                        })}
                        <td className="border border-gray-300 bg-gray-100" />
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </CardBody>
          </Card>
          <ProjectFinancialMatrix
            executionPercentage={executionPercentage}
            cumplimientos={cumplimientos}
            cortes={cortes}
            porcentajesEjecutado={porcentajesEjecutado}
            valorTotalProyecto={convocatoria.valor_aprobado || 0}
            matrizFinanciera={matrizFinanciera}
            onEjecutadoPorCorteChange={updateFinancialEjecutadoPorCorte}
          />
          <ProjectPhysicalMatrix
            cumplimientos={cumplimientos}
            columns={matrizFisicaColumns}
            matrizFisica={matrizFisica}
            maxColumnPairs={maxPhysicalColumnPairs}
            onCellChange={updatePhysicalValue}
            onAddRow={addRow}
            onRemoveRow={removeRow}
            onAddColumnsPair={addPhysicalColumnPair}
            onRemoveColumn={removePhysicalColumn}
            onRenameColumn={renamePhysicalColumn}
          />
        </>
      )}
    </div>
  );
}
