import React, { useEffect, useState } from "react";
import "./ViewProduct.css";
import { Link } from "react-router-dom";
import productApi from "../../../api/productApi";
import { ToastContainer, toast } from "react-toastify";
import getUserInfo from "../../../utils/getUserInfo";

const ViewProduct = () => {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const userRole = getUserInfo().role

    const handleDelete = async (id) => {
        try {
            const response = await productApi.deleteProduct(id)
            if (response.data.status == 'success') {
                toast.success('product deleted')
                setProducts(products.filter(p => p.id !== id))
            }
        } catch (error) {
            const msg = error.response?.data?.message || "Something went wrong!";
            toast.error(msg);
            console.error(error);

        }
    }

    useEffect(() => {

        const fetchAllProduct = async () => {
            try {
                const response = await productApi.getAllProduct();
                if (response.data.status === "success") {
                    setProducts(response.data.data);
                }
            } catch (error) {
                const msg = error.response?.data?.message || "Something went wrong";
                toast.error(msg);
            }
        };

        fetchAllProduct();
    }, []);

    const filteredProducts = products.filter((item) => {

        const term = search.toLowerCase();

        return (
            item.name.toLowerCase().includes(term) ||
            item.companyName.toLowerCase().includes(term) ||
            item.category?.name.toLowerCase().includes(term)
        );
    });

    useEffect(() => {
        console.log("Updated categories:", products);
    }, [products]);

    return (
        <div className="product-list-page">

            <div className="part-1">
                <h1 className="title">All Products</h1>
            </div>

            <div className="part2">
                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Search by name, company, category..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="search-bar"
                    />
                </div>
            </div>

            <div className="part3">

                <div className="product-grid">

                    {filteredProducts.map((item) => (

                        <div key={item.id} className="product-card">

                            <h2 className="p-name">{item.name}</h2>
                            <p className="p-company">Company: {item.companyName}</p>
                            <p className="p-category">Category: {item.category?.name}</p>

                            <div className="btn-group">



                                {/* EDIT BUTTON */}
                                <Link to={`/app/edit-product/${item.id}`} className="btn div.edit-btn">
                                    Edit
                                </Link>

                                {/* PURCHASE BUTTON */}
                                <Link
                                    to={`/app/add-purchase?productId=${item.id}`}
                                    className="btn purchase-btn"
                                >
                                    Purchase
                                </Link>

                                {/* DELETE BUTTON */}

                                {(userRole == 'ADMIN') && <button
                                    className="btn delete-btn"
                                    onClick={() => {
                                        handleDelete(item.id)
                                    }}
                                >
                                    Delete
                                </button>
                                }
                                {/* VIEW BUTTON */}
                                <Link to={`/app/view-products/${item.id}`} className="btn view-btn">
                                    View
                                </Link>



                            </div>
                        </div>
                    ))}

                    {filteredProducts.length === 0 && <h2 className="no-data">Products Not Available</h2>}
                </div>

            </div>

            <ToastContainer
                position="top-right"
                autoClose={2500}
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

export default ViewProduct;
