import { useState } from "react";
import { toast } from "sonner";
import { useAlianzasStore } from "@/app/shared/alianzas.store";
import { IPatchAlianzaReq } from "@/core/AlianzasEstrategicas/domain/patch-alianza";

export const useEditAlianza = () => {
  const { patchAlianza, getAllAlianzas } = useAlianzasStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePatchAlianza = async (id: string, data: IPatchAlianzaReq): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      await patchAlianza(id, data);
      toast.success("Alianza actualizada correctamente");
      await getAllAlianzas();
      return true;
    } catch (err) {
      console.error(err);
      setError("No se pudo actualizar la alianza");
      toast.error("No se pudo actualizar la alianza");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return { handlePatchAlianza, isLoading, error };
};
