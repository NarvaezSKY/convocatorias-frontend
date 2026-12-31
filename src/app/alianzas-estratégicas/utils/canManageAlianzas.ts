// Mismos roles que Proyectos (ConvocatoriasTable) para crear, editar,
// eliminar y consultar el plan de desarrollo.
export const CAN_MANAGE_ALIANZAS = [
  "superadmin",
  "dinamizador",
  "Linvestigador",
  "investigador",
] as const;

export const canManageAlianzas = (role?: string | null): boolean =>
  CAN_MANAGE_ALIANZAS.includes(role as (typeof CAN_MANAGE_ALIANZAS)[number]);
