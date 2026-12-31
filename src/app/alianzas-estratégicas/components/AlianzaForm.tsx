import { Form, Input, Button, Textarea, Select, SelectItem } from "@heroui/react";
import { useEffect, useMemo } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { IUploadAlianzaReq } from "@/core/AlianzasEstrategicas/domain/upload-alianza";
import { getCitiesByDepartment, getDepartments } from "@/app/home/utils/colombiaLocations";
import { useCreateAlianza } from "../hooks/useCreateAlianza";
import { useEditAlianza } from "../hooks/useEditAlianza";
import {
  ESTADOS_ALIANZA,
  PERSONAS_CONTRATOS,
  CENTROS_VINCADOS,
  COMUNIDADES,
  SECTOR_EMPRESARIAL,
  ENTIDADES_PUBLICAS,
} from "../utils/alianzaOptions";

interface Props {
  method: "upload" | "edit";
  initialValues?: Partial<IUploadAlianzaReq>;
  alianzaId?: string;
  onClose?: () => void;
}

const toSelectionArray = (keys: unknown): string[] =>
  keys === "all" ? [] : Array.from(keys as Set<string>).map(String);

const cityDisplayText = (nombre: string, departamento: string) => `${nombre} (${departamento})`;

export function AlianzaForm({ method, initialValues, alianzaId, onClose }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<IUploadAlianzaReq>({
    defaultValues: {
      estado: "presentado",
      responsabilidadesDelSen: [],
      centrosVinculados: [],
      comunidades: [],
      sectorEmpresarial: [],
      entidadesPublicas: [],
      departamentosDeImpacto: [],
      municipiosDeImpacto: [],
      ...initialValues,
    },
  });

  const departments = useMemo(() => getDepartments(), []);
  const selectedDepartments = useWatch({ control, name: "departamentosDeImpacto" }) ?? [];
  const filteredCities = useMemo(
    () =>
      selectedDepartments.flatMap((deptName) =>
        getCitiesByDepartment(deptName).map((city) => ({
          ...city,
          departamento: deptName,
          displayText: cityDisplayText(city.nombre, deptName),
        })),
      ),
    [selectedDepartments],
  );

  const { uploadAlianza, isLoading: isUploading, error: uploadError } = useCreateAlianza();
  const { handlePatchAlianza, isLoading: isPatching, error: patchError } = useEditAlianza();

  useEffect(() => {
    if (initialValues) {
      reset({
        estado: "presentado",
        responsabilidadesDelSen: [],
        centrosVinculados: [],
        comunidades: [],
        sectorEmpresarial: [],
        entidadesPublicas: [],
        departamentosDeImpacto: [],
        municipiosDeImpacto: [],
        ...initialValues,
      });
    }
  }, [initialValues, reset]);

  const onSubmit = async (data: IUploadAlianzaReq) => {
    const payload: IUploadAlianzaReq = {
      ...data,
      valor_solicitado:
        data.valor_solicitado === "" || data.valor_solicitado === undefined || data.valor_solicitado === null
          ? undefined
          : Number(data.valor_solicitado),
      valor_proyecto:
        data.valor_proyecto === "" || data.valor_proyecto === undefined || data.valor_proyecto === null
          ? undefined
          : Number(data.valor_proyecto),
    };

    let success = false;
    if (method === "upload") {
      success = await uploadAlianza(payload);
    } else if (method === "edit" && alianzaId) {
      success = await handlePatchAlianza(alianzaId, payload);
    }

    if (success && onClose) onClose();
  };

  const isLoading = isUploading || isPatching;
  const error = uploadError || patchError;

  return (
    <Form className="w-full space-y-4" onReset={() => reset()} onSubmit={handleSubmit(onSubmit)}>
      <Input
        isRequired
        label="Consecutivo"
        placeholder="Consecutivo"
        variant="bordered"
        {...register("consecutivo", { required: "Este campo es obligatorio" })}
        errorMessage={errors.consecutivo?.message}
        isInvalid={!!errors.consecutivo}
      />

      <Input
        isRequired
        label="Nombre"
        placeholder="Nombre del proyecto"
        variant="bordered"
        {...register("nombre", { required: "Este campo es obligatorio" })}
        errorMessage={errors.nombre?.message}
        isInvalid={!!errors.nombre}
      />

      <Input
        type="number"
        label="Año"
        placeholder="Ej: 2026"
        variant="bordered"
        {...register("year")}
      />

      <Input
        label="Convocatoria (con quién se presenta)"
        placeholder="Convocatoria"
        variant="bordered"
        {...register("convocatoria")}
      />

      <Input
        label="Alianza"
        placeholder="Nombre de la alianza"
        variant="bordered"
        {...register("alianza")}
      />

      <Input
        type="number"
        label="Valor Solicitado"
        placeholder="0"
        variant="bordered"
        min={0}
        {...register("valor_solicitado")}
      />

      <Input
        type="number"
        label="Valor del proyecto"
        placeholder="0"
        variant="bordered"
        min={0}
        {...register("valor_proyecto")}
      />

      <Controller
        name="estado"
        control={control}
        rules={{ required: "Este campo es obligatorio" }}
        render={({ field }) => (
          <Select
            isRequired
            label="Estado"
            placeholder="Selecciona un estado"
            variant="bordered"
            selectedKeys={field.value ? new Set([field.value]) : new Set()}
            onSelectionChange={(keys) => {
              const selected = toSelectionArray(keys)[0] ?? "";
              field.onChange(selected);
            }}
            errorMessage={errors.estado?.message}
            isInvalid={!!errors.estado}
          >
            {ESTADOS_ALIANZA.map((estado) => (
              <SelectItem key={estado}>{estado.charAt(0).toUpperCase() + estado.slice(1)}</SelectItem>
            ))}
          </Select>
        )}
      />

      <Controller
        name="responsabilidadesDelSen"
        control={control}
        render={({ field }) => (
          <Select
            label="Responsabilidades del SENA (personas con contrato)"
            placeholder="Selecciona una o más opciones"
            variant="bordered"
            selectionMode="multiple"
            selectedKeys={new Set(field.value ?? [])}
            onSelectionChange={(keys) => field.onChange(toSelectionArray(keys))}
          >
            {PERSONAS_CONTRATOS.map((item) => (
              <SelectItem key={item}>{item}</SelectItem>
            ))}
          </Select>
        )}
      />

      <Textarea
        label="Obligaciones"
        placeholder="Describe las obligaciones"
        variant="bordered"
        {...register("obligaciones")}
      />

      <Controller
        name="centrosVinculados"
        control={control}
        render={({ field }) => (
          <Select
            label="Centros vinculados"
            placeholder="Selecciona centros vinculados"
            variant="bordered"
            selectionMode="multiple"
            selectedKeys={new Set(field.value ?? [])}
            onSelectionChange={(keys) => field.onChange(toSelectionArray(keys))}
          >
            {CENTROS_VINCADOS.map((item) => (
              <SelectItem key={item}>{item}</SelectItem>
            ))}
          </Select>
        )}
      />

      <Controller
        name="comunidades"
        control={control}
        render={({ field }) => (
          <Select
            label="Comunidades"
            placeholder="Selecciona comunidades"
            variant="bordered"
            selectionMode="multiple"
            selectedKeys={new Set(field.value ?? [])}
            onSelectionChange={(keys) => field.onChange(toSelectionArray(keys))}
          >
            {COMUNIDADES.map((item) => (
              <SelectItem key={item}>{item}</SelectItem>
            ))}
          </Select>
        )}
      />

      <Controller
        name="sectorEmpresarial"
        control={control}
        render={({ field }) => (
          <Select
            label="Sector empresarial"
            placeholder="Selecciona sector empresarial"
            variant="bordered"
            selectionMode="multiple"
            selectedKeys={new Set(field.value ?? [])}
            onSelectionChange={(keys) => field.onChange(toSelectionArray(keys))}
          >
            {SECTOR_EMPRESARIAL.map((item) => (
              <SelectItem key={item}>{item}</SelectItem>
            ))}
          </Select>
        )}
      />

      <Controller
        name="entidadesPublicas"
        control={control}
        render={({ field }) => (
          <Select
            label="Entidades públicas"
            placeholder="Selecciona entidades públicas"
            variant="bordered"
            selectionMode="multiple"
            selectedKeys={new Set(field.value ?? [])}
            onSelectionChange={(keys) => field.onChange(toSelectionArray(keys))}
          >
            {ENTIDADES_PUBLICAS.map((item) => (
              <SelectItem key={item}>{item}</SelectItem>
            ))}
          </Select>
        )}
      />

      <Controller
        name="departamentosDeImpacto"
        control={control}
        render={({ field }) => (
          <Select
            isClearable
            label="Departamentos de impacto"
            placeholder="Selecciona los departamentos involucrados"
            variant="bordered"
            selectionMode="multiple"
            selectedKeys={new Set(field.value ?? [])}
            onSelectionChange={(keys) => {
              const deps = toSelectionArray(keys);
              field.onChange(deps);
              const allowed = new Set(
                deps.flatMap((dept) =>
                  getCitiesByDepartment(dept).map((city) => cityDisplayText(city.nombre, dept)),
                ),
              );
              const currentMunicipios = getValues("municipiosDeImpacto") ?? [];
              const nextMunicipios = currentMunicipios.filter((municipio) => allowed.has(municipio));
              if (nextMunicipios.length !== currentMunicipios.length) {
                setValue("municipiosDeImpacto", nextMunicipios);
              }
            }}
          >
            {departments.map((department) => (
              <SelectItem key={department.nombre} textValue={department.nombre}>
                {department.nombre}
              </SelectItem>
            ))}
          </Select>
        )}
      />

      <Controller
        name="municipiosDeImpacto"
        control={control}
        render={({ field }) => (
          <Select
            isClearable
            label="Municipios de impacto"
            placeholder={
              selectedDepartments.length === 0
                ? "Primero selecciona departamentos"
                : "Selecciona los municipios involucrados"
            }
            variant="bordered"
            selectionMode="multiple"
            isDisabled={selectedDepartments.length === 0}
            selectedKeys={new Set(field.value ?? [])}
            onSelectionChange={(keys) => field.onChange(toSelectionArray(keys))}
          >
            {filteredCities.map((city) => (
              <SelectItem key={city.displayText} textValue={city.displayText}>
                {city.displayText}
              </SelectItem>
            ))}
          </Select>
        )}
      />

      <Input
        label="Link"
        placeholder="https://..."
        type="url"
        variant="bordered"
        {...register("link")}
      />

      {error && <span className="text-danger text-sm -mt-2">{error}</span>}

      <div className="flex gap-4 w-full">
        <Button color="success" isDisabled={isLoading} type="submit" variant="flat" className="w-full">
          {isLoading ? "Cargando..." : method === "edit" ? "Actualizar" : "Crear alianza"}
        </Button>
        <Button type="reset" variant="flat" className="w-full">
          Limpiar
        </Button>
      </div>
    </Form>
  );
}
