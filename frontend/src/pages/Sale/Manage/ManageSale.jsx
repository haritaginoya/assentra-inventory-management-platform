import React, { useEffect, useState } from "react";
import "./ManageSale.css";
import saleApi from "../../../api/saleApi";
import customerApi from "../../../api/customerApi";
import productApi from "../../../api/productApi";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import getUserInfo from "../../../utils/getUserInfo";

const ManageSale = () => {


    const { id: saleId } = useParams(); // for edit
    const isEdit = Boolean(saleId);
    const location = useLocation();
    const navigate = useNavigate();
    const getUserId = getUserInfo().id;

    const query = new URLSearchParams(useLocation().search)
    const customerId = query?.get('customerId') || ""

    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState({
        customerId: customerId,
        paymentType: "CASH",
        paymentStatus: "PAID",
        saleDate: "",
        deliveryType: "HOME_DELIVERY",
        deliveryAddress: "",
        items: [{ productId: "", quantity: 1, discount: 0 }],
        userId: getUserId
    });

    // Reset form when location changes
    useEffect(() => {
        setFormData({
            customerId: customerId,
            paymentType: "CASH",
            paymentStatus: "PAID",
            saleDate: "",
            deliveryType: "HOME_DELIVERY",
            deliveryAddress: "",
            items: [{ productId: "", quantity: 1, discount: 0 }],
            userId: getUserId
        })
    }, [location.key])


    // Fetch customers and products
    useEffect(() => {
        const fetchData = async () => {
            try {
                const custRes = await customerApi.getCustomers();
                if (custRes.data) setCustomers(custRes.data.data);
                const prodRes = await productApi.getAvailableProductName();
                if (prodRes.data.status === "success"){
                    setProducts(prodRes.data.data);
                }
            } catch (err) {
                console.log(err);
                toast.error("Failed to fetch customers or products");
            }
        };
        fetchData();
    }, []);

    // Fetch sale for editing
    useEffect(() => {
        if (isEdit) {
            const fetchSale = async () => {
                try {
                    const res = await saleApi.getSaleById(saleId);
                    if (res.data.status === "success") {
                        const sale = res.data.data;
                        setFormData({
                            customerId: sale.customerId,
                            paymentType: sale.paymentType,
                            paymentStatus: sale.paymentStatus,
                            saleDate: sale.saleDate,
                            deliveryType: sale.deliveryType,
                            deliveryAddress: sale.deliveryAddress,
                            items: sale.items.map((i) => ({
                                productId: i.productId,
                                quantity: i.quantity,
                                discount: i.discountPerUnit,
                            })),
                            userId: getUserId
                        });
                    }
                } catch (err) {
                    console.log(err);
                    toast.error("Failed to fetch sale data");
                }
            };
            fetchSale();
        }
    }, [isEdit, saleId]);

    // Handle input change
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    // Handle items change
    const handleItemChange = (index, field, value) => {
        const items = [...formData.items];
        items[index][field] = value;
        setFormData((prev) => ({ ...prev, items }));
    };

    // Add new item
    const addItem = () => {
        setFormData((prev) => ({
            ...prev,
            items: [...prev.items, { productId: "", quantity: 1, discount: 0 }],
        }));
    };

    // Remove item
    const removeItem = (index) => {
        const items = formData.items.filter((_, i) => i !== index);
        setFormData((prev) => ({ ...prev, items }));
    };

    // Submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                const res = await saleApi.updateSale(saleId, formData);
                if (res.data.status === "success") {
                    toast.success("Sale updated successfully!");
                    navigate("/app/view-sale", { replace: true });
                }
            } else {
                const res = await saleApi.addSale(formData);
                if (res.data.status === "success") {
                    toast.success("Sale added successfully!");
                    navigate("/app/view-sale", { replace: true });
                }
            }
        } catch (err) {
            console.log(err);
            toast.error(err.response?.data?.message || "Something went wrong");
        }
    };

    return (
        <div className="scrollable">
            <div className="sale-container">
                <h2 className="title">{isEdit ? "Update Sale" : "Add Sale"}</h2>
                <form onSubmit={handleSubmit}>
                    {/* Customer */}
                    <div className="form-group">
                        <label>Customer</label>
                        <select
                            name="customerId"
                            className="input"
                            value={formData.customerId}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Customer...</option>
                            {Array.isArray(customers) && customers.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name} - {c.mobileNumber}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Sale Date */}
                    <div className="form-group">
                        <label>Sale Date</label>
                        <input
                            type="datetime-local"
                            name="saleDate"
                            className="input"
                            value={formData.saleDate}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* Payment */}
                    <div className="form-group">
                        <label>Payment Type</label>
                        <select
                            name="paymentType"
                            className="input"
                            value={formData.paymentType}
                            onChange={handleChange}
                        >
                            <option value="CASH">CASH</option>
                            <option value="CARD">CARD</option>
                            <option value="CARD">ONLINE</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Payment Status</label>
                        <select
                            name="paymentStatus"
                            className="input"
                            value={formData.paymentStatus}
                            onChange={handleChange}
                        >
                            <option value="PAID">PAID</option>
                            <option value="PENDING">PENDING</option>
                        </select>
                    </div>

                    {/* Delivery */}
                    <div className="form-group">
                        <label>Delivery Type</label>
                        <select
                            name="deliveryType"
                            className="input"
                            value={formData.deliveryType}
                            onChange={handleChange}
                        >
                            <option value="HOME_DELIVERY">HOME DELIVERY</option>
                            <option value="PICKUP">PICKUP</option>
                        </select>
                    </div>

                    {formData.deliveryType == 'HOME_DELIVERY' &&

                        <div className="form-group">
                            <label>Delivery Address</label>
                            <input
                                type="text"
                                name="deliveryAddress"
                                className="input"
                                value={formData.deliveryAddress}
                                onChange={handleChange}
                                required={formData.deliveryType === "HOME_DELIVERY"}
                            />
                        </div>
                    }
                    {/* Sale Items */}
                    <h3 className="section-title">Items</h3>

                    {formData.items.map((item, index) => (

                        <div className="item-card" key={index}>

                            <select
                                className="input"
                                value={item.productId}
                                onChange={(e) =>
                                    handleItemChange(index, "productId", e.target.value)
                                }
                                required
                            >
                                <option value="">Select Product...</option>

                                {products.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name} - {p.companyName}
                                    </option>
                                ))}

                            </select>

                            <label>
                                Quantity :
                                <input
                                    type="number"
                                    min={1}
                                    placeholder="Quantity"
                                    className="input"
                                    value={item.quantity}
                                    onChange={(e) =>
                                        handleItemChange(index, "quantity", e.target.value)
                                    }
                                    required
                                />
                            </label>

                            <label>
                                Discount :
                                <input
                                    type="number"
                                    min={0}
                                    placeholder="Discount"
                                    className="input"
                                    value={item.discount}
                                    onChange={(e) =>
                                        handleItemChange(index, "discount", e.target.value)
                                    }
                                />
                            </label>
                            <button
                                type="button"
                                className="btn-remove"
                                onClick={() => removeItem(index)}
                            >
                                Remove
                            </button>
                        </div>
                    ))}

                    <button type="button" className="btn-add" onClick={addItem}>
                        + Add Item
                    </button>

                    <button type="submit" className="btn-submit">
                        {isEdit ? "Update Sale" : "Add Sale"}
                    </button>
                </form>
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

export default ManageSale;
