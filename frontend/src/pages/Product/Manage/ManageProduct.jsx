import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import categoryApi from "../../../api/categoryApi";
import productApi from "../../../api/productApi";
import { ToastContainer, toast } from "react-toastify";
import "./ManageProduct.css";
import getUserInfo from "../../../utils/getUserInfo";

const ManageProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);
    const getUserId = getUserInfo().id;
    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState({
        name: "",
        categoryId: "",
        companyName: "",
        isExpirable: false,
        reorderLevel: "",
        userId: getUserId
    });

    // Fetch categories
    useEffect(() => {
        const fetchCats = async () => {
            try {
                const response = await categoryApi.getAllCategory();
                setCategories(response.data.data);
            } catch {
                toast.error("Failed to load categories");
            }
        };
        fetchCats();
    }, []);

    // Fetch product if editing
    useEffect(() => {
        if (isEdit) {
            const fetchProduct = async () => {
                try {
                    const res = await productApi.getProductById(id);
                    if (res.data.status === "success") {
                        const p = res.data.data;
                        setFormData({
                            name: p.name,
                            categoryId: p.category?.id || "",
                            companyName: p.companyName,
                            isExpirable: p.isExpirable,
                            reorderLevel: p.reorderLevel,
                        });
                    }
                } catch {
                    toast.error("Failed to load product");
                }
            };
            fetchProduct();
        }
    }, [id]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                const res = await productApi.updateProduct(id, formData);
                console.log(res);

                if (res.data.status === "success") {
                    toast.success("Product updated!");
                    setTimeout(() => navigate("/app/view-products"), 800);
                }
            } else {
                const res = await productApi.createProduct(formData);
                if (res.data.status === "success") {
                    toast.success("Product added!");
                    setFormData({
                        name: "",
                        categoryId: "",
                        companyName: "",
                        isExpirable: false,
                        reorderLevel: "",
                        userId: getUserId
                    });
                }
            }
        } catch (error) {
            const msg = error.response?.data?.message || 'Something went wrong'
            console.log(error);

            toast.error(msg);
        }
    };

    return (
        <div className="scrollable">
            <div className="product-container">
                <h2 className="title">{isEdit ? "Edit Product" : "Add Product"}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Product Name <span>*</span></label>
                        <input
                            type="text"
                            name="name"
                            className="input"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter product name"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Category <span>*</span></label>
                        <select
                            name="categoryId"
                            className="input"
                            value={formData.categoryId}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Category</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Company Name <span>*</span></label>
                        <input
                            type="text"
                            name="companyName"
                            className="input"
                            value={formData.companyName}
                            onChange={handleChange}
                            placeholder="Enter company name"
                            required
                        />
                    </div>

                    <div className="checkbox-label">
                        <input
                            type="checkbox"
                            name="isExpirable"
                            checked={formData.isExpirable}
                            onChange={handleChange}
                        /> <span>Is Expirable</span>
                    </div>

                    <div className="form-group">
                        <label>Reorder Level <span>*</span></label>
                        <input
                            type="number"
                            name="reorderLevel"
                            className="input"
                            value={formData.reorderLevel}
                            onChange={handleChange}
                            placeholder="Enter reorder level"
                            required
                        />
                    </div>

                    <button type="submit" className="btn-submit">
                        {isEdit ? "Update Product" : "Add Product"}
                    </button>
                </form>
            </div>
            <ToastContainer position="top-right" autoClose={3000} />
        </div>
    );
};

export default ManageProduct;
