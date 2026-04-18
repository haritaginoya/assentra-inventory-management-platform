import React from 'react'
import axiosClient from './axiosClient'
import getUserInfo from '../utils/getUserInfo'

const productApi = {
    createProduct: (data) => axiosClient.post('/products', data),
    updateProduct: (id, data) => axiosClient.put(`/products/${id}/user/${getUserInfo().id}`, data),
    getAllProduct: () => axiosClient.get('/products'),
    getProductById: (id) => axiosClient.get(`/products/${id}`),
    deleteProduct: (id) => axiosClient.delete(`/products/${id}/user/${getUserInfo().id}`),
    getAvailableProductName: () => axiosClient.get(`/products/available-product-in-stock`),
    getLowStockProduct: () => axiosClient.get(`/products/low-stock-product`)
}

export default productApi
