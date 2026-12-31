import { create } from "zustand";
import { alianzasRepository } from "../../core/AlianzasEstrategicas/infrastructure/alianzas.repository";
import { IGetAllAlianzaRes } from "@/core/AlianzasEstrategicas/domain/get-all-alianzas";
import { IUploadAlianzaReq } from "@/core/AlianzasEstrategicas/domain/upload-alianza";
import { IPatchAlianzaReq } from "@/core/AlianzasEstrategicas/domain/patch-alianza";
import { ISearchAlianzaReq } from "@/core/AlianzasEstrategicas/domain/search-alianza";
import {
  getAllAlianzasUseCase,
  getSingleAlianzaUseCase,
  uploadAlianzaUseCase,
  patchAlianzaUseCase,
  deleteAlianzaUseCase,
  searchAlianzasUseCase,
} from "@/core/AlianzasEstrategicas/application";

type State = {
  alianzas: IGetAllAlianzaRes[];
  singleAlianza: IGetAllAlianzaRes | null;
  loading: boolean;
  filterLoading: boolean;
  error: string | null;
};

type Actions = {
  getAllAlianzas: () => Promise<IGetAllAlianzaRes[]>;
  getSingleAlianza: (id: string) => Promise<IGetAllAlianzaRes>;
  uploadAlianza: (data: IUploadAlianzaReq) => Promise<void>;
  patchAlianza: (id: string, data: IPatchAlianzaReq) => Promise<void>;
  deleteAlianza: (id: string) => Promise<void>;
  searchAlianzas: (data: ISearchAlianzaReq) => Promise<void>;
  clearSingleAlianza: () => void;
};

type Store = State & Actions;

// Solo la última petición de listado/filtro puede escribir en el estado,
// así una respuesta lenta no pisa el resultado de una búsqueda más reciente.
let listRequestId = 0;

export const useAlianzasStore = create<Store>((set) => ({
  alianzas: [],
  singleAlianza: null,
  loading: false,
  filterLoading: false,
  error: null,

  getAllAlianzas: async () => {
    const requestId = ++listRequestId;
    set({ loading: true, filterLoading: false, error: null });
    try {
      const alianzas = await getAllAlianzasUseCase(alianzasRepository)();
      if (requestId === listRequestId) {
        set({ alianzas, error: null, loading: false });
      }
      return alianzas;
    } catch (error) {
      console.error("Error fetching alianzas:", error);
      if (requestId === listRequestId) {
        set({ error: "Error fetching alianzas", loading: false });
      }
      throw error;
    }
  },

  getSingleAlianza: async (id) => {
    set({ loading: true, error: null, singleAlianza: null });
    try {
      const alianza = await getSingleAlianzaUseCase(alianzasRepository)(id);
      if (!alianza) {
        throw new Error("Alianza not found");
      }
      set({ singleAlianza: alianza, loading: false });
      return alianza;
    } catch (error) {
      console.error("Error fetching alianza:", error);
      set({ error: "Error fetching alianza", loading: false });
      throw error;
    }
  },

  uploadAlianza: async (data) => {
    set({ loading: true, error: null });
    try {
      await uploadAlianzaUseCase(alianzasRepository)(data);
    } catch (error) {
      console.error("Error uploading alianza:", error);
      set({ error: "Error uploading alianza" });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  patchAlianza: async (id, data) => {
    set({ loading: true, error: null });
    try {
      await patchAlianzaUseCase(alianzasRepository)(id, data);
    } catch (error) {
      console.error("Error updating alianza:", error);
      set({ error: "Error updating alianza" });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  deleteAlianza: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteAlianzaUseCase(alianzasRepository)(id);
      set((state) => ({
        alianzas: state.alianzas.filter((a) => a._id !== id),
      }));
    } catch (error) {
      console.error("Error deleting alianza:", error);
      set({ error: "Error deleting alianza" });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  searchAlianzas: async (data) => {
    const requestId = ++listRequestId;
    set({ filterLoading: true, loading: false, error: null });
    try {
      const alianzas = await searchAlianzasUseCase(alianzasRepository)(data);
      if (requestId === listRequestId) {
        set({ alianzas, filterLoading: false, error: null });
      }
    } catch (error) {
      console.error("Error searching alianzas:", error);
      if (requestId === listRequestId) {
        set({ error: "Error searching alianzas", filterLoading: false });
      }
    }
  },

  clearSingleAlianza: () => set({ singleAlianza: null }),
}));
