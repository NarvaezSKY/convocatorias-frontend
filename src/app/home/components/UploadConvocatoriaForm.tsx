import {
  Autocomplete,
  AutocompleteItem,
  Form,
  Input,
  Button,
  Textarea,
  Select,
  SelectItem,
  Divider,
  Chip,
} from "@heroui/react";
import { useEffect, useState, useMemo } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { useUploadConvocatoria } from "../hooks/UseUploadForm";
import { IUploadConvocatoriaReq } from "../../../core/convocatorias/domain/upload-convocatorias";
import { useEditConvocatorias } from "../hooks/UseEditConvocatorias";
import { getDepartments, getCitiesByDepartment } from "../utils/colombiaLocations";
import { poblacionTypes } from "../utils/Poblacion-types";
import { programasFormacion } from "../utils/programasFormacion";

interface Props {
  userId: string;
  method: "upload" | "edit";
  initialValues?: Partial<IUploadConvocatoriaReq>;
  convocatoriaId?: string;
  onClose?: () => void;
}

const yearOptions = [
  "2015",
  "2016",
  "2017",
  "2018",
  "2019",
  "2020",
  "2021",
  "2022",
  "2023",
  "2024",
  "2025",
  "2026",
];

export function UploadConvocatoriaForm({
  userId,
  method,
  convocatoriaId,
  initialValues,
  onClose,
}: Props) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    clearErrors,
    setError,
    formState: { errors },
  } = useForm<IUploadConvocatoriaReq>({
    defaultValues: initialValues,
  });

  const {
    uploadConvocatoria,
    isLoading: isUploading,
    error: uploadError,
  } = useUploadConvocatoria();
  const {
    handlePatchConvocatorias,
    loading: isPatching,
    error: patchError,
  } = useEditConvocatorias();

  const departments = useMemo(() => getDepartments(), []);
  const [selectedDepartments, setSelectedDepartments] = useState<Set<string>>(
    new Set(),
  );
  const [filteredCities, setFilteredCities] = useState<
    Array<{ codigo: string; nombre: string; departamento: string }>
  >([]);
  const [programasInputValue, setProgramasInputValue] = useState("");
  const [casoSentenciaOtro, setCasoSentenciaOtro] = useState("");
  const programasLabelByValue = useMemo(() => {
    const entries = programasFormacion.map(
      (programa) => [programa.value, programa.label] as const,
    );
    return new Map(entries);
  }, []);
  const selectedMunicipios = useWatch({
    control,
    name: "municipiosDeImpacto",
    defaultValue: [],
  }) ?? [];
  const beneficiariosPorMunicipio = useWatch({
    control,
    name: "beneficiariosPorMunicipio",
    defaultValue: [],
  }) ?? [];
  const valorSolicitado = useWatch({
    control,
    name: "valor_solicitado",
  });
  const valorAprobado = useWatch({
    control,
    name: "valor_aprobado",
  });

  const toSafeNumber = (value: unknown) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const toMoneyRaw = (value: string) => value.replace(/\D/g, "");

  const formatMoneyInput = (value: unknown) => {
    const raw = toMoneyRaw(String(value ?? ""));
    if (!raw) {
      return "";
    }

    return new Intl.NumberFormat("es-CO").format(Number(raw));
  };

  const formatMoneyDisplay = (value: number) =>
    new Intl.NumberFormat("es-CO").format(value);

  const diferenciaPresupuesto =
    toSafeNumber(valorSolicitado) - toSafeNumber(valorAprobado);

  // Actualizar ciudades cuando cambian los departamentos seleccionados
  useEffect(() => {
    if (selectedDepartments.size === 0) {
      setFilteredCities([]);
      return;
    }

    const cities: Array<{
      codigo: string;
      nombre: string;
      departamento: string;
    }> = [];
    selectedDepartments.forEach((deptName) => {
      const dept = departments.find((d) => d.nombre === deptName);
      if (dept) {
        const deptCities = getCitiesByDepartment(dept.nombre);
        deptCities.forEach((city) => {
          cities.push({ ...city, departamento: dept.nombre });
        });
      }
    });
    setFilteredCities(cities);
  }, [selectedDepartments, departments]);

  const onSubmit = async (data: IUploadConvocatoriaReq) => {
    let casoOSentencia = (data.caso_o_sentencia ?? "").trim();
    if (casoOSentencia === "Otro") {
      const manual = casoSentenciaOtro.trim();
      if (!manual) {
        setError("caso_o_sentencia", {
          type: "manual",
          message: "Ingresa el valor manual para Otro",
        });
        return;
      }
      if (manual.length > 100) {
        setError("caso_o_sentencia", {
          type: "maxLength",
          message: "Máximo 100 caracteres",
        });
        return;
      }
      casoOSentencia = manual;
    }

    const beneficiariosLimpios = (data.beneficiariosPorMunicipio ?? [])
      .filter((item) => item?.municipio)
      .map((item) => ({
        municipio: item.municipio,
        directos: toSafeNumber(item.directos),
        indirectos: toSafeNumber(item.indirectos),
      }));

    const numeroBeneficiariosDirectos = beneficiariosLimpios.reduce(
      (acc, item) => acc + item.directos,
      0,
    );
    const numeroBeneficiariosIndirectos = beneficiariosLimpios.reduce(
      (acc, item) => acc + item.indirectos,
      0,
    );

    const basePayload = {
      ...data,
      user_id: userId,
      beneficiariosPorMunicipio: beneficiariosLimpios,
      numeroBeneficiariosDirectos,
      numeroBeneficiariosIndirectos,
    };

    if (method === "upload") {
      await uploadConvocatoria({
        ...basePayload,
        caso_o_sentencia: casoOSentencia || undefined,
      });
      if (onClose) {
        onClose();
      }
    } else if (method === "edit" && convocatoriaId !== undefined) {
      await handlePatchConvocatorias(convocatoriaId, {
        ...basePayload,
        caso_o_sentencia: casoOSentencia ? casoOSentencia : null,
      });
    }

    reset();
    setCasoSentenciaOtro("");
  };

  useEffect(() => {
    if (initialValues) {
      console.log("initialValues", initialValues);
      reset(initialValues);
      // Inicializar departamentos seleccionados si existen en initialValues
      if (
        initialValues.departamentosDeImpacto &&
        initialValues.departamentosDeImpacto.length > 0
      ) {
        setSelectedDepartments(new Set(initialValues.departamentosDeImpacto));
      }

      const initialCaso = (initialValues.caso_o_sentencia ?? "").trim();
      if (initialCaso && initialCaso !== "Caso 5 (JEP)" && initialCaso !== "Otro") {
        setValue("caso_o_sentencia", "Otro");
        setCasoSentenciaOtro(initialCaso);
      } else {
        setCasoSentenciaOtro("");
      }
    }
  }, [initialValues, reset, setValue]);

  useEffect(() => {
    const municipios = Array.isArray(selectedMunicipios)
      ? selectedMunicipios
      : [];
    const currentBeneficiarios = Array.isArray(beneficiariosPorMunicipio)
      ? beneficiariosPorMunicipio
      : [];

    const nextBeneficiarios = municipios.map((municipio) => {
      const existente = currentBeneficiarios.find(
        (item) => item?.municipio === municipio,
      );

      return {
        municipio,
        directos: toSafeNumber(existente?.directos),
        indirectos: toSafeNumber(existente?.indirectos),
      };
    });

    const hasChanged =
      nextBeneficiarios.length !== currentBeneficiarios.length ||
      nextBeneficiarios.some((item, index) => {
        const current = currentBeneficiarios[index];
        return (
          current?.municipio !== item.municipio ||
          toSafeNumber(current?.directos) !== item.directos ||
          toSafeNumber(current?.indirectos) !== item.indirectos
        );
      });

    if (hasChanged) {
      setValue("beneficiariosPorMunicipio", nextBeneficiarios, {
        shouldDirty: true,
      });
    }
  }, [selectedMunicipios, beneficiariosPorMunicipio, setValue]);

  const isLoading = isUploading || isPatching;
  const error = uploadError || patchError;

  return (
    <Form
      className="w-full max-w-2xl space-y-4"
      onReset={() => reset()}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Select
        isRequired
        label="Año"
        placeholder="Selecciona una año"
        variant="bordered"
        {...register("year", { required: "Este campo es obligatorio" })}
        errorMessage={errors.year?.message}
        isInvalid={!!errors.year}
      >
        {yearOptions.map((year) => (
          <SelectItem key={year}>{year}</SelectItem>
        ))}
      </Select>

      <Select
        isRequired
        label="Convocatoria"
        placeholder="Selecciona una convocatoria"
        variant="bordered"
        {...register("convocatoria", { required: "Este campo es obligatorio" })}
        errorMessage={errors.convocatoria?.message}
        isInvalid={!!errors.convocatoria}
      >
        <SelectItem key="1">1</SelectItem>
        <SelectItem key="2">2</SelectItem>
        <SelectItem key="3">3</SelectItem>
        <SelectItem key="4">4</SelectItem>
      </Select>

      <Input
        isRequired
        label="Consecutivo"
        placeholder="Consecutivo"
        variant="bordered"
        {...register("consecutivo", { required: "Este campo es obligatorio" })}
        errorMessage={errors.consecutivo?.message}
        isInvalid={!!errors.consecutivo}
      />
      <Select
        isRequired
        label="Direccion oficina regional"
        placeholder="Selecciona un centro"
        variant="bordered"
        {...register("direccion_oficina_regional", {
          required: "Este campo es obligatorio",
        })}
        errorMessage={errors.direccion_oficina_regional?.message}
        isInvalid={!!errors.direccion_oficina_regional}
      >
        <SelectItem key="9307 - CENTRO DE COMERCIO Y SERVICIOS">
          9307 - CENTRO DE COMERCIO Y SERVICIOS
        </SelectItem>
        <SelectItem key="9221 - CENTRO DE TELEINFORMATICA Y PRODUCCIÓN INDUSTRIAL">
          9221 - CENTRO DE TELEINFORMATICA Y PRODUCCIÓN INDUSTRIAL
        </SelectItem>
        <SelectItem key="9113 - CENTRO AGROPECUARIO">
          9113 - CENTRO AGROPECUARIO
        </SelectItem>
      </Select>

      <Select
        isRequired
        label="Mecanismo"
        placeholder="Selecciona tipo de proyecto"
        variant="bordered"
        {...register("tipo_postulacion", {
          required: "Este campo es obligatorio",
        })}
        errorMessage={errors.direccion_oficina_regional?.message}
        isInvalid={!!errors.direccion_oficina_regional}
      >
        <SelectItem key="ACTUALIZACION_EQUIPO">ACTUALIZACION_EQUIPO</SelectItem>
        <SelectItem key="P_METODOLOGIA_GENERAL_AJUSTADA">
          P_METODOLOGIA_GENERAL_AJUSTADA
        </SelectItem>
        <SelectItem key="PLAN DE ACCIÓN">PLAN DE ACCIÓN</SelectItem>
        <SelectItem key="PLANES_OPERATIVO">PLANES_OPERATIVO</SelectItem>
        <SelectItem key="INVESTIGACION">INVESTIGACION (MGA)</SelectItem>
        <SelectItem key="MODERNIZACION">MODERNIZACION (MGA)</SelectItem>
        <SelectItem key="PA_LABORATORIO">PA_LABORATORIO</SelectItem>
        <SelectItem key="PA_TECNOACADEMIA">PA_TECNOACADEMIA</SelectItem>
        <SelectItem key="PA_TECNOPARQUE">PA_TECNOPARQUE</SelectItem>
        <SelectItem key="PITTE">PITTE</SelectItem>
        <SelectItem key="NACIONAL">NACIONAL</SelectItem>
        <SelectItem key="REGIONAL">REGIONAL</SelectItem>
        <SelectItem key="PROYECTOS IAP">PROYECTOS IAP</SelectItem>
      </Select>

      <Select
        isRequired
        label="Estado"
        placeholder="Selecciona un estado"
        variant="bordered"
        {...register("nuevo_estado", {
          required: "Este campo es obligatorio",
        })}
        errorMessage={errors.nuevo_estado?.message}
        isInvalid={!!errors.nuevo_estado}
      >
        <SelectItem key="Postulaciones en recomendación de continuidad">
          Postulaciones en recomendación de continuidad
        </SelectItem>
        <SelectItem key="Postulaciones en revisión">
          Postulaciones en revisión
        </SelectItem>
        <SelectItem key="Postulaciones en revisión del validador">
          Postulaciones en revisión del validador
        </SelectItem>
        <SelectItem key="Postulaciones con observaciones">
          Postulaciones con observaciones
        </SelectItem>
        <SelectItem key="AVAL REGIONAL">Aval Regional</SelectItem>
        <SelectItem key="En ejecución">En ejecución</SelectItem>
        <SelectItem key="Finalizado">Finalizado</SelectItem>
      </Select>

      <Input
        isRequired
        label="Nombre"
        placeholder="Nombre del proyecto o propuesta"
        variant="bordered"
        {...register("nombre", { required: "Este campo es obligatorio" })}
        errorMessage={errors.nombre?.message}
        isInvalid={!!errors.nombre}
      />

      <Controller
        name="caso_o_sentencia"
        control={control}
        render={({ field }) => (
          <div className="space-y-2 w-full">
            <Select
              isClearable
              label="Caso o sentencia"
              placeholder="Selecciona una opción"
              variant="bordered"
              selectedKeys={field.value ? new Set([field.value]) : new Set()}
              onSelectionChange={(keys) => {
                const selected = Array.from(keys as Set<string>)[0] ?? "";
                field.onChange(selected);
                clearErrors("caso_o_sentencia");
                if (selected !== "Otro") {
                  setCasoSentenciaOtro("");
                }
              }}
            >
              <SelectItem key="Caso 5 (JEP)">Caso 5 (JEP)</SelectItem>
              <SelectItem key="Otro">Otro</SelectItem>
            </Select>

            {field.value === "Otro" && (
              <Input
                label="Otro (manual)"
                placeholder="Ingresa el caso o sentencia"
                variant="bordered"
                maxLength={100}
                value={casoSentenciaOtro}
                onChange={(event) => {
                  setCasoSentenciaOtro(event.target.value);
                  if (event.target.value.trim()) {
                    clearErrors("caso_o_sentencia");
                  }
                }}
                description={`${casoSentenciaOtro.length}/100`}
                errorMessage={errors.caso_o_sentencia?.message}
                isInvalid={!!errors.caso_o_sentencia}
              />
            )}
          </div>
        )}
      />

      <Controller
        name="valor_solicitado"
        control={control}
        rules={{ required: "Este campo es obligatorio" }}
        render={({ field }) => (
          <Input
            isRequired
            label="Valor solicitado"
            placeholder="Ej: 10.000.000"
            variant="bordered"
            inputMode="numeric"
            value={formatMoneyInput(field.value)}
            onChange={(event) => field.onChange(toMoneyRaw(event.target.value))}
            errorMessage={errors.valor_solicitado?.message}
            isInvalid={!!errors.valor_solicitado}
          />
        )}
      />

      <Controller
        name="valor_aprobado"
        control={control}
        rules={{ required: "Este campo es obligatorio" }}
        render={({ field }) => (
          <Input
            isRequired
            label="Valor aprobado"
            placeholder="Ej: 10.000.000"
            variant="bordered"
            inputMode="numeric"
            value={formatMoneyInput(field.value)}
            onChange={(event) => field.onChange(toMoneyRaw(event.target.value))}
            errorMessage={errors.valor_aprobado?.message}
            isInvalid={!!errors.valor_aprobado}
          />
        )}
      />

      <Controller
        name="valor_comprometido"
        control={control}
        render={({ field }) => (
          <Input
            label="Valor comprometido"
            placeholder="Ej: 10.000.000"
            variant="bordered"
            inputMode="numeric"
            value={formatMoneyInput(field.value)}
            onChange={(event) => field.onChange(toMoneyRaw(event.target.value))}
          />
        )}
      />

      <Controller
        name="valor_pagado"
        control={control}
        render={({ field }) => (
          <Input
            label="Valor pagado"
            placeholder="Ej: 10.000.000"
            variant="bordered"
            inputMode="numeric"
            value={formatMoneyInput(field.value)}
            onChange={(event) => field.onChange(toMoneyRaw(event.target.value))}
          />
        )}
      />

      <Input
        label="Diferencia presupuesto"
        placeholder="Se calcula automáticamente"
        variant="bordered"
        isReadOnly
        value={formatMoneyDisplay(diferenciaPresupuesto)}
      />

      <Input
        label="Fecha de Aprobación"
        type="date"
        variant="bordered"
        {...register("fecha_aprobacion")}
      />

      <Input
        label="Fecha de Inicio"
        type="date"
        variant="bordered"
        {...register("fecha_inicio")}
      />

      <Input
        label="Fecha de Finalización"
        type="date"
        variant="bordered"
        {...register("fecha_fin")}
      />

      <Textarea
        label="Observaciones (opcional)"
        placeholder="Escribe alguna observación"
        variant="bordered"
        {...register("observaciones")}
      />
      <Input
        label="URL"
        placeholder="Ej: https://www.ejemplo.com"
        type="url"
        variant="bordered"
        {...register("url")}
      />

      <Controller
        name="programasRelacionados"
        control={control}
        render={({ field }) => (
          <div className="space-y-2 w-full">
            <Autocomplete
              label="Programas de formacion involucrados"
              placeholder="Busca por nombre del programa"
              fullWidth
              className="w-full"
              variant="bordered"
              size="md"
              radius="md"
              inputValue={programasInputValue}
              onInputChange={setProgramasInputValue}
              onSelectionChange={(key) => {
                const value = key ? String(key) : "";
                const current = Array.isArray(field.value)
                  ? field.value
                  : [];
                if (!value || current.includes(value)) {
                  setProgramasInputValue("");
                  return;
                }

                field.onChange([...current, value]);
                setProgramasInputValue("");
              }}
            >
              {programasFormacion.map((programa) => (
                <AutocompleteItem key={programa.value}>
                  {programa.label}
                </AutocompleteItem>
              ))}
            </Autocomplete>
            {Array.isArray(field.value) && field.value.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {field.value.map((programa) => (
                  <Chip
                    key={programa}
                    color="primary"
                    size="sm"
                    variant="flat"
                    onClose={() => {
                      const current = Array.isArray(field.value)
                        ? field.value
                        : [];
                      field.onChange(
                        current.filter((item) => item !== programa),
                      );
                    }}
                  >
                    {programasLabelByValue.get(programa) ?? programa}
                  </Chip>
                ))}
              </div>
            )}
          </div>
        )}
      />
      <Divider />
      <h2 className="font-bold text-success text-xl">
        Poblaciones involucradas (opcional)
      </h2>

      <Controller
        name="departamentosDeImpacto"
        control={control}
        render={({ field }) => (
          <Select
            isClearable
            variant="bordered"
            label="Departamentos de impacto"
            placeholder="Selecciona los departamentos involucrados"
            selectionMode="multiple"
            selectedKeys={field.value ? new Set(field.value) : new Set()}
            onSelectionChange={(keys) => {
              const selectedArray = Array.from(keys as Set<string>);
              field.onChange(selectedArray);
              setSelectedDepartments(keys as Set<string>);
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
            variant="bordered"
            label="Municipios de impacto"
            placeholder={
              selectedDepartments.size === 0
                ? "Primero selecciona departamentos"
                : "Selecciona los municipios involucrados"
            }
            selectionMode="multiple"
            isDisabled={selectedDepartments.size === 0}
            selectedKeys={field.value ? new Set(field.value) : new Set()}
            onSelectionChange={(keys) => {
              const selectedArray = Array.from(keys as Set<string>);
              field.onChange(selectedArray);
            }}
          >
            {filteredCities.map((city) => {
              const displayText = `${city.nombre} (${city.departamento})`;
              return (
                <SelectItem key={displayText} textValue={displayText}>
                  {displayText}
                </SelectItem>
              );
            })}
          </Select>
        )}
      />
      <Controller
        name="tiposPoblacionesAtendidas"
        control={control}
        render={({ field }) => (
          <Select
            label="Tipos de poblaciones atendidas"
            placeholder="Selecciona las poblaciones beneficiadas"
            variant="bordered"
            selectionMode="multiple"
            selectedKeys={field.value ? new Set(field.value) : new Set()}
            onSelectionChange={(keys) => {
              const selectedArray = Array.from(keys as Set<string>);
              field.onChange(selectedArray);
            }}
            errorMessage={errors.tiposPoblacionesAtendidas?.message}
            isInvalid={!!errors.tiposPoblacionesAtendidas}
          >
            {poblacionTypes.map((poblacion) => (
              <SelectItem key={poblacion.name} textValue={poblacion.name}>
                {poblacion.name}
              </SelectItem>
            ))}
          </Select>
        )}
      />

      {Array.isArray(selectedMunicipios) && selectedMunicipios.length > 0 ? (
        <div className="space-y-3 w-full">
          <h3 className="font-semibold text-success">
            Beneficiarios por municipio
          </h3>
          {selectedMunicipios.map((municipio, index) => (
            <div
              key={municipio}
              className="grid grid-cols-1 md:grid-cols-2 gap-3 border border-default-200 rounded-medium p-3"
            >
              <Input
                label="Municipio"
                variant="bordered"
                isReadOnly
                value={municipio}
              />
              <div className="hidden md:block" />
              <Input
                type="number"
                label="Beneficiarios directos"
                min={0}
                variant="bordered"
                {...register(`beneficiariosPorMunicipio.${index}.directos` as const, {
                  valueAsNumber: true,
                  min: 0,
                })}
              />
              <Input
                type="number"
                label="Beneficiarios indirectos"
                min={0}
                variant="bordered"
                {...register(`beneficiariosPorMunicipio.${index}.indirectos` as const, {
                  valueAsNumber: true,
                  min: 0,
                })}
              />
              <input
                type="hidden"
                {...register(`beneficiariosPorMunicipio.${index}.municipio` as const)}
                value={municipio}
              />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-default-500">
          Selecciona uno o más municipios para registrar beneficiarios por cada uno.
        </p>
      )}

      <Input
        type="number"
        label="Total de beneficiarios (directos)"
        placeholder="Se calcula automáticamente con base en los municipios"
        variant="bordered"
        isReadOnly
        value={String(
          (beneficiariosPorMunicipio ?? []).reduce(
            (acc, item) => acc + toSafeNumber(item?.directos),
            0,
          ),
        )}
      />

      <Input
        type="number"
        label="Total de beneficiarios (indirectos)"
        placeholder="Se calcula automáticamente con base en los municipios"
        variant="bordered"
        isReadOnly
        value={String(
          (beneficiariosPorMunicipio ?? []).reduce(
            (acc, item) => acc + toSafeNumber(item?.indirectos),
            0,
          ),
        )}
      />

      {error && <span className="text-danger text-sm -mt-2">{error}</span>}

      <div className="flex gap-4 w-full">
        <Button
          color="success"
          isDisabled={isLoading}
          type="submit"
          variant="flat"
          className="w-full"
        >
          {isLoading
            ? "Cargando..."
            : method === "edit"
              ? "Actualizar"
              : "Subir"}
        </Button>
        <Button type="reset" variant="flat" className="w-full">
          Limpiar
        </Button>
      </div>
    </Form>
  );
}
