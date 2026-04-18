import axiosClient from "./axiosClient";

const categoryApi = {
    createCategory : (data) => axiosClient.post('/categories',data),
    getAllCategory : () => axiosClient.get('/categories'),
    deleteCategory : (id) => axiosClient.delete(`categories/${id}`)
}

export default categoryApi