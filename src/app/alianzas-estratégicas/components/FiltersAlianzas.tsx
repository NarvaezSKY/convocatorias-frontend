import { Button, Card, Input, Select, SelectItem, Spinner, Tooltip } from "@heroui/react";
import { useMemo } from "react";
import { CiEraser } from "react-icons/ci";
import { ISearchAlianzaReq } from "@/core/AlianzasEstrategicas/domain/search-alianza";
import { useAlianzasStore } from "@/app/shared/alianzas.store";
import { getCitiesByDepartment, getDepartments } from "@/app/home/utils/colombiaLocations";
import {
  ANIOS_ALIANZA,
  CENTROS_VINCADOS,
  COMUNIDADES,
  ENTIDADES_PUBLICAS,
  ESTADOS_ALIANZA,
  PERSONAS_CONTRATOS,
  SECTOR_EMPRESARIAL,
} from "../utils/alianzaOptions";

interface FiltrosProps {
  filtros: ISearchAlianzaReq;
  onChange: (filtro: Partial<ISearchAlianzaReq>) => void;
  onReset: () => void;
}

const toKeys = (value?: string | number | string[]): Set<string> => {
  if (Array.isArray(value)) return new Set(value.map(String));
  if (value === undefined || value === null || value === "") return new Set();
  return new Set([String(value)]);
};

const toSelectionArray = (keys: unknown): string[] => {
  if (keys === "all" || keys == null) return [];
  if (keys instanceof Set) return Array.from(keys).map(String);
  if (Array.isArray(keys)) return keys.map(String);
  return [String(keys)];
};

const toStringArray = (value?: string | number | string[]): string[] => {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (value === undefined || value === null || value === "") return [];
  return [String(value)];
};

const toInputValue = (value?: string | number | string[]): string =>
  typeof value === "string" || typeof value === "number" ? String(value) : "";

const cityDisplayText = (nombre: string, departamento: string) => `${nombre} (${departamento})`;

export default function FiltersAlianzas({ filtros, onChange, onReset }: FiltrosProps) {
  const { filterLoading } = useAlianzasStore();

  const departments = useMemo(() => getDepartments(), []);
  const selectedDepartments = toStringArray(filtros.departamentosDeImpacto);
  const selectedDepartmentsKey = selectedDepartments.join("|");
  const filteredCities = useMemo(
    () =>
      (selectedDepartmentsKey ? selectedDepartmentsKey.split("|") : []).flatMap((deptName) =>
        getCitiesByDepartment(deptName).map((city) => ({
          ...city,
          departamento: deptName,
          displayText: cityDisplayText(city.nombre, deptName),
        })),
      ),
    [selectedDepartmentsKey],
  );

  return (
    <div>
      <Card className="p-4">
        <h2 className="text-lg font-semibold text-[#01314d] mb-4">Filtros de búsqueda</h2>
        <div className="mb-4 grid grid-cols-1 lg:grid-cols-4 gap-4">
          <Input
            label="Consecutivo"
            placeholder="Buscar por consecutivo"
            radius="sm"
            size="sm"
            variant="bordered"
            value={toInputValue(filtros.consecutivo)}
            onChange={(e) => onChange({ consecutivo: e.target.value })}
          />

          <Input
            label="Nombre"
            placeholder="Buscar por nombre"
            radius="sm"
            size="sm"
            variant="bordered"
            value={toInputValue(filtros.nombre)}
            onChange={(e) => onChange({ nombre: e.target.value })}
          />

          <div className="flex flex-col gap-2 w-full max-w-xs">
            <Select
              fullWidth
              isClearable
              label="Año"
              placeholder="Selecciona un año"
              selectionMode="multiple"
              selectedKeys={toKeys(filtros.year)}
              size="sm"
              variant="bordered"
              onSelectionChange={(keys) => onChange({ year: toSelectionArray(keys) })}
            >
              {ANIOS_ALIANZA.map((year) => (
                <SelectItem key={year}>{year}</SelectItem>
              ))}
            </Select>
          </div>

          <Input
            label="Convocatoria"
            placeholder="Buscar por convocatoria"
            radius="sm"
            size="sm"
            variant="bordered"
            value={toInputValue(filtros.convocatoria)}
            onChange={(e) => onChange({ convocatoria: e.target.value })}
          />

          <Input
            label="Alianza"
            placeholder="Buscar por alianza"
            radius="sm"
            size="sm"
            variant="bordered"
            value={toInputValue(filtros.alianza)}
            onChange={(e) => onChange({ alianza: e.target.value })}
          />

          <div className="flex flex-col gap-2 w-full max-w-xs">
            <Select
              fullWidth
              isClearable
              label="Estado"
              placeholder="Selecciona un estado"
              selectionMode="multiple"
              selectedKeys={toKeys(filtros.estado)}
              size="sm"
              variant="bordered"
              onSelectionChange={(keys) => onChange({ estado: toSelectionArray(keys) })}
            >
              {ESTADOS_ALIANZA.map((estado) => (
                <SelectItem key={estado}>
                  {estado.charAt(0).toUpperCase() + estado.slice(1)}
                </SelectItem>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-2 w-full max-w-xs">
            <Select
              fullWidth
              isClearable
              label="Centros vinculados"
              placeholder="Selecciona centros"
              selectionMode="multiple"
              selectedKeys={toKeys(filtros.centrosVinculados)}
              size="sm"
              variant="bordered"
              onSelectionChange={(keys) => onChange({ centrosVinculados: toSelectionArray(keys) })}
            >
              {CENTROS_VINCADOS.map((centro) => (
                <SelectItem key={centro}>{centro}</SelectItem>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-2 w-full max-w-xs">
            <Select
              fullWidth
              isClearable
              label="Responsabilidades del SENA"
              placeholder="Selecciona responsabilidades"
              selectionMode="multiple"
              selectedKeys={toKeys(filtros.responsabilidadesDelSen)}
              size="sm"
              variant="bordered"
              onSelectionChange={(keys) => onChange({ responsabilidadesDelSen: toSelectionArray(keys) })}
            >
              {PERSONAS_CONTRATOS.map((item) => (
                <SelectItem key={item}>{item}</SelectItem>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-2 w-full max-w-xs">
            <Select
              fullWidth
              isClearable
              label="Comunidades"
              placeholder="Selecciona comunidades"
              selectionMode="multiple"
              selectedKeys={toKeys(filtros.comunidades)}
              size="sm"
              variant="bordered"
              onSelectionChange={(keys) => onChange({ comunidades: toSelectionArray(keys) })}
            >
              {COMUNIDADES.map((item) => (
                <SelectItem key={item}>{item}</SelectItem>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-2 w-full max-w-xs">
            <Select
              fullWidth
              isClearable
              label="Sector empresarial"
              placeholder="Selecciona sectores"
              selectionMode="multiple"
              selectedKeys={toKeys(filtros.sectorEmpresarial)}
              size="sm"
              variant="bordered"
              onSelectionChange={(keys) => onChange({ sectorEmpresarial: toSelectionArray(keys) })}
            >
              {SECTOR_EMPRESARIAL.map((item) => (
                <SelectItem key={item}>{item}</SelectItem>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-2 w-full max-w-xs">
            <Select
              fullWidth
              isClearable
              label="Entidades públicas"
              placeholder="Selecciona entidades"
              selectionMode="multiple"
              selectedKeys={toKeys(filtros.entidadesPublicas)}
              size="sm"
              variant="bordered"
              onSelectionChange={(keys) => onChange({ entidadesPublicas: toSelectionArray(keys) })}
            >
              {ENTIDADES_PUBLICAS.map((item) => (
                <SelectItem key={item}>{item}</SelectItem>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-2 w-full max-w-xs">
            <Select
              fullWidth
              isClearable
              label="Departamentos de impacto"
              placeholder="Selecciona departamentos"
              selectionMode="multiple"
              selectedKeys={new Set(selectedDepartments)}
              size="sm"
              variant="bordered"
              onSelectionChange={(keys) => {
                const deps = toSelectionArray(keys);
                const allowed = new Set(
                  deps.flatMap((dept) =>
                    getCitiesByDepartment(dept).map((city) => cityDisplayText(city.nombre, dept)),
                  ),
                );
                const currentMunicipios = toSelectionArray(filtros.municipiosDeImpacto);
                onChange({
                  departamentosDeImpacto: deps,
                  municipiosDeImpacto: currentMunicipios.filter((municipio) => allowed.has(municipio)),
                });
              }}
            >
              {departments.map((department) => (
                <SelectItem key={department.nombre} textValue={department.nombre}>
                  {department.nombre}
                </SelectItem>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-2 w-full max-w-xs">
            <Select
              fullWidth
              isClearable
              isDisabled={selectedDepartments.length === 0}
              label="Municipios de impacto"
              placeholder={
                selectedDepartments.length === 0
                  ? "Primero selecciona departamentos"
                  : "Selecciona municipios"
              }
              selectionMode="multiple"
              selectedKeys={toKeys(filtros.municipiosDeImpacto)}
              size="sm"
              variant="bordered"
              onSelectionChange={(keys) => onChange({ municipiosDeImpacto: toSelectionArray(keys) })}
            >
              {filteredCities.map((city) => (
                <SelectItem key={city.displayText} textValue={city.displayText}>
                  {city.displayText}
                </SelectItem>
              ))}
            </Select>
          </div>

          <div className="flex flex-col justify-end">
            <Tooltip content="Limpiar filtros">
              <Button
                className="w-full"
                color="danger"
                radius="sm"
                size="lg"
                type="button"
                variant="flat"
                onPress={onReset}
              >
                <CiEraser className="w-7 h-7" />
              </Button>
            </Tooltip>
          </div>
        </div>
      </Card>
      {filterLoading && (
        <div className="flex justify-center mt-4 items-center h-12 rounded-full w-full">
          <Spinner variant="simple" color="success" />
          <span className="ml-2 text-success">Solo un momento...</span>
        </div>
      )}
    </div>
  );
}
