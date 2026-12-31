import axiosInstance from "@/config/axios/instance";
import { IAlianzaRepository } from "../domain/alianza.repository";
import { IGetAllAlianzaRes } from "../domain/get-all-alianzas";
import { ISearchAlianzaReq } from "../domain/search-alianza";
import { IUploadAlianzaReq } from "../domain/upload-alianza";
import { IPatchAlianzaReq } from "../domain/patch-alianza";

const getAllAlianzas = async (): Promise<IGetAllAlianzaRes[]> => {
    try {
        const response = await axiosInstance.get("/alianzas/get");
        return response.data;
    } catch (error) {
        console.error("Error fetching all alianzas:", error);
        throw error;
    }
};

const searchAlianzas = async (
    data: ISearchAlianzaReq,
    signal?: AbortSignal
): Promise<IGetAllAlianzaRes[]> => {
    try {
        const response = await axiosInstance.get(`/alianzas/filter`, {
            params: data,
            signal,
        });
        return response.data;
    } catch (error) {
        console.error("Error searching alianzas:", error);
        throw error;
    }
};

const uploadAlianza = async (data: IUploadAlianzaReq): Promise<any> => {
    try {
        const response = await axiosInstance.post("/alianzas/upload", data);
        return response.data;
    } catch (error) {
        console.error("Error uploading alianza:", error);
        throw error;
    }
};

const deleteAlianza = async (id: string): Promise<any> => {
    try {
        const response = await axiosInstance.delete(`/alianzas/delete/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting alianza:", error);
        throw error;
    }
};

const getSingleAlianza = async (id: string): Promise<IGetAllAlianzaRes> => {
    try {
        const response = await axiosInstance.get(`/alianzas/get/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching alianza by ID:", error);
        throw error;
    }
};

const patchAlianza = async (id: string, data: IPatchAlianzaReq): Promise<any> => {
    try {
        const response = await axiosInstance.patch(`/alianzas/update/${id}`, data);
        return response.data;
    } catch (error) {
        console.error("Error updating alianza:", error);
        throw error;
    }
};

export const alianzasRepository: IAlianzaRepository = {
    getAllAlianzas,
    searchAlianzas,
    uploadAlianza,
    deleteAlianza,
    getSingleAlianza,
    patchAlianza
};
