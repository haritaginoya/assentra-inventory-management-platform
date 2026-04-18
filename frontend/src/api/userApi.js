import axiosClient from "./axiosClient";

const userApi = {
    createUser : (data) => axiosClient.post(`/user/register`,data),
    getAllUser : () => axiosClient.get(`/user`),
    getUserById : (id) => axiosClient.get(`/user/${id}`),
    updateUser : (id,data) => axiosClient.put(`/user/${id}`,data),
    loginUser : (data) => axiosClient.post(`/user/login`,data),
    updateUserStatus : (id,status) => axiosClient.patch(`user/${id}/status/?status=${status}`)  
}

export default userApi