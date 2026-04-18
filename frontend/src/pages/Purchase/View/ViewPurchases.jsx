import React, { useEffect, useState } from "react";
import "./ViewPurchases.css";
import purchaseApi from "../../../api/purchaseApi";
import productApi from "../../../api/productApi";
import categoryApi from "../../../api/categoryApi";
import getUserInfo from "../../../utils/getUserInfo";

import {
  FaBoxOpen,
  FaBuilding,
  FaTags,
  FaCalendarAlt,
  FaCoins,
  FaMoneyBillWave,
  FaHourglassHalf,
  FaBarcode
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";

const ViewPurchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [companies, setCompanies] = useState([]);
  const navigate = useNavigate();
  const userRole = getUserInfo().role
  const [filters, setFilters] = useState({
    product: "",
    category: "",
    company: ""
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const purchaseRes = await purchaseApi.getAllPurchase();
        if (purchaseRes.data.status === "success")
          setPurchases(purchaseRes.data.data);

        const productRes = await productApi.getAllProduct();
        if (productRes.data.status === "success") {

          const allProducts = productRes.data.data;

          const uniqueProducts = allProducts.filter(
            (product, index, self) =>
              index === self.findIndex((p) => p.name === product.name)
          );

          setProducts(uniqueProducts);

          const uniqueCompanies = [
            ...new Set(productRes.data.data.map((p) => p.companyName)),
          ];
          setCompanies(uniqueCompanies);
        }

        const categoryRes = await categoryApi.getAllCategory();
        if (categoryRes.data.status === "success")
          setCategories(categoryRes.data.data);
      } catch (error) {
        console.log(error);
      }
    };
    fetchData();
  }, []);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const filteredPurchases = purchases.filter((p) => {
    return (
      (filters.product === "" || p.product.name === filters.product) &&
      (filters.category === "" || p.product.category.name === filters.category) &&
      (filters.company === "" || p.product.companyName === filters.company) 
    )
  });

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this purchase?");
    if (!confirmDelete) return;

    try {
      const response = await purchaseApi.deletePurchase(id);
      if (response.data.status === 'success') {
        toast.success('Purchase Deleted');
        setPurchases(prev => prev.filter(prc => prc.id !== id));
      }
    } catch (error) {
      const msg = error.response?.data?.message || "Something went wrong!";
      toast.error(msg);
      console.error(error);
    }
  };

  return (
    <div className="purchase-wrapper">
      {/* Header */}
      <div className="header">
        <h2>Purchases</h2>
      </div>

      {/* Filters */}
      <div className="filters">
        <select
          name="product"
          value={filters.product}
          onChange={handleFilterChange}
        >
          <option value="">All Products</option>
          {products.map((p) => (
            <option key={p.id} value={p.name}>{p.name}</option>
          ))}
        </select>

        <select
          name="category"
          value={filters.category}
          onChange={handleFilterChange}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select>

        <select
          name="company"
          value={filters.company}
          onChange={handleFilterChange}
        >
          <option value="">All Companies</option>
          {companies.map((c, i) => (
            <option key={i} value={c}>{c}</option>
          ))}
        </select>

      </div>

      {/* List */}
      <div className="purchase-list">
        {filteredPurchases.map((p) => (

          <div className="purchase-card" key={p.id}>
            <div className="purchase-card-header">
              <div>
                <h3 className="purchase-name">{p.product.name}</h3>
                <p className="purchase-company">{p.product.companyName} | {p.product.category.name}</p>
                <p className="purchase-qty">Available Qty: {p.quantity - p.sold}</p>
                <p className="purchase-date">Date: {p.createdAt.split("T")[0]}</p>
              </div>

              <div className="purchase-actions">
                <button
                  className="edit-btn"
                  onClick={() => navigate(`/app/edit-purchase/${p.id}`)}
                >
                  Edit
                </button>
                {(userRole == 'ADMIN') &&
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(p.id)}
                  >
                    Delete
                  </button>
                }
              </div>
            </div>

            <div className="purchase-chips">
              <span className="chip"><FaBarcode /> Batch: {p.batchNumber}</span>
              <span className="chip"><FaCoins /> Purchase Price: ₹{p.purchasePrice}</span>
              <span className="chip"><FaMoneyBillWave /> Selling Price: ₹{p.sellingPrice}</span>
              <span className="chip"><FaHourglassHalf /> Expiry: {p.product.isExpirable ? p.expiryDate : "Not Applicable"}</span>
            </div>
          </div>
        ))}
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

export default ViewPurchases;
