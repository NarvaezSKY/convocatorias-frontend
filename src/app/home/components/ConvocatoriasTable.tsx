import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Spinner,
  getKeyValue,
  Button,
  Pagination,
  Select,
  SelectItem,
  Tooltip,
} from "@heroui/react";
import { useConvocatorias } from "../hooks/UseConvocatorias";
import { useAuthStore } from "@/app/shared/auth.store";
import { FaEdit } from "react-icons/fa";
import { RiDeleteBin2Line } from "react-icons/ri";
import { CiCalendar } from "react-icons/ci";
import { UploadConvocatoriaForm } from "./UploadConvocatoriaForm";
import { ProjectInfoCard } from "./ProjectInfoCard";
import { IUploadConvocatoriaReq } from "@/core/convocatorias/domain/upload-convocatorias";
import { useState, useMemo, useEffect, useRef } from "react";
import ReusableModal from "@/app/shared/components/Modal";
import { useConvocatoriasStore } from "@/app/shared/convocatorias.store";
import { ConfirmDelete } from "./ConfirmDelete";
import { formatCurrency } from "../utils/FormatCurrency";
import ProjectPlanningGridV2 from "../planDesarrollo/components/planDesarrolloV2";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const columns = [
  { key: "acciones", label: "Acciones" },
  { key: "year", label: "Año" },
  { key: "convocatoria", label: "Convocatoria" },
  { key: "consecutivo", label: "Consecutivo" },
  {
    key: "direccion_oficina_regional",
    label: "Dirección (Centro de Formación)",
  },
  { key: "tipo_postulacion", label: "Mecanismo" },
  { key: "nuevo_estado", label: "Estado" },
  { key: "nombre", label: "Nombre de la convocatoria" },
  { key: "valor_solicitado", label: "Valor Solicitado" },
  { key: "valor_aprobado", label: "Valor Aprobado" },
  { key: "valor_comprometido", label: "Valor Comprometido" },
  { key: "valor_pagado", label: "Valor Pagado" },
  { key: "diferencia_presupuesto", label: "Diferencia Presupuesto" },
  { key: "fecha_aprobacion", label: "Fecha Aprobación" },
  { key: "fecha_inicio", label: "Fecha Inicio" },
  { key: "fecha_fin", label: "Fecha Fin" },
  {
    key: "observaciones",
    label: "Observaciones de la convocatoria (en caso de que aplique)",
  },
  { key: "url", label: "URL" },
];

interface ConvocatoriasTableProps {
  mode?: "home" | "profile" | "profileConsult";
  isOwnProfile?: boolean;
}

export default function ConvocatoriasTable({ mode = "home", isOwnProfile = false }: ConvocatoriasTableProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const proyectoParam = searchParams.get("proyecto");
  const newParams = new URLSearchParams(searchParams);
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const topScrollRef = useRef<HTMLDivElement>(null);
  const [topScrollWidth, setTopScrollWidth] = useState(0);
  const [topScrollNeeded, setTopScrollNeeded] = useState(false);

  const handleSetParam = (_id: string) => {
    clearParams();

    newParams.set("proyecto", _id);
    setSearchParams(newParams);
  };

  const clearParams = () => {
    newParams.delete("proyecto");
    setSearchParams(newParams);
  };

  const [isOpen, setIsOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  // const [planningOpen, setPlanningOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [selectedKeys, setSelectedKeys] = useState<any>(new Set([]));

  const { convocatorias, profileConvocatorias } = useConvocatorias();
  const { user } = useAuthStore();
  const { getSingleConvocatoria, singleConvocatoria, filterLoading, loading, addUserToConvocatoria, removeUserFromConvocatoria } = useConvocatoriasStore();

  useEffect(() => {
    if (proyectoParam) {
      getSingleConvocatoria(proyectoParam);
    }
  }, [proyectoParam]);

  const handleEdit = async (id: string) => {
    await getSingleConvocatoria(id);
    setIsOpen(true);
  };

  const handleDelete = async (id: string) => {
    await getSingleConvocatoria(id);
    setIsDeleteOpen(true);
  };

  const handleSaveParticipation = async () => {
    if (!user?.userId) {
      toast.error("Debes iniciar sesión para participar");
      return;
    }
    const keysArray = selectedKeys === "all" ? sourceData.map(d => d._id) : Array.from(selectedKeys as Set<string>);
    if (!keysArray.length) {
      toast.error("Selecciona al menos un proyecto");
      return;
    }
    try {
      await Promise.all(
        keysArray.map((convocatoriaId) =>
          addUserToConvocatoria({ convocatoria_id: convocatoriaId, userId: user.userId })
        )
      );
      toast.success("Participación guardada para los proyectos seleccionados");
      setSelectedKeys(new Set([]));
    } catch (e) {
      toast.error("No se pudo registrar tu participación");
      console.error(e);
    }
  };

  // Fuente de datos según el modo
  const sourceData = useMemo(() => {
    if (mode === "profileConsult") {
      return profileConvocatorias ?? [];
    }
    return convocatorias;
  }, [mode, profileConvocatorias, convocatorias]);

  const pages = useMemo(() => {
    return sourceData.length ? Math.ceil(sourceData.length / rowsPerPage) : 0;
  }, [sourceData, rowsPerPage]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return sourceData.slice(start, start + rowsPerPage);
  }, [page, sourceData, rowsPerPage]);

  // Volver a la primera página cuando cambian los resultados de búsqueda o el tamaño de página
  useEffect(() => {
    setPage(1);
  }, [sourceData, rowsPerPage]);

  // Si los resultados se reducen, no dejar la página fuera de rango
  useEffect(() => {
    const maxPage = Math.max(1, pages);
    setPage((current) => Math.min(current, maxPage));
  }, [pages]);

  const getTableWrapper = () => {
    const table = tableContainerRef.current?.querySelector("table");
    let element = table?.parentElement ?? null;
    while (element && element !== tableContainerRef.current) {
      const overflowX = window.getComputedStyle(element).overflowX;
      if (overflowX === "auto" || overflowX === "scroll") {
        return element as HTMLDivElement;
      }
      element = element.parentElement;
    }
    return null;
  };

  useEffect(() => {
    const wrapper = getTableWrapper();
    const top = topScrollRef.current;
    if (!wrapper || !top) return;

    const syncWidth = () => {
      setTopScrollWidth(wrapper.scrollWidth);
      setTopScrollNeeded(wrapper.scrollWidth > wrapper.clientWidth);
      top.scrollLeft = wrapper.scrollLeft;
    };
    const onTopScroll = () => {
      if (wrapper.scrollLeft !== top.scrollLeft) wrapper.scrollLeft = top.scrollLeft;
    };
    const onWrapperScroll = () => {
      if (top.scrollLeft !== wrapper.scrollLeft) top.scrollLeft = wrapper.scrollLeft;
    };

    syncWidth();
    top.addEventListener("scroll", onTopScroll);
    wrapper.addEventListener("scroll", onWrapperScroll);
    const observer = new ResizeObserver(syncWidth);
    observer.observe(wrapper);
    const tableEl = wrapper.querySelector("table");
    if (tableEl) observer.observe(tableEl);

    return () => {
      top.removeEventListener("scroll", onTopScroll);
      wrapper.removeEventListener("scroll", onWrapperScroll);
      observer.disconnect();
    };
  }, [paginatedData, loading, filterLoading]);

  return (
    <>
      <div className="w-full min-w-0">
        <div
          ref={topScrollRef}
          aria-hidden="true"
          className={`mb-2 overflow-x-auto overflow-y-hidden ${topScrollNeeded ? "" : "hidden"}`}
        >
          <div style={{ width: topScrollWidth, height: 12 }} />
        </div>
        <div className="min-w-0" ref={tableContainerRef}>
      <Table
        isStriped
        aria-label="Tabla de Convocatorias con paginación"
        bottomContent={
          sourceData.length > 0 ? (
            <div className="flex w-full flex-col items-center justify-between gap-3 sm:flex-row">
              <span className="text-small text-default-500">
                Mostrando {Math.min((page - 1) * rowsPerPage + 1, sourceData.length)}-
                {Math.min(page * rowsPerPage, sourceData.length)} de {sourceData.length} proyectos
              </span>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Select
                  aria-label="Proyectos por página"
                  className="w-40"
                  selectedKeys={[String(rowsPerPage)]}
                  size="sm"
                  onSelectionChange={(keys) => {
                    const value = Array.from(keys as Set<string>)[0];
                    if (value) setRowsPerPage(Number(value));
                  }}
                >
                  {[5, 10, 20, 50].map((n) => (
                    <SelectItem key={String(n)}>{`${n} por página`}</SelectItem>
                  ))}
                </Select>
                <Pagination
                  isCompact
                  showControls
                  showShadow
                  color="success"
                  page={page}
                  total={pages}
                  variant="flat"
                  onChange={(nextPage) => setPage(nextPage)}
                />
              </div>
            </div>
          ) : null
        }
        classNames={{
          table: "min-h-[400px] table-auto",
          th: "bg-accent text-white",
        }}
        selectedKeys={mode === "profile" ? selectedKeys : undefined}
        selectionMode={mode === "profile" ? "multiple" : "none"}
        topContent={
          mode === "profile" ? (
            <div className="flex w-full justify-end">
              <Button fullWidth color="success" size="lg" variant="flat" onClick={handleSaveParticipation}>
                Guardar
              </Button>
            </div>
          ) : null
        }
        topContentPlacement="inside"
        onSelectionChange={mode === "profile" ? setSelectedKeys : undefined}
      >
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn
              key={column.key}
              className={
                column.key === "nombre"
                  ? "min-w-[300px] w-[350px] truncate"
                  : column.key === "observaciones"
                    ? "min-w-[400px] w-[450px] truncate"
                    : ""
              }
            >
              {column.label}
            </TableColumn>
          )}
        </TableHeader>
        <TableBody
          emptyContent="No se encontraron convocatorias"
          items={paginatedData}
          loadingContent={<Spinner color="white" />}
          loadingState={(loading || filterLoading) ? "loading" : "idle"}
        >
          {(item) => (
            <TableRow key={item._id}>
              {(columnKey) => (
                <TableCell
                  className={
                    columnKey === "nombre" || columnKey === "observaciones"
                      ? "whitespace-normal wrap-break-word"
                      : ""
                  }
                >
                  {columnKey === "acciones"
                    ? (
                      mode === "profile"
                        ? (
                          // En modo perfil, se usa selección múltiple y el botón Guardar en el topContent
                          null
                        )
                        : mode === "profileConsult"
                          ? (
                            isOwnProfile ? (
                              <Button
                                color="danger"
                                size="sm"
                                variant="flat"
                                onClick={async () => {
                                  if (!user?.userId) {
                                    toast.error("Debes iniciar sesión");
                                    return;
                                  }
                                  try {
                                    await removeUserFromConvocatoria({ convocatoria_id: item._id, userId: user.userId });
                                    console.log(item._id, user.userId);
                                    toast.success("Proyecto removido de tu perfil");
                                  } catch (e) {
                                    toast.error("No se pudo remover el proyecto");
                                    console.error(e);
                                  }
                                }}
                              >
                                Remover este proyecto de mi perfil
                              </Button>
                            ) : null
                          )
                          : ([
                            "superadmin",
                            "dinamizador",
                            "Linvestigador",
                            "investigador",
                          ].includes(user?.role ?? "")
                            ? (
                              <div className="flex gap-2">
                                <Tooltip content="Editar proyecto" placement="top">
                                  <Button
                                    isIconOnly
                                    color="warning"
                                    radius="full"
                                    size="md"
                                    variant="flat"
                                    onClick={() => handleEdit(item._id)}
                                  >
                                    <FaEdit />
                                  </Button>
                                </Tooltip>
                                <Tooltip content="Eliminar proyecto" placement="top">
                                  <Button
                                    isIconOnly
                                    color="danger"
                                    radius="full"
                                    size="md"
                                    variant="flat"
                                    onClick={() => {
                                      handleDelete(item._id);
                                    }}
                                  >
                                    <RiDeleteBin2Line />
                                  </Button>
                                </Tooltip>
                                <Tooltip content="Ver plan de desarrollo" placement="top">
                                  <Button
                                    isIconOnly
                                    color="primary"
                                    radius="full"
                                    size="md"
                                    variant="flat"
                                    onClick={() => {
                                      handleSetParam(item._id);
                                    }}
                                  >
                                    <CiCalendar />
                                  </Button>
                                </Tooltip>
                              </div>
                            )
                            : null)
                    )
                    : columnKey === "url"
                      ? (
                        <a
                          className="text-primary underline"
                          href={getKeyValue(
                            item as { [key: string]: any },
                            columnKey
                          )}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {getKeyValue(item as { [key: string]: any }, columnKey)}
                        </a>
                      )
                      : columnKey === "diferencia_presupuesto" ||
                        columnKey === "valor_solicitado" ||
                        columnKey === "valor_aprobado" ||
                        columnKey === "valor_comprometido" ||
                        columnKey === "valor_pagado"
                        ? (
                          formatCurrency(
                            getKeyValue(item as { [key: string]: any }, columnKey)
                          )
                        )
                        : (
                          getKeyValue(item as { [key: string]: any }, columnKey)
                        )}
                </TableCell>
              )}
            </TableRow>
          )}
        </TableBody>
      </Table>
        </div>
      </div>

      {["superadmin", "dinamizador", "Linvestigador", "investigador"].includes(
        user?.role ?? ""
      ) &&
        singleConvocatoria && (
          <ReusableModal
            isOpen={isOpen}
            modalTitle="Editar proyecto"
            size="xl"
            onClose={() => setIsOpen(false)}
            onSubmit={() => setIsOpen(false)}
          >
            <div className="flex justify-end mt-4">
              <UploadConvocatoriaForm
                convocatoriaId={singleConvocatoria._id}
                initialValues={
                  singleConvocatoria as unknown as IUploadConvocatoriaReq
                }
                method="edit"
                userId={user?.userId ?? ""}
              />
            </div>
          </ReusableModal>
        )}

      {["superadmin", "dinamizador", "Linvestigador", "investigador"].includes(
        user?.role ?? ""
      ) &&
        singleConvocatoria && (
          <ReusableModal
            isOpen={isDeleteOpen}
            modalTitle="Eliminar proyecto"
            onClose={() => setIsDeleteOpen(false)}
            onSubmit={() => setIsDeleteOpen(false)}
          >
            <div className="flex justify-end mt-4">
              <ConfirmDelete
                convocatoria={singleConvocatoria}
                onClose={() => setIsDeleteOpen(false)}
              />
            </div>
          </ReusableModal>
        )}

      {proyectoParam &&
        ["superadmin", "dinamizador", "Linvestigador", "investigador"].includes(
          user?.role ?? ""
        ) &&
        singleConvocatoria && (
          <ReusableModal
            isOpen={!!proyectoParam}
            modalTitle="Plan Financiero"
            size="5xl"
            onClose={() => {
              clearParams();
            }}
            onSubmit={() => {
              clearParams();
            }}
          >
            <div className="flex justify-end mt-4 flex-col gap-4">
              <ProjectInfoCard project={singleConvocatoria} />
              <ProjectPlanningGridV2
                convocatoria={singleConvocatoria}
                onClose={() => clearParams()}
              />
            </div>
          </ReusableModal>
        )}
    </>
  );
}
