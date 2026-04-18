import React, { useEffect, useState } from "react";
import "./AssignDelivery.css";
import deliveryApi from "../../../api/deliveryApi";
import saleApi from "../../../api/saleApi";
import userApi from "../../../api/userApi";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";
import getUserInfo from "../../../utils/getUserInfo";

const AssignDelivery = () => {
    const [sales, setSales] = useState([]);
    const [deliveryPersons, setDeliveryPersons] = useState([]);
    const getUserId = getUserInfo().id;

    const [form, setForm] = useState({
        saleId: "",
        deliveryPersonId: "",
        expectedDeliveryDate: "",
        remarks: "",
        userId: getUserId
    });

    const navigate = useNavigate();

    // Fetch all sales
    const fetchSales = async () => {
        try {
            const res = await saleApi.notAssignedSale();
            if (res.data.status == 'success') {
                setSales(res.data.data);
            }
        } catch (error) {
            const msg = error.response?.data?.message || 'Something went wrong'
            console.log(error);
            toast.success(msg)
        }
    };

    // Fetch delivery users (role = DELIVERY_PERSON)
    const fetchDeliveryPersons = async () => {
        try {
            const res = await userApi.getAllUser();
            const filtered = res.data.data.filter(
                (u) => u.role === "DELIVERY_PERSON" && u.active
            );
            setDeliveryPersons(filtered);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        fetchSales();
        fetchDeliveryPersons();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.saleId || !form.deliveryPersonId || !form.expectedDeliveryDate) {
            return toast.error("Please fill all required fields.");
        }

        try {
            const response = await deliveryApi.addDelivery(form);

            toast.success("Delivery Assigned Successfully!");

            setTimeout(() => navigate("/app/view-delivery"), 1200);

        } catch (error) {
            console.log(error);

            toast.error(error.response?.data?.message || "Something went wrong");
        }
    };

    const selectedSale = sales.find((s) => s.id == form.saleId);

    return (
        <div className="assign-delivery-container">

            {/* TITLE */}
            <div className="assign-title">
                <h2>Assign Delivery</h2>
            </div>

            <div className="assign-main">

                {/* FORM SECTION */}
                <form className="assign-form" onSubmit={handleSubmit}>

                    <label>Select Sale <span>*</span></label>
                    <select
                        className="input"
                        name="saleId"
                        value={form.saleId}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select sale...</option>
                        {sales.map((sale) => (
                            <option value={sale.id} key={sale.id}>
                                {sale.customer.name} - ₹{sale.totalAmount}
                            </option>
                        ))}
                    </select>

                    <label>Delivery Person <span>*</span></label>
                    <select
                        className="input"
                        name="deliveryPersonId"
                        value={form.deliveryPersonId}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select delivery person...</option>

                        {deliveryPersons.length === 0 && (
                            <option disabled>No delivery person found</option>
                        )}

                        {deliveryPersons.map((person) => (
                            <option key={person.id} value={person.id}>
                                {person.username}
                            </option>
                        ))}
                    </select>

                    <label>Expected Delivery Date <span>*</span></label>
                    <input
                        className="input"
                        type="datetime-local"
                        name="expectedDeliveryDate"
                        value={form.expectedDeliveryDate}
                        onChange={handleChange}
                        required
                    />

                    <label>Remarks</label>
                    <textarea
                        name="remarks"
                        placeholder="Additional notes..."
                        value={form.remarks}
                        onChange={handleChange}
                    />

                    <button type="submit" className="assign-btn">Assign Delivery</button>
                </form>

                {/* SUMMARY SECTION */}
                <div className="assign-summary">
                    <h3>Sale Summary</h3>

                    {!form.saleId ? (
                        <p className="summary-placeholder">Select a sale to view details</p>
                    ) : (
                        <div className="summary-card">
                            <p><strong>Customer:</strong> {selectedSale.customer.name}</p>
                            <p><strong>Mobile Number:</strong> {selectedSale.customer.mobileNumber}</p>
                            <p><strong>Total Amount:</strong> ₹{selectedSale.totalAmount}</p>
                            <p><strong>Payment:</strong> {selectedSale.paymentType} ({selectedSale.paymentStatus})</p>
                            <p><strong>Delivery Type:</strong> {selectedSale.deliveryType}</p>
                            <p><strong>Address:</strong> {selectedSale.deliveryAddress}</p>
                            <p><strong>Date:</strong> {new Date(selectedSale.saleDate).toLocaleString()}</p>
                            <p><strong>Created By:</strong> {selectedSale.createdBy.username}</p>
                        </div>
                    )}
                </div>
            </div>

            <ToastContainer />
        </div>
    );
};

export default AssignDelivery;
