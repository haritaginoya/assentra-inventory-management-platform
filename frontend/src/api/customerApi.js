import getUserInfo from "../utils/getUserInfo";
import axiosClient from "./axiosClient";

const customerApi = {
    addCustomer : (data) => axiosClient.post('/customers',data),
    getCustomers : () => axiosClient.get('/customers'),
    getCustomerById : (id) => axiosClient.get(`/customers/${id}`),
    deleteCustomer : (id) => axiosClient.delete(`/customers/${id}/user/${getUserInfo().id}`),
    updateCustomer : (id,data) => axiosClient.put(`/customers/${id}`,data),
}

export default customerApi