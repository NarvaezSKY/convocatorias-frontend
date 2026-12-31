import { create } from "zustand";
import { alianzaPlanFinancieroRepository } from "@/core/AlianzasEstrategicas/infrastructure/alianzaPlanFinanciero.repository";
import {
  createAlianzaPlanFinancieroUseCase,
  getSingleAlianzaPlanFinancieroUseCase,
  updateAlianzaPlanFinancieroUseCase,
} from "@/core/AlianzasEstrategicas/application";
import { IGetAlianzaPlanFinancieroByIdRes } from "@/core/AlianzasEstrategicas/domain/get-alianza-plan-financiero";
import { IUploadAlianzaPlanFinancieroReq } from "@/core/AlianzasEstrategicas/domain/upload-alianza-plan-financiero";

type Actions = {
  createPlanFinanciero: (data: IUploadAlianzaPlanFinancieroReq) => Promise<void>;
  getSinglePlanFinanciero: (id: string) => Promise<IGetAlianzaPlanFinancieroByIdRes>;
  updatePlanFinanciero: (id: string, data: IUploadAlianzaPlanFinancieroReq) => Promise<void>;
};

type State = {
  loading: boolean;
  error: string | null;
  planFinanciero: IGetAlianzaPlanFinancieroByIdRes | null;
};

export const useAlianzaPlanFinancieroStore = create<State & Actions>((set) => ({
  loading: false,
  error: null,
  planFinanciero: null,

  createPlanFinanciero: async (data) => {
    set({ loading: true, error: null });
    try {
      await createAlianzaPlanFinancieroUseCase(alianzaPlanFinancieroRepository)(data);
    } catch (error) {
      console.error("Error creating alianza plan financiero:", error);
      set({ error: "Error creating plan financiero" });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  getSinglePlanFinanciero: async (id) => {
    set({ loading: true, error: null, planFinanciero: null });
    try {
      const planFinanciero = await getSingleAlianzaPlanFinancieroUseCase(
        alianzaPlanFinancieroRepository
      )(id);
      set({ planFinanciero, error: null, loading: false });
      return planFinanciero;
    } catch (error) {
      console.error("Error fetching alianza plan financiero:", error);
      set({ error: "Error fetching plan financiero" });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  updatePlanFinanciero: async (id, data) => {
    set({ loading: true, error: null });
    try {
      await updateAlianzaPlanFinancieroUseCase(alianzaPlanFinancieroRepository)(id, data);
    } catch (error) {
      console.error("Error updating alianza plan financiero:", error);
      set({ error: "Error updating plan financiero" });
      throw error;
    } finally {
      set({ loading: false });
    }
  },
}));
