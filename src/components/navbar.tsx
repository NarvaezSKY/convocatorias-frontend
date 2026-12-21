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
import CMRLogo from "../assets/cmr-logo.png";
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
      className="border-b border-accent bg-test fixed top-0 z-50 w-full min-h-[104px] h-auto py-2 lg:pl-24"
      maxWidth="full"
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
              className="w-12 sm:w-14 lg:w-20 m-1 sm:m-2 shrink-0 h-auto"
              src={SENAIcon}
            />
            <div className="relative mt-2 flex min-w-0 flex-col justify-center">
              <p className="font-extrabold leading-tight text-success text-[clamp(1rem,1.7vw,2rem)] ml-1 truncate min-w-0">
                Innovación y Competitividad
              </p>
              <img
                alt="Coordinación Misional Regional"
                className="-mt-4 ml-1 h-12 w-auto self-end rounded-sm sm:h-14 lg:h-16 dark:brightness-150"
                src={CMRLogo}
              />
            </div>
          </Link>
        </NavbarBrand>
        <NavbarItem className="ml-6 hidden lg:flex">
          <div className="hidden lg:flex gap-4 justify-start ml-2 w-full">
            {/* Usuario movido al lado del ThemeSwitch */}
          </div>
        </NavbarItem>
      </NavbarContent>

      <NavbarContent
        className="hidden sm:flex min-w-0 flex-none items-center pr-2 lg:pr-24"
        justify="end"
      >
        <NavbarItem className="hidden sm:flex min-w-0 items-center gap-2">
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
            <div className="flex items-center gap-2 mr-0 min-w-0">
              <Tooltip content="Ver tu perfil" placement="bottom">
                <div className="flex flex-row items-center gap-2 min-w-0">
                  <FaUserAlt className="shrink-0 text-gray-500" size={20} />{" "}
                  <p className="min-w-0">
                    <Link
                      className="block max-w-full truncate font-bold text-accent text-sm dark:text-white lg:text-lg"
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
