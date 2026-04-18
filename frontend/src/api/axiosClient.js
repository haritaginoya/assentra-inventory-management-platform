import axios from "axios";

import React from 'react'

const axiosClient = axios.create({
    baseURL:'http://localhost:8080/api',
});

export default axiosClient
