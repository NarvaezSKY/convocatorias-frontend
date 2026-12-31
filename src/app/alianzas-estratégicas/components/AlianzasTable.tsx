import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Spinner,
  Button,
  Pagination,
  Select,
  SelectItem,
  Tooltip,
} from "@heroui/react";
import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { FaEdit } from "react-icons/fa";
import { RiDeleteBin2Line } from "react-icons/ri";
import { CiCalendar } from "react-icons/ci";
import { toast } from "sonner";
import { useAuthStore } from "@/app/shared/auth.store";
import { useAlianzasStore } from "@/app/shared/alianzas.store";
import ReusableModal from "@/app/shared/components/Modal";
import { IGetAllAlianzaRes } from "@/core/AlianzasEstrategicas/domain/get-all-alianzas";
import { canManageAlianzas } from "../utils/canManageAlianzas";
import { formatCurrency } from "../utils/formatCurrency";
import { AlianzaForm } from "./AlianzaForm";
import ProjectPlanningGridV2 from "@/app/home/planDesarrollo/components/planDesarrolloV2";
import { useAlianzaPlanFinancieroStore } from "@/app/shared/alianzaPlanFinanciero.store";
import { AlianzaInfoCard } from "./AlianzaInfoCard";
import { AlianzaPlanCard, renderList } from "./AlianzaPlanCard";
import { ConfirmDelete } from "./ConfirmDelete";

const columns = [
  { key: "acciones", label: "Acciones" },
  { key: "consecutivo", label: "Consecutivo" },
  { key: "centrosVinculados", label: "Centro" },
  { key: "nombre", label: "Nombre" },
  { key: "year", label: "Año" },
  { key: "convocatoria", label: "Convocatoria" },
  { key: "alianza", label: "Alianza" },
  { key: "valor_solicitado", label: "Valor Solicitado" },
  { key: "valor_proyecto", label: "Valor proyecto" },
  { key: "link", label: "Link" },
];

export default function AlianzasTable() {
  const [searchParams, setSearchParams] = useSearchParams();
  const proyectoParam = searchParams.get("proyecto");
  const { alianzas, loading, filterLoading, getSingleAlianza, singleAlianza, clearSingleAlianza } =
    useAlianzasStore();
  const { role } = useAuthStore();

  const tableContainerRef = useRef<HTMLDivElement>(null);
  const topScrollRef = useRef<HTMLDivElement>(null);
  const [topScrollWidth, setTopScrollWidth] = useState(0);
  const [topScrollNeeded, setTopScrollNeeded] = useState(false);

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const canManage = canManageAlianzas(role);
  const alianzaPlanService = useAlianzaPlanFinancieroStore();

  const handleSetParam = useCallback(
    (_id: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set("proyecto", _id);
        return next;
      });
    },
    [setSearchParams],
  );

  const clearParams = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("proyecto");
      return next;
    });
  }, [setSearchParams]);

  const pages = useMemo(() => (alianzas.length ? Math.ceil(alianzas.length / rowsPerPage) : 0), [alianzas, rowsPerPage]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return alianzas.slice(start, start + rowsPerPage);
  }, [alianzas, page, rowsPerPage]);

  // Volver a la primera página cuando cambian los resultados de búsqueda o el tamaño de página
  useEffect(() => {
    setPage(1);
  }, [alianzas, rowsPerPage]);

  // Si los resultados se reducen, no dejar la página fuera de rango
  useEffect(() => {
    setPage((current) => Math.min(current, Math.max(1, pages)));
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

  // Barra de desplazamiento horizontal superior sincronizada con la de la tabla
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

  useEffect(() => {
    if (!proyectoParam) return;
    getSingleAlianza(proyectoParam).catch((error) => {
      console.error("Error al cargar la alianza:", error);
      toast.error("No se pudo cargar el plan de proyecto");
      clearParams();
    });
  }, [proyectoParam, getSingleAlianza, clearParams]);

  const handleEdit = async (id: string) => {
    try {
      await getSingleAlianza(id);
      setIsEditOpen(true);
    } catch (error) {
      console.error("Error al cargar la alianza:", error);
      toast.error("No se pudo cargar la alianza para editar");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await getSingleAlianza(id);
      setIsDeleteOpen(true);
    } catch (error) {
      console.error("Error al cargar la alianza:", error);
      toast.error("No se pudo cargar la alianza para eliminar");
    }
  };

  const renderCell = (item: IGetAllAlianzaRes, columnKey: string) => {
    if (columnKey === "acciones") {
      if (!canManage) return null;
      return (
        <div className="flex gap-2">
          <Tooltip content="Ver plan de proyecto" placement="top">
            <Button isIconOnly color="primary" radius="full" size="md" variant="flat" onPress={() => handleSetParam(item._id)}>
              <CiCalendar />
            </Button>
          </Tooltip>
          <Tooltip content="Editar alianza" placement="top">
            <Button isIconOnly color="warning" radius="full" size="md" variant="flat" onPress={() => handleEdit(item._id)}>
              <FaEdit />
            </Button>
          </Tooltip>
          <Tooltip content="Eliminar alianza" placement="top">
            <Button isIconOnly color="danger" radius="full" size="md" variant="flat" onPress={() => handleDelete(item._id)}>
              <RiDeleteBin2Line />
            </Button>
          </Tooltip>
        </div>
      );
    }

    if (columnKey === "valor_solicitado") return formatCurrency(item.valor_solicitado);
    if (columnKey === "valor_proyecto") return formatCurrency(item.valor_proyecto);
    if (columnKey === "centrosVinculados") return renderList(item.centrosVinculados);
    if (columnKey === "link") {
      if (!item.link) return "N/A";
      return (
        <a className="text-primary underline" href={item.link} target="_blank" rel="noopener noreferrer">
          {item.link}
        </a>
      );
    }

    const raw = (item as any)[columnKey];
    if (raw === undefined || raw === null || raw === "") return "N/A";
    return String(raw);
  };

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
        aria-label="Tabla de Alianzas Estratégicas"
        bottomContent={
          alianzas.length > 0 ? (
            <div className="flex w-full flex-col items-center justify-between gap-3 sm:flex-row">
              <span className="text-small text-default-500">
                Mostrando {Math.min((page - 1) * rowsPerPage + 1, alianzas.length)}-
                {Math.min(page * rowsPerPage, alianzas.length)} de {alianzas.length} alianzas
              </span>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Select
                  aria-label="Alianzas por página"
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
          table: "min-h-[300px] table-auto",
          th: "bg-accent text-white",
        }}
      >
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn key={column.key} className={column.key === "nombre" || column.key === "obligaciones" ? "min-w-[220px]" : ""}>
              {column.label}
            </TableColumn>
          )}
        </TableHeader>
        <TableBody
          emptyContent="No se encontraron alianzas"
          items={paginatedData}
          loadingContent={<Spinner color="white" />}
          loadingState={loading || filterLoading ? "loading" : "idle"}
        >
          {(item) => (
            <TableRow key={item._id}>
              {(columnKey) => <TableCell className="whitespace-normal">{renderCell(item, String(columnKey))}</TableCell>}
            </TableRow>
          )}
        </TableBody>
      </Table>
        </div>
      </div>

      {canManage && singleAlianza && (
        <ReusableModal
          isOpen={isEditOpen}
          modalTitle="Editar alianza"
          size="2xl"
          onClose={() => {
            setIsEditOpen(false);
            clearSingleAlianza();
          }}
          onSubmit={() => setIsEditOpen(false)}
        >
          <AlianzaForm
            method="edit"
            alianzaId={singleAlianza._id}
            initialValues={singleAlianza}
            onClose={() => {
              setIsEditOpen(false);
              clearSingleAlianza();
            }}
          />
        </ReusableModal>
      )}

      {canManage && singleAlianza && (
        <ReusableModal
          isOpen={isDeleteOpen}
          modalTitle="Eliminar alianza"
          onClose={() => {
            setIsDeleteOpen(false);
            clearSingleAlianza();
          }}
          onSubmit={() => setIsDeleteOpen(false)}
        >
          <ConfirmDelete
            alianza={singleAlianza}
            onClose={() => {
              setIsDeleteOpen(false);
              clearSingleAlianza();
            }}
          />
        </ReusableModal>
      )}

      {proyectoParam && canManage && singleAlianza && singleAlianza._id === proyectoParam && (
        <ReusableModal
          isOpen={!!proyectoParam}
          modalTitle="Plan de Desarrollo de Proyecto"
          size="5xl"
          onClose={() => {
            clearParams();
            clearSingleAlianza();
          }}
          onSubmit={() => {
            clearParams();
            clearSingleAlianza();
          }}
        >
          <div className="flex flex-col gap-4">
            <AlianzaInfoCard alianza={singleAlianza} />
            <AlianzaPlanCard alianza={singleAlianza} />
            <ProjectPlanningGridV2
              convocatoria={{
                _id: singleAlianza._id,
                valor_aprobado: singleAlianza.valor_proyecto ?? 0,
              }}
              relationField="alianza"
              planFinancieroService={alianzaPlanService}
              relatedLoading={false}
              onClose={() => {
                clearParams();
                clearSingleAlianza();
              }}
            />
          </div>
        </ReusableModal>
      )}
    </>
  );
}
