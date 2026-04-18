import axiosClient from "./axiosClient"
import getUserInfo from "../utils/getUserInfo"

const purchaseApi = {
    addPurchase : (data) => axiosClient.post('/purchasebatch',data),
    getAllPurchase : () => axiosClient.get('/purchasebatch'),
    getPurchaseById : (id) => axiosClient.get(`/purchasebatch/${id}`),
    updatePurchase : (id,data) => axiosClient.put(`/purchasebatch/${id}`,data),
    markExpire : (id) => axiosClient.patch(`/purchasebatch/expire/${id}`),
    deletePurchase : (id) => axiosClient.delete(`/purchasebatch/${id}/user/${getUserInfo().id}`),
    isUpdatable : (id) => axiosClient.get(`/purchasebatch/update/${id}`)
}

export default purchaseApi