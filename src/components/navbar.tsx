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
      className="border-b border-gray-200 bg-test fixed top-0 z-50 w-full h-16"
      maxWidth="xl"
    >
      <NavbarContent className="min-w-0 flex-1 basis-0" justify="start">
        <NavbarBrand className="min-w-0 max-w-fit gap-3">
          <Link
            className="flex min-w-0 items-center justify-start gap-0"
            color="foreground"
            href="/home"
          >
            <img
              alt="SENA Logo"
              className="m-2 h-10 w-auto shrink-0"
              src={SENAIcon}
            />
            <p className="hidden truncate text-lg font-extrabold leading-none text-success sm:block sm:text-xl lg:text-2xl">
              Innovación y
              Competitividad
            </p>
          </Link>
        </NavbarBrand>
      </NavbarContent>

      <NavbarContent
        className="flex shrink-0 basis-auto gap-2"
        justify="end"
      >
        <NavbarItem className="flex min-w-0 gap-2">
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
            <div className="mr-2 flex min-w-0 items-center gap-2 md:mr-4">
              <Tooltip content="Ver tu perfil" placement="bottom">
                <div className="flex min-w-0 flex-row items-center gap-2">
                  <Link
                    aria-label="Ver mi perfil"
                    className="flex shrink-0 items-center"
                    href={`/profile/${user.userId}`}
                  >
                    <FaUserAlt color="gray" size={20} />
                  </Link>{" "}
                  <Link
                    className="hidden max-w-[7rem] truncate text-lg font-bold text-gray md:block md:max-w-[12rem] lg:max-w-[16rem]"
                    href={`/profile/${user.userId}`}
                  >
                    {user?.username}
                  </Link>
                </div>
              </Tooltip>
              <div className="hidden lg:block">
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
