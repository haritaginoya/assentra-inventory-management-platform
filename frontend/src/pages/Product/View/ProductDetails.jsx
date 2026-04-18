import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./ProductDetails.css";
import productApi from "../../../api/productApi";
import { FaBoxOpen, FaBuilding, FaTags, FaCalendarAlt, FaRedoAlt } from "react-icons/fa";

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState({});
    const [lowStock, setLowStock] = useState(false);

    useEffect(() => {
        const getProduct = async () => {
            try {
                const response = await productApi.getProductById(id);
                if (response.data.status === "success") {
                    setProduct(response.data.data);
                    if (response.data.data.availableStock < response.data.data.reorderLevel)
                        setLowStock(true)
                }
            } catch (error) {
                console.log(error);
            }
        };

        getProduct();
    }, []);

    return (
        <div className="details-page">

            <div className="details-card">
                <h1 className="d-title">
                    <FaBoxOpen className="d-icon" />
                    {product.name}
                </h1>
                {lowStock && <div className="warning-msg">⚠️ Product stock is below the reorder level. Please restock soon.</div>}

                <div className="details-grid">

                    <div className="detail-item">
                        <FaBuilding className="detail-icon" />
                        <span><strong>Company:</strong> {product.companyName}</span>
                    </div>

                    <div className="detail-item">
                        <FaTags className="detail-icon" />
                        <span><strong>Category:</strong> {product.category?.name}</span>
                    </div>

                    <div className="detail-item">
                        <FaRedoAlt className="detail-icon" />
                        <span><strong>Reorder Level:</strong> {product.reorderLevel}</span>
                    </div>

                    <div className="detail-item">
                        <FaRedoAlt className="detail-icon" />
                        <span><strong>Available Stock:</strong> {product.availableStock}</span>
                    </div>

                    <div className="detail-item">
                        <FaCalendarAlt className="detail-icon" />
                        <span><strong>Created At:</strong> {product.createdAt ? new Date(product.createdAt).toLocaleString() : "N/A"}</span>
                    </div>

                    <div className="detail-item">
                        <FaCalendarAlt className="detail-icon" />
                        <span><strong>Updated At:</strong> {product.updatedAt ? new Date(product.updatedAt).toLocaleString() : "N/A"}</span>
                    </div>

                    <div className="detail-item">
                        <FaTags className="detail-icon" />
                        <span><strong>Expirable:</strong> {product.isExpirable ? "Yes" : "No"}</span>
                    </div>
                </div>

                <div className="d-btn-group">
                    <button className="btn back-btn" onClick={() => window.history.back()}>
                        Back
                    </button>

                    <button className="btn edit-btn" onClick={() => navigate(`/app/edit-product/${product.id}`)}>
                        Edit
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;
