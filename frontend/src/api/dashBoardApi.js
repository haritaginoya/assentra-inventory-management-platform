import axiosClient from "./axiosClient"

const dashBoardApi = {
    monthlySale : () => axiosClient.get('/dashboard/monthly-sales'),
    yearlySale : () => axiosClient.get('/dashboard/yearly-sales'),
    trendingProducts : () => axiosClient.get('/dashboard/trending-products'),
    getTodayCustomer : (id) => axiosClient.get(`/dashboard/today-customer/${id}`),
    getTotalCustomer : (id) => axiosClient.get(`/dashboard/total-customer/${id}`),
    getTodaySale : (id) => axiosClient.get(`/dashboard/today-sale/${id}`),
    getTotalSale : (id) => axiosClient.get(`/dashboard/total-sale/${id}`),
    getAllTodaySale : () => axiosClient.get(`/dashboard/all-today-sale`),
    getAllTotalSale : () => axiosClient.get(`/dashboard/all-total-sale`),
    getDueDeliveryByUser : (id) => axiosClient.get(`/dashboard/due-delivery/${id}`),
    getTodayPendingDeliveryByUser : (id) => axiosClient.get(`/dashboard/today-pending-delivery/${id}`),
    getTotalPendingDeliveryByUser : (id) => axiosClient.get(`/dashboard/total-pending-delivery/${id}`),
    getTotalCompletedDeliveryByUser : (id) => axiosClient.get(`/dashboard/total-completed-delivery/${id}`),

}

export default dashBoardApi