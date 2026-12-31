import { useCallback } from "react";
import { useAlianzasStore } from "@/app/shared/alianzas.store";
import { ISearchAlianzaReq } from "@/core/AlianzasEstrategicas/domain/search-alianza";

const normalizeFilterValue = (value: unknown) => {
  if (Array.isArray(value)) return value.join(",");
  if (value instanceof Set) return Array.from(value).join(",");
  return value;
};

export const useAlianzas = () => {
  const {
    alianzas,
    singleAlianza,
    loading,
    filterLoading,
    error,
    getAllAlianzas,
    getSingleAlianza,
    deleteAlianza,
    searchAlianzas,
    clearSingleAlianza,
  } = useAlianzasStore();

  const handleSearch = useCallback(
    (searchParams: ISearchAlianzaReq) => {
      const filtrosLimpios = Object.fromEntries(
        Object.entries(searchParams)
          .map(([key, value]) => [key, normalizeFilterValue(value)])
          .filter(([_, value]) => value?.toString().trim() !== "")
      );
      if (Object.keys(filtrosLimpios).length > 0) {
        searchAlianzas(filtrosLimpios as ISearchAlianzaReq);
      } else {
        getAllAlianzas();
      }
    },
    [searchAlianzas, getAllAlianzas]
  );

  return {
    alianzas,
    singleAlianza,
    loading,
    filterLoading,
    error,
    getAllAlianzas,
    getSingleAlianza,
    deleteAlianza,
    searchAlianzas,
    handleSearch,
    clearSingleAlianza,
  };
};
