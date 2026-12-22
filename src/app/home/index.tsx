import DefaultLayout from "@/layouts/default";
import ConvocatoriasTable from "./components/ConvocatoriasTable";
import ReusableModal from "../shared/components/Modal";
import { useEffect, useState } from "react";
import { UploadConvocatoriaForm } from "./components/UploadConvocatoriaForm";
import { useAuthStore } from "../shared/auth.store";
import { Button } from "@heroui/button";
import { ISearchConvocatoriasReq } from "@/core/convocatorias/domain/search-convocatorias";
import { FaSearch } from "react-icons/fa";
import { IoMdCloseCircle } from "react-icons/io";
import Filtros from "./components/Filters";
import { useConvocatorias } from "./hooks/UseConvocatorias";
import { MdFileUpload } from "react-icons/md";
import { toast } from "sonner";
import { Divider, Popover, PopoverContent, PopoverTrigger } from "@heroui/react";

export const Home = () => {
  const [filtros, setFiltros] = useState<ISearchConvocatoriasReq>({});
  const [isOpen, setIsOpen] = useState(false);

  const { role, user } = useAuthStore();
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const { handleSearch } = useConvocatorias();
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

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

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      const filtrosLimpios = Object.fromEntries(
        Object.entries(filtros).filter(([_, v]) => v?.toString().trim() !== "")
      );

      handleSearch(filtrosLimpios);
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [filtros]);

  return (
    <DefaultLayout>
      <div className="flex flex-col gap-4 bg-test p-4 rounded-lg shadow-md w-full border-2 border-success-100 mt-6 overflow-x-auto">
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-success sm:text-4xl">Proyectos</h1>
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
                  Haz click aquí para buscar proyectos
                </button>
              </PopoverContent>
            </Popover>
          </div>
          {(role === "superadmin" ||
            role === "dinamizador" ||
            role === "Linvestigador" ||
            role === "coordinador") && (
            <div className="flex flex-col gap-2">
              <Button
                color="success"
                size="md"
                variant="flat"
                onClick={() => setIsOpen(true)}
              >
                <MdFileUpload /> Subir Proyecto
              </Button>
            </div>
          )}
          {role === "investigador" && (
            <div className="flex flex-col gap-2">
              <Button
                color="success"
                size="md"
                variant="flat"
                onClick={() => setIsOpen(true)}
              >
                <MdFileUpload /> Subir Proyecto
              </Button>
            </div>
          )}
        </div>

        {isSmallScreen && !mostrarFiltros && (
          <p className="text-xs font-semibold text-secondary">
            Haz click en la lupa para buscar proyectos
          </p>
        )}

        {mostrarFiltros && (
          <>
            <Divider />
            <Filtros
              showDownload
              filtros={filtros}
              onChange={(nuevoFiltro: Partial<ISearchConvocatoriasReq>) =>
                setFiltros((prev) => ({ ...prev, ...nuevoFiltro }))
              }
              onReset={() => {
                toast.success("Filtros reseteados"), setFiltros({});
              }}
            />
          </>
        )}

        <Divider />
        <ConvocatoriasTable />
        <ReusableModal
          isOpen={isOpen}
          modalTitle="Subir proyecto"
          size="2xl"
          onClose={() => setIsOpen(false)}
          onSubmit={() => setIsOpen(false)}
        >
          {user ? (
            <UploadConvocatoriaForm
              method="upload"
              userId={user.userId}
              onClose={() => setIsOpen(false)}
            />
          ) : (
            <p>Usuario no autenticado, por favor inicie sesión.</p>
          )}
        </ReusableModal>
      </div>
    </DefaultLayout>
  );
};
