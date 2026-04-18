import getUserInfo from "../utils/getUserInfo";
import axiosClient from "./axiosClient";

const deliveryApi = {
    addDelivery: (data) => axiosClient.post(`/delivery`, data),
    getDeliveryId: (id) => axiosClient.get(`/delivery/${id}`),
    getDelivery: () => axiosClient.get(`/delivery`),
    updateDeliveryStatus: (id, status) => axiosClient.put(`/delivery/user/${getUserInfo().id}/update-status/${id}?status=${status}`),
    deleteDelivery: (id) => axiosClient.delete(`/delivery/${id}/user/${getUserInfo().id}`),
    todayDelivery: () => axiosClient.get(`/delivery/filter/today`),
    overDueDelivery: () => axiosClient.get(`/delivery/filter/overdue`),
    getDeliveryByStatus: (status) => axiosClient.get(`/delivery/filter?status=${status}`),
    getAllDelivered: (status) => axiosClient.get(`/delivery/delivered`),
}

export default deliveryApi;