import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Skeleton,
  Button,
  Select,
  SelectItem,
  Chip,
  Spinner,
  Pagination,
} from "@heroui/react";
import { useUserList } from "./hooks/UseUserList";
import ReusableModal from "@/app/shared/components/Modal";
import React, { useEffect, useMemo, useState } from "react";
import { IGetAllUsersRes } from "@/core/users/domain/get-all-users";
import { toast } from "sonner";

const roles = [
  { key: "investigador", label: "Investigador" },
  { key: "admin", label: "Supervisor" },
  { key: "dinamizador", label: "Dinamizador" },
  { key: "Linvestigador", label: "Lider Investigador" },
  { key: "aprendiz", label: "Aprendiz" },
  { key: "coordinador", label: "Coordinador" },
];
import { useAuthStore } from "@/app/shared/auth.store";
import { canModify } from "./utils/CanModify";
import { SearchUsers } from "./components/SearchUsers";
import { IFilterUsersReq } from "@/core/users/domain/filter-users";
import { useSearchUsers } from "./hooks/useSearchUsers";
import DefaultLayout from "@/layouts/default";
import { roleConverter } from "../shared/utils/roleConverter";

export const UserList = () => {
  const { user: currentUser } = useAuthStore();
  const { users, loading, handleEditRole, handleEditStatus } = useUserList();
  const [isOpen, setIsOpen] = React.useState(false);
  const [selectedUser, setSelectedUser] =
    React.useState<IGetAllUsersRes | null>(null);
  const [selectedRole, setSelectedRole] = React.useState<string | null>(null);

  const [isStatusModalOpen, setIsStatusModalOpen] = React.useState(false);
  const [selectedStatus, setSelectedStatus] = React.useState<string | null>(
    null
  );

  const [filters, setFilters] = useState<Partial<IFilterUsersReq>>({});
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { handleSearch } = useSearchUsers();
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      const filtrosLimpios = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v?.toString().trim() !== "")
      );

      handleSearch(filtrosLimpios);
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [filters]);

  const totalPages = Math.max(1, Math.ceil(users.length / rowsPerPage));

  const paginatedUsers = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return users.slice(start, start + rowsPerPage);
  }, [users, page, rowsPerPage]);

  // Volver a la primera página al buscar u ordenar de otra forma
  useEffect(() => {
    setPage(1);
  }, [filters, rowsPerPage]);

  // Si los datos se reducen (filtro o cambio de rol/estado), no dejar la página fuera de rango
  useEffect(() => {
    setPage((current) => Math.min(current, totalPages));
  }, [totalPages]);

  return (
    <DefaultLayout>
      <div>
        <div className="mb-4 mt-6">
          <SearchUsers
            filters={filters}
            onChange={(nuevoFiltro: Partial<IFilterUsersReq>) =>
              setFilters((prev) => ({ ...prev, ...nuevoFiltro }))
            }
            onReset={() => {
              toast.success("Filtros reseteados"), setFilters({});
            }}
          />
        </div>
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold mb-2 text-success">Lista de usuarios:</h2>

          {loading && <Spinner size="md" />}
        </div>
        <Table
          isStriped
          aria-label="Tabla de usuarios"
          classNames={{ th: "bg-accent text-white" }}
          bottomContent={
            users.length > 0 ? (
              <div className="flex w-full flex-col items-center justify-between gap-3 sm:flex-row">
                <span className="text-small text-default-500">
                  Mostrando {Math.min((page - 1) * rowsPerPage + 1, users.length)}-
                  {Math.min(page * rowsPerPage, users.length)} de {users.length} usuarios
                </span>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Select
                    aria-label="Usuarios por página"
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
                    total={totalPages}
                    variant="flat"
                    onChange={(nextPage) => setPage(nextPage)}
                  />
                </div>
              </div>
            ) : null
          }
        >
          <TableHeader>
            <TableColumn>NOMBRE</TableColumn>
            <TableColumn>CORREO</TableColumn>
            <TableColumn>TELEFONO</TableColumn>
            <TableColumn>ROL</TableColumn>
            <TableColumn>ESTADO</TableColumn>
            <TableColumn>ACCIONES</TableColumn>
          </TableHeader>
          <TableBody emptyContent="No se encontraron usuarios.">
            {loading
              ? Array.from({ length: 4 }).map((_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  <TableCell>
                    <Skeleton className="w-24 h-4 rounded-md bg-default-300" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="w-32 h-4 rounded-md bg-default-300" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="w-20 h-4 rounded-md bg-default-300" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="w-20 h-4 rounded-md bg-default-300" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="w-20 h-4 rounded-md bg-default-300" />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Skeleton className="w-16 h-6 rounded-md bg-default-300" />
                      <Skeleton className="w-20 h-6 rounded-md bg-default-300" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
              : paginatedUsers.map((user) => (
                <TableRow key={user._id} className="cursor-pointer hover:bg-default-200" href={`/profile/${user._id}`}>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.SENAemail}</TableCell>
                  <TableCell>{user.telefono}</TableCell>
                  <TableCell>
                    {roleConverter(user.role as string)}
                  </TableCell>
                  <TableCell>
                    <Chip
                      color={user.estado === "activo" ? "success" : "danger"}
                      variant="bordered"
                    >
                      {user.estado}
                    </Chip>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        color="warning"
                        isDisabled={
                          !currentUser ||
                          currentUser.role !== "superadmin" ||
                          currentUser.userId === user._id
                        }
                        size="sm"
                        variant="flat"
                        onClick={() => {
                          setIsOpen(true);
                          setSelectedUser(user);
                        }}
                      >
                        Cambiar rol
                      </Button>
                      <Button
                        color="secondary"
                        isDisabled={
                          !currentUser || !canModify(currentUser, user)
                        }
                        size="sm"
                        variant="flat"
                        onClick={() => {
                          setIsStatusModalOpen(true);
                          setSelectedUser(user);
                          setSelectedStatus(user.estado);
                        }}
                      >
                        Cambiar estado
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>

        <ReusableModal
          isOpen={isOpen}
          modalTitle="Cambiar rol"
          onClose={() => {
            setIsOpen(false);
            setSelectedUser(null);
          }}
        >
          <div className="flex flex-col gap-4 w-full">
            <label className="text-sm text-neutral-700" htmlFor="rol">
              Usuario seleccionado:
              <div className="font-semibold">{selectedUser?.username}</div>
            </label>
            <label className="text-sm text-neutral-700" htmlFor="rol">
              Rol actual:
              <div className="font-semibold">{selectedUser?.role}</div>
            </label>
            <Select
              className="w-full"
              label="Selecciona un rol"
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              {roles.map((role) => (
                <SelectItem
                  key={role.key}
                  isDisabled={role.key === selectedUser?.role}
                  onSelect={() => {
                    setSelectedUser(
                      selectedUser ? { ...selectedUser, role: role.key } : null
                    );
                  }}
                >
                  {role.label}
                </SelectItem>
              ))}
            </Select>

            <div className="flex gap-2 w-full justify-end">
              <Button
                color="success"
                size="md"
                variant="flat"
                onClick={() => {
                  if (selectedUser) {
                    handleEditRole(selectedUser._id, selectedRole || "");
                  }
                  setIsOpen(false);
                  setSelectedUser(null);
                }}
              >
                Guardar
              </Button>
              <Button
                color="danger"
                size="md"
                variant="flat"
                onClick={() => {
                  setIsOpen(false);
                  setSelectedUser(null);
                }}
              >
                Cancelar
              </Button>
            </div>
          </div>
        </ReusableModal>
        <ReusableModal
          isOpen={isStatusModalOpen}
          modalTitle="Cambiar estado"
          onClose={() => {
            setIsStatusModalOpen(false);
            setSelectedUser(null);
          }}
        >
          <div className="flex flex-col gap-4 w-full">
            <label className="text-sm text-neutral-700">
              Usuario seleccionado:
              <div className="font-semibold">{selectedUser?.username}</div>
            </label>
            <label className="text-sm text-neutral-700">
              Estado actual:
              <div className="font-semibold">{selectedUser?.estado}</div>
            </label>
            <Select
              className="w-full"
              label="Selecciona un estado"
              value={selectedStatus || ""}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <SelectItem
                key="activo"
                isDisabled={selectedUser?.estado === "activo"}
              >
                Activo
              </SelectItem>
              <SelectItem
                key="inactivo"
                isDisabled={selectedUser?.estado === "inactivo"}
              >
                Inactivo
              </SelectItem>
            </Select>
            <div className="flex gap-2 w-full justify-end">
              <Button
                color="success"
                size="md"
                variant="flat"
                onClick={() => {
                  if (selectedUser) {
                    handleEditStatus(selectedUser._id, selectedStatus || "");
                  }
                  setIsStatusModalOpen(false);
                  setSelectedUser(null);
                }}
              >
                Guardar
              </Button>
              <Button
                color="danger"
                size="md"
                variant="flat"
                onClick={() => {
                  setIsStatusModalOpen(false);
                  setSelectedUser(null);
                }}
              >
                Cancelar
              </Button>
            </div>
          </div>
        </ReusableModal>
      </div>
    </DefaultLayout>
  );
};
