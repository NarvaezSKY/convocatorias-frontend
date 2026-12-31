import DefaultLayout from "@/layouts/default";
import { Button, Divider, Popover, PopoverContent, PopoverTrigger } from "@heroui/react";
import { FaSearch } from "react-icons/fa";
import { IoMdCloseCircle } from "react-icons/io";
import { MdFileUpload } from "react-icons/md";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { ISearchAlianzaReq } from "@/core/AlianzasEstrategicas/domain/search-alianza";
import { useAuthStore } from "../shared/auth.store";
import ReusableModal from "../shared/components/Modal";
import { useAlianzas } from "./hooks/useAlianzas";
import { canManageAlianzas } from "./utils/canManageAlianzas";
import FiltersAlianzas from "./components/FiltersAlianzas";
import AlianzasTable from "./components/AlianzasTable";
import { AlianzaForm } from "./components/AlianzaForm";

export const AlianzasEstrategicas = () => {
  const [filtros, setFiltros] = useState<ISearchAlianzaReq>({});
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { handleSearch } = useAlianzas();
  const { role } = useAuthStore();

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsSmallScreen(media.matches);

    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  // La pista es flotante (portal z alto): se oculta al bajar para no
  // superponerse al navbar fijo y reaparece al volver arriba.
  useEffect(() => {
    const onScroll = () => setShowHint(window.scrollY < 40);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ...y cuando hay cualquier modal abierto (el portal del popover comparte
  // z-index con el de los modales y queda por encima de ellos).
  useEffect(() => {
    const check = () => setModalOpen(!!document.querySelector(".backdrop-opacity-disabled"));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  // Igual que en Proyectos y Atención Especial: los filtros se aplican con debounce
  // y sin filtros se carga el listado completo.
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      handleSearch(filtros);
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [filtros, handleSearch]);

  return (
    <DefaultLayout>
      <div className="flex flex-col gap-4 bg-test p-4 rounded-lg shadow-md w-full border-2 border-success-100 mt-6 overflow-x-auto">
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-success sm:text-4xl">
              Alianzas Estratégicas
            </h1>
            <Popover
              isOpen={!mostrarFiltros && !isSmallScreen && showHint && !modalOpen}
              placement="right"
              showArrow
              color="secondary"
            >
              <PopoverTrigger>
                <Button
                  isIconOnly
                  className="mb-2 mt-1"
                  color="secondary"
                  radius="full"
                  size="md"
                  variant="flat"
                  onClick={() => setMostrarFiltros((prev) => !prev)}
                >
                  {mostrarFiltros ? <IoMdCloseCircle /> : <FaSearch />}
                </Button>
              </PopoverTrigger>
              <PopoverContent>
                <button
                  type="button"
                  className="px-1 py-1 text-sm font-semibold text-white cursor-pointer"
                  onClick={() => setMostrarFiltros(true)}
                >
                  Haz click aquí para buscar alianzas
                </button>
              </PopoverContent>
            </Popover>
          </div>
          {canManageAlianzas(role) && (
            <Button
              color="success"
              size="md"
              variant="flat"
              onClick={() => setIsOpen(true)}
            >
              <MdFileUpload /> Crear alianza
            </Button>
          )}
        </div>

        {isSmallScreen && !mostrarFiltros && (
          <p className="text-xs font-semibold text-secondary">
            Haz click en la lupa para buscar alianzas
          </p>
        )}

        {mostrarFiltros && (
          <>
            <Divider />
            <FiltersAlianzas
              filtros={filtros}
              onChange={(nuevoFiltro: Partial<ISearchAlianzaReq>) =>
                setFiltros((prev) => ({ ...prev, ...nuevoFiltro }))
              }
              onReset={() => {
                toast.success("Filtros reseteados");
                setFiltros({});
              }}
            />
          </>
        )}

        <Divider />
        <AlianzasTable />
        <ReusableModal
          isOpen={isOpen}
          modalTitle="Crear alianza"
          size="2xl"
          onClose={() => setIsOpen(false)}
          onSubmit={() => setIsOpen(false)}
        >
          <AlianzaForm method="upload" onClose={() => setIsOpen(false)} />
        </ReusableModal>
      </div>
    </DefaultLayout>
  );
};
