import { useState } from "react";
import { toast } from "sonner";
import { useAlianzasStore } from "@/app/shared/alianzas.store";
import { IUploadAlianzaReq } from "@/core/AlianzasEstrategicas/domain/upload-alianza";

export const useCreateAlianza = () => {
  const { uploadAlianza: uploadAlianzaService, getAllAlianzas } = useAlianzasStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadAlianza = async (data: IUploadAlianzaReq): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      await uploadAlianzaService(data);
      toast.success("Alianza creada correctamente");    
      await getAllAlianzas();
      return true;
    } catch (err) {
      console.error(err);
      setError("No se pudo crear la alianza");
      toast.error("No se pudo crear la alianza");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return { uploadAlianza, isLoading, error };
};
