import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import deliveryApi from "../../../api/deliveryApi";
import { FaUser, FaMoneyBill, FaCalendarAlt, FaTruck, FaStickyNote, FaCircle } from "react-icons/fa";
import "./ViewDeliveryDetails.css";

const ViewDeliveryDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState(null);

  useEffect(() => {
    const fetchDelivery = async () => {
      try {
        const res = await deliveryApi.getDeliveryId(id);
        if (res.data.status === "success") {
          setDelivery(res.data.data);
        }
      } catch (error) {
        console.log(error);
      }
    };
    fetchDelivery();
  }, [id]);

  if (!delivery) return <p style={{ textAlign: "center", marginTop: "50px" }}>Loading...</p>;

  const { sale, deliveryPerson, expectedDeliveryDate, status, remarks, createdAt, updatedAt } = delivery;

  return (
    <div className="details-page">
      <div className="details-card">
        <h1 className="d-title">
          <FaTruck className="d-icon" />
          Delivery Details
        </h1>

        <div className="details-grid">
          {/* Customer Info */}
          <div className="detail-item">
            <FaUser className="detail-icon" />
            <span><strong>Customer:</strong> {sale.customer?.name || "N/A"}</span>
          </div>

          <div className="detail-item">
            <FaUser className="detail-icon" />
            <span><strong>Mobile:</strong> {sale.customer?.mobileNumber || "N/A"}</span>
          </div>

          <div className="detail-item">
            <FaMoneyBill className="detail-icon" />
            <span><strong>Total Amount:</strong> ₹{sale.totalAmount || 0}</span>
          </div>

          <div className="detail-item">
            <FaTruck className="detail-icon" />
            <span>
              <strong>Delivery Person:</strong> <span style={{color:"#4c8bfd", fontWeight:"600"}}>{deliveryPerson?.username || "N/A"}</span>
            </span>
          </div>

          <div className="detail-item">
            <FaCircle className="detail-icon" />
            <span><strong>Status:</strong> {status || "N/A"}</span>
          </div>

          <div className="detail-item">
            <FaCalendarAlt className="detail-icon" />
            <span><strong>Expected Delivery:</strong> {expectedDeliveryDate ? new Date(expectedDeliveryDate).toLocaleString() : "N/A"}</span>
          </div>

          <div className="detail-item">
            <FaStickyNote className="detail-icon" />
            <span><strong>Remarks:</strong> {remarks || "None"}</span>
          </div>

          <div className="detail-item">
            <FaCalendarAlt className="detail-icon" />
            <span><strong>Created At:</strong> {createdAt ? new Date(createdAt).toLocaleString() : "N/A"}</span>
          </div>

          <div className="detail-item">
            <FaCalendarAlt className="detail-icon" />
            <span><strong>Updated At:</strong> {updatedAt ? new Date(updatedAt).toLocaleString() : "N/A"}</span>
          </div>
        </div>

        <div className="d-btn-group">
          <button className="btn back-btn" onClick={() => navigate(-1)}>Back</button>
        </div>
      </div>
    </div>
  );
};

export default ViewDeliveryDetails;
  