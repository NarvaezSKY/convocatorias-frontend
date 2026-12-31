import axiosInstance from "@/config/axios/instance";
import { IAlianzaPlanFinancieroRepository } from "../domain/alianza-plan-financiero.repository";
import { IGetAlianzaPlanFinancieroByIdRes } from "../domain/get-alianza-plan-financiero";
import { IUploadAlianzaPlanFinancieroReq } from "../domain/upload-alianza-plan-financiero";

const getSinglePlanFinanciero = async (id: string): Promise<IGetAlianzaPlanFinancieroByIdRes> => {
    try {
        const response = await axiosInstance.get(`/alianzas/plan-financiero/get/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching alianza plan financiero by ID:", error);
        throw error;
    }
};

const createPlanFinanciero = async (data: IUploadAlianzaPlanFinancieroReq): Promise<any> => {
    try {
        const response = await axiosInstance.post("/alianzas/plan-financiero/create", data);
        return response.data;
    } catch (error) {
        console.error("Error creating alianza plan financiero:", error);
        throw error;
    }
};

const updatePlanFinanciero = async (id: string, data: IUploadAlianzaPlanFinancieroReq): Promise<any> => {
    try {
        const response = await axiosInstance.patch(`/alianzas/plan-financiero/update/${id}`, data);
        return response.data;
    } catch (error) {
        console.error("Error updating alianza plan financiero:", error);
        throw error;
    }
};

export const alianzaPlanFinancieroRepository: IAlianzaPlanFinancieroRepository = {
    getSinglePlanFinanciero,
    createPlanFinanciero,
    updatePlanFinanciero,
};
