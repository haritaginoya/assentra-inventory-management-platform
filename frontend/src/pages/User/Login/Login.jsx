import React, { useState, useEffect } from "react";
import "./Login.css";
import { useNavigate } from "react-router-dom";
import userApi from "../../../api/userApi";
import { ToastContainer, toast } from "react-toastify";

const Login = () => {

    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        username: "",
        password: ""
    });

    // Redirect if user already logged in
    useEffect(() => {
        const user = localStorage.getItem("user");
        console.log(user)
        if (user) {
            navigate("/app", { replace: true });
        }
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.id]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        console.log(formData);

        try {
            localStorage.removeItem("user");
            const res = await userApi.loginUser(formData)
            console.log(res.data)
            if (res.data.status == "success") {
                toast.success(res.data.message)
                localStorage.setItem("user", JSON.stringify(res.data.data))
                // Manually trigger storage event in same tab
                window.dispatchEvent(new Event("storage"));

                navigate("/app/dashboard", { replace: true });
            }

        } catch (error) {
            const msg = error.response?.data?.message || 'Something Went Wrong'
            toast.error(msg)
            console.log(error)
        }

    };


    return (

        <div className="login-container">
            <div className="login-card">
                <h1 className="title">LogIn</h1>
                <p className="subtitle">Login below to access your account</p>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="username" className="label">
                        Username
                    </label>
                    <input
                        id="username"
                        type="text"
                        className="input"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="Username"
                        required
                    />

                    <label htmlFor="password" className="label">
                        Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        className="input"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Password"
                        required
                    />

                    <button type="submit" className="login-btn">
                        Log in
                    </button>
                </form>

                <p className="footer-text">
                    Don’t have an account? Contact admin.
                </p>
            </div>
            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                pauseOnHover
                draggable
                pauseOnFocusLoss
            />
        </div>
    );
};

export default Login;
