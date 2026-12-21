import clsx from "clsx";
import { toast } from "sonner";
import { siteConfig } from "../config/site";
import { ThemeSwitch } from "./theme-switch";
import { useAuthStore } from "@/app/shared/auth.store";
import { FaUserAlt } from "react-icons/fa";
import { PiSignOutBold } from "react-icons/pi";
import {
  Tooltip, Button, link as linkStyles, Chip, Navbar as HeroUINavbar, NavbarBrand, NavbarContent, NavbarItem, NavbarMenu, NavbarMenuItem, Link,
} from "@heroui/react";
import SENAIcon from "../../favicon_io/logoSena.png";
import { roleConverter } from "@/app/shared/utils/roleConverter";


export const Navbar = () => {
  const { user, logout, role, verifyError } = useAuthStore();

  const handleLogout = () => {
    logout();
    toast.success("Sesión cerrada correctamente");
  };
  const isAuthenticated = !!user && !verifyError;

  return (
    <HeroUINavbar
      className="border-b border-gray-200 bg-test fixed top-0 z-50 w-full min-h-[72px] h-auto py-2"
      maxWidth="xl"
    >
      <NavbarContent className="min-w-0 flex-1 sm:basis-auto" justify="start">
        <NavbarBrand className="gap-2 sm:gap-3 min-w-0 max-w-full">
          <Link
            className="flex justify-start items-center gap-1 min-w-0"
            color="foreground"
            href="/home"
          >
            <img
              alt="SENA Logo"
              className="w-10 sm:w-12 lg:w-16 m-1 sm:m-2 shrink-0 h-auto"
              src={SENAIcon}
            />
            <p className="font-extrabold leading-tight text-success text-[clamp(1rem,1.8vw,2rem)] ml-1 truncate min-w-0">
              Innovación y Competitividad
            </p>
          </Link>
        </NavbarBrand>
        <NavbarItem className="ml-6 hidden lg:flex">
          <div className="hidden lg:flex gap-4 justify-start ml-2 w-full">
            {/* Usuario movido al lado del ThemeSwitch */}
          </div>
        </NavbarItem>
      </NavbarContent>

      <NavbarContent
        className="hidden sm:flex shrink-0 basis-auto items-center"
        justify="end"
      >
        <NavbarItem className="hidden sm:flex items-center gap-2">
          {!isAuthenticated &&
            siteConfig.navItems.map((item, index) => (
              <Link
                key={index}
                className={clsx(linkStyles({ color: "foreground" }))}
                href={item.href}
              >
                {item.label}
              </Link>
            ))}

          {isAuthenticated && (
            <div className="flex items-center gap-2 mr-2 lg:mr-4 min-w-0">
              <Tooltip content="Ver tu perfil" placement="bottom">
                <div className="flex flex-row items-center gap-2 min-w-0">
                  <FaUserAlt className="shrink-0 text-gray-500" size={20} />{" "}
                  <p className="min-w-0">
                    <Link
                      className="text-gray font-bold text-sm lg:text-lg max-w-[120px] md:max-w-[180px] lg:max-w-[260px] truncate block"
                      href={`/profile/${user.userId}`}
                    >
                      {user?.username}
                    </Link>
                  </p>
                </div>
              </Tooltip>
              <div className="hidden lg:block shrink-0">
                <Chip
                  className="text-xs"
                  color="warning"
                  size="sm"
                  variant="bordered"
                >
                  {roleConverter(role as string)}
                </Chip>
              </div>
            </div>
          )}

          <ThemeSwitch />
        </NavbarItem>
      </NavbarContent>

      <NavbarContent className="sm:hidden basis-1 pl-4 shrink-0" justify="end">
        <ThemeSwitch />
        {/* <NavbarMenuToggle /> */}
      </NavbarContent>

      <NavbarMenu>
        <div className="mx-4 mt-2 flex flex-col gap-2">
          {!isAuthenticated ? (
            siteConfig.navMenuItems.map((item, index) => (
              <NavbarMenuItem key={`${item}-${index}`}>
                <Link
                  color={
                    index === 2
                      ? "primary"
                      : index === siteConfig.navMenuItems.length - 1
                        ? "danger"
                        : "foreground"
                  }
                  href={item.href}
                  size="lg"
                >
                  {item.label}
                </Link>
              </NavbarMenuItem>
            ))
          ) : (
            <NavbarMenuItem>
              <Button
                className="w-full"
                color="danger"
                size="lg"
                variant="flat"
                onClick={handleLogout}
              >
                <PiSignOutBold /> Cerrar sesión
              </Button>
            </NavbarMenuItem>
          )}
        </div>
      </NavbarMenu>
    </HeroUINavbar>
  );
};
