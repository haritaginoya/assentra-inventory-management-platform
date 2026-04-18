import getUserInfo from "../utils/getUserInfo";
import axiosClient from "./axiosClient"

const saleApi = {
    addSale : (data) => axiosClient.post('/sales',data),
    getSale : () => axiosClient.get('/sales'),
    getSaleById : (id) => axiosClient.get(`/sales/${id}`),
    updateSale : (id,data) => axiosClient.put(`/sales/${id}`,data),
    deleteSale : (id) => axiosClient.delete(`/sales/${id}/user/${getUserInfo().id}`),
    notAssignedSale : () => axiosClient.get('sales/all-not-assigned-delivery')
}

export default saleApi;