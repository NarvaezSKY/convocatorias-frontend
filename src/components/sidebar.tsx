import { Link } from "@heroui/link";
import {
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerContent,
  Button,
} from "@heroui/react";
import { IoPeopleOutline } from "react-icons/io5";
import { HiOutlineDocumentReport } from "react-icons/hi";
import { IoCashOutline } from "react-icons/io5";
import { FaUserAlt, FaGavel } from "react-icons/fa";
import { PiSignOutBold } from "react-icons/pi";
import { useAuthStore } from "@/app/shared/auth.store";
import { toast } from "sonner";
import { Divider } from "@heroui/react";
import { useLocation } from "react-router-dom";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const currentPath = location.pathname;
  const { logout, role } = useAuthStore();

  const handleLogout = () => {
    logout();
    toast.success("Sesión cerrada correctamente");
  };
  return (
    <>
      <aside className="fixed bottom-0 left-0 top-[104px] z-30 hidden w-64 flex-col overflow-y-auto border-r border-accent bg-test px-4 pr-4 md:flex">
        <div className="flex min-h-full flex-col justify-between pt-4">
          <nav className="flex flex-col gap-2 flex-1 px-4">
            <h1 className="text-xl font-extrabold text-accent dark:text-white">Módulos</h1>
            <Link
              className={`font-semibold text-success hover:text-default-800 underline flex justify-start gap-1 transition-all py-2 px-2
    ${currentPath === "/home" ? "bg-success text-white rounded-md hover:text-white" : ""}
  `}
              href="/home"
            >
              <IoCashOutline className="w-5 h-5" />
              Gestión de Proyectos
            </Link>
            <Link
              className={`font-semibold text-success hover:text-default-800 underline flex justify-start gap-1 transition-all py-2 px-2
    ${currentPath === "/users" ? "bg-success text-white rounded-md hover:text-white" : ""}`}
              href="/users"
              isDisabled={role === "investigador" || role === "admin" || role === "aprendiz"}
            >
              <FaUserAlt className="w-4 h-4" />
              Gestión de Usuarios
            </Link>
            <Link
              className={`font-semibold text-success hover:text-default-800 underline flex justify-start gap-1 transition-all py-2 px-2
    ${currentPath === "/atencion-especial-judicial" ? "bg-success text-white rounded-md hover:text-white" : ""}`}
              href="/atencion-especial-judicial"
            >
              <FaGavel className="w-5 h-5" />
              Atención Especial - Judicial
            </Link>
             <Link
              className={`font-semibold text-success hover:text-default-800 underline flex justify-start gap-1 transition-all py-2 px-2
    ${currentPath === "/alianzas-estrategicas" ? "bg-success text-white rounded-md hover:text-white" : ""}`}
              href="/alianzas-estrategicas"
            >
              <IoPeopleOutline className="w-5 h-5" />
              Alianzas Estratégicas
            </Link>

            <Divider />
            <h1 className="text-xl font-extrabold text-accent dark:text-white">Reportes</h1>
            <Link
              className={`font-semibold text-success hover:text-default-800 underline flex justify-start transition-all py-2 px-2
    ${currentPath === "/reportes/proyectos" ? "bg-success text-white rounded-md hover:text-white" : ""}`}
              href="/reportes/proyectos"
              isDisabled={role === "aprendiz"}
            >
              <HiOutlineDocumentReport className="w-5 h-5" />
              Power BI Proyectos
            </Link>
          </nav>
          <div className="mb-4 mt-6 flex flex-col gap-2 px-4">
            <Divider />
            <Button
              className="w-full h-12"
              color="danger"
              size="sm"
              variant="flat"
              onClick={handleLogout}
            >
              <PiSignOutBold /> Cerrar sesión
            </Button>
          </div>
        </div>
      </aside>

      <Drawer
        className="z-50"
        isOpen={isOpen}
        placement="left"
        onClose={onClose}
      >
        <DrawerContent className="w-64">
          <DrawerHeader className="font-bold">Menú</DrawerHeader>
          <DrawerBody>
            <nav className="flex flex-col gap-2 flex-1">
              <h1 className="text-xl font-extrabold text-accent dark:text-white">Módulos</h1>
              <Link
                className="font-semibold text-success hover:text-default-800 underline flex justify-start gap-1 transition-all py-3 px-2"
                href="/home"
                onClick={onClose}
              >
                <IoCashOutline className="w-5 h-5" />
                Gestión de Proyectos
              </Link>
              <Link
                className="font-semibold text-success hover:text-default-800 underline flex justify-start gap-1 transition-all py-3 px-2"
                href="/users"
                isDisabled={role === "investigador" || role === "admin" || role === "aprendiz"}
                onClick={onClose}
              >
                <FaUserAlt className="w-4 h-4" />
                Gestión de Usuarios
              </Link>
              <Link
                className="font-semibold text-success hover:text-default-800 underline flex justify-start gap-1 transition-all py-3 px-2"
                href="/atencion-especial-judicial"
                onClick={onClose}
              >
                <FaGavel className="w-5 h-5" />
                Atención Especial - Judicial
              </Link>
              <Link
                className="font-semibold text-success hover:text-default-800 underline flex justify-start gap-1 transition-all py-3 px-2"
                href="/alianzas-estrategicas"
                onClick={onClose}
              >
                <IoPeopleOutline className="w-5 h-5" />
                Alianzas Estratégicas
              </Link>
              <Divider />
              <h1 className="text-xl font-extrabold text-accent dark:text-white">Reportes</h1>
              <Link
                className="font-semibold text-success hover:text-default-800 underline flex justify-between transition-all py-3 px-2"
                href="/reportes/proyectos"
                onClick={onClose}
              >
                <HiOutlineDocumentReport className="w-5 h-5" />
                Reporte Power BI Proyectos
              </Link>
              <Divider />
              <Button
                className="w-full h-12"
                color="danger"
                size="sm"
                variant="flat"
                onClick={handleLogout}
              >
                <PiSignOutBold /> Cerrar sesión
              </Button>
            </nav>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
