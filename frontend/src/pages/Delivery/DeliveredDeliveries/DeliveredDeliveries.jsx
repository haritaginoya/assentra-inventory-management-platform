import React, { useEffect, useState } from "react";
import deliveryApi from "../../../api/deliveryApi";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "./DeliveredDeliveries.css";
import getUserInfo from "../../../utils/getUserInfo";

const DeliveredDeliveries = () => {
    const [deliveries, setDeliveries] = useState([]);
    const [filterDate, setFilterDate] = useState("");
    const [filterDeliveryTime, setFilterDeliveryTime] = useState("ALL");
    const navigate = useNavigate();
    const userRole = getUserInfo().role;

    const statusOptions = ["CREATED", "PACKED", "OUT_FOR_DELIVERY", "DELIVERED", "FAILED"];

    const fetchDeliveries = async () => {
        try {
            const res = await deliveryApi.getAllDelivered();
            if (res.data.status === "success") {
                if (userRole === 'DELIVERY_PERSON') {
                    const filtered = res.data.data.filter((dlvr) => dlvr.deliveryPerson.username === getUserInfo().username)
                    setDeliveries(filtered)
                }
                else
                    setDeliveries(res.data.data);
            }
        } catch (error) {
            console.log(error);
            toast.error("Failed to fetch deliveries");
        }
    };

    useEffect(() => {
        fetchDeliveries();
    }, []);

    // Get unique delivery persons for filter
    const deliveryPersons = [...new Set(deliveries.map(d => d.deliveryPerson?.username).filter(Boolean))];

    const filteredDeliveries = deliveries.filter((d) => {

        let dateMatch = filterDate
            ? new Date(d.expectedDeliveryDate).toDateString() === new Date(filterDate).toDateString()
            : true;

        let deliveryTimeMatch = true;
        const today = new Date();
        const expectedDate = new Date(d.expectedDeliveryDate);

        if (filterDeliveryTime === "TODAY") {

            deliveryTimeMatch = expectedDate.toDateString() === today.toDateString();

        } else if (filterDeliveryTime === "DUE") {

            deliveryTimeMatch =
                ["CREATED", "PACKED", "OUT_FOR_DELIVERY"].includes(d.status) &&
                expectedDate <= today;

        } else if (filterDeliveryTime === "UPCOMING") {
            deliveryTimeMatch = expectedDate > today;
        }

        return dateMatch && deliveryTimeMatch;
    });


    const handleStatusChange = (id, newStatus) => {
        deliveryApi.updateDeliveryStatus(id, newStatus)
            .then(() => {
                setDeliveries(deliveries.map(d => d.id === id ? { ...d, status: newStatus } : d));
                toast.success("Status updated successfully");
                fetchDeliveries();
            })
            .catch((err) => toast.error(err.response?.data?.message || "Error"));
    };

    return (
        <div className="view-delivery-wrapper">
            <h2 className="heading">Delivered Delivery</h2>

            {/* Filters */}
            <div className="filters">

                <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                />
            </div>

            {/* Delivery List */}
            <div className="delivery-list-wrapper">
                {filteredDeliveries.length > 0 ? (
                    filteredDeliveries.map((d) => (
                        <div className="delivery-card" key={d.id}>
                            <div className="delivery-info">
                                <p><b>Customer:</b> {d.sale.customer?.name || "N/A"}</p>
                                <p><b>Delivery Person:</b> <span style={{ color: "#4c8bfd", fontWeight: "600" }}>{d.deliveryPerson?.username || "N/A"}</span></p>
                                <p><b>Total:</b> ₹{d.sale.totalAmount || 0}</p>
                                <p><b>Expected:</b> {d.expectedDeliveryDate ? new Date(d.expectedDeliveryDate).toLocaleString() : "N/A"}</p>
                                <p><b>Status:</b>
                                    <select
                                        className="status"
                                        value={d.status}
                                        onChange={(e) => handleStatusChange(d.id, e.target.value)}
                                        style={{
                                            marginLeft: "10px",
                                            padding: "4px 8px",
                                            borderRadius: "6px",
                                            border: "1px solid #ccc",
                                            fontWeight: "600",
                                            color: "#102A43",
                                        }}
                                    >
                                        {statusOptions.map((s) => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </p>
                            </div>
                            <div className="delivery-actions">
                                <button className="btn btn-view" onClick={() => navigate(`/app/view-delivery/${d.id}`)}>View</button>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="no-data">No deliveries found</p>
                )}
            </div>

            <ToastContainer position="top-right" autoClose={2500} />
        </div>
    );
};

export default DeliveredDeliveries;

