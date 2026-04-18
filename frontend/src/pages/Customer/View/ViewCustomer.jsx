import React, { useEffect, useState } from "react";
import "./ViewCustomer.css";
import customerApi from "../../../api/customerApi";
import {
  FaEnvelope,
  FaPhone,
  FaWhatsapp,
  FaMapMarkerAlt,
  FaCalendarAlt,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import getUserInfo from "../../../utils/getUserInfo";

const ViewCustomer = () => {
  const [customers, setCustomers] = useState([]);
  const navigate = useNavigate();
  const userRole = getUserInfo().role

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await customerApi.getCustomers();
        if (res.data.status === "success") setCustomers(res.data.data);
      } catch (error) {
        const msg = error.response?.data?.message || "Something went wrong";
        toast.error(msg);
        console.error(error);
      }
    };
    fetchCustomers();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) return;

    try {
      await customerApi.deleteCustomer(id);
      toast.success("Customer deleted");
      setCustomers(customers.filter((c) => c.id !== id));
    } catch (error) {
      const msg = error.response?.data?.message || "Something went wrong";
      toast.error(msg);
      console.error(error);
    }
  };

  const handleEdit = (id) => {
    navigate(`/app/edit-customer/${id}`, { replace: true });
  };

  const handleSale = (id) => {
    navigate(`/app/add-sale?customerId=${id}`, { replace: true });
  };

  return (
    <div className="customer-wrapper">
      {/* Header */}
      <div className="header">
        <h2>Customers</h2>
      </div>

      {/* Scrollable List */}
      <div className="customer-list">
        {customers.map((c) => (
          <div className="customer-card" key={c.id}>
            <div className="card-top">
              <div className="name-status">
                <span>{c.name}</span>
              </div>


              {(userRole == 'ADMIN' || userRole == 'CASHIER') &&
                <div className="card-buttons">
                  <button className="sale-btn" onClick={() => handleSale(c.id)}>
                    Sale
                  </button>
                  <button className="edit-btn" onClick={() => handleEdit(c.id)}>
                    Edit
                  </button>
                  {(userRole == 'ADMIN') &&
                    <button className="delete-btn" onClick={() => handleDelete(c.id)}>
                      Delete
                    </button>
                  }
                </div>
              }
            </div>

            <div className="details">
              <span className="chip"><FaEnvelope /> {c.email}</span>
              <span className="chip"><FaPhone /> {c.mobileNumber}</span>
              <span className="chip"><FaWhatsapp /> {c.whatsappNumber}</span>
              <span className="chip"><FaMapMarkerAlt /> {c.address}</span>
              <span className="chip"><FaCalendarAlt /> {c.createdAt.split("T")[0]}</span>
            </div>
          </div>
        ))}
      </div>

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default ViewCustomer;
