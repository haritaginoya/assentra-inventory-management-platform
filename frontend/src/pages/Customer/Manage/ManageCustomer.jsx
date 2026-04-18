import React, { useEffect, useState } from "react";
import "./ManageCustomer.css";
import customerApi from "../../../api/customerApi";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import getUserInfo from "../../../utils/getUserInfo";
const ManageCustomer = () => {
  const { id: customerId } = useParams();
  const isEdit = Boolean(customerId);
  const navigate = useNavigate();
  const location = useLocation();
  const getUserId = getUserInfo().id;
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobileNumber: "",
    whatsappNumber: "",
    address: "",
    userId: getUserId
  });

  // Reset form when location changes
  useEffect(() => {
    setFormData({
      name: "",
      email: "",
      mobileNumber: "",
      whatsappNumber: "",
      address: "",
      userId: getUserId
    })
  }, [location.key])

  // Fetch customer details if editing
  useEffect(() => {
    if (isEdit) {
      const fetchCustomer = async () => {
        try {
          const res = await customerApi.getCustomerById(customerId);
          console.log(res.data);

          if (res.data.status == 'success') {
            setFormData({
              name: res.data.data.name || "",
              email: res.data.data.email || "",
              mobileNumber: res.data.data.mobileNumber || "",
              whatsappNumber: res.data.data.whatsappNumber || "",
              address: res.data.data.address || "",
              userId: getUserId
            });
          }
        } catch (error) {
          const msg = error.response?.data?.message || 'Something went wrong'
          toast.error(msg);
        }
      };
      fetchCustomer();
    }
  }, [isEdit, customerId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate mobile and WhatsApp numbers
    const mobilePattern = /^\d{10}$/; // exactly 10 digits
    if (!mobilePattern.test(formData.mobileNumber)) {
      toast.error("Mobile number must be exactly 10 digits");
      return;
    }

    if (!mobilePattern.test(formData.whatsappNumber)) {
      toast.error("WhatsApp number must be exactly 10 digits");
      return;
    }


    try {
      if (isEdit) {
        await customerApi.updateCustomer(customerId, formData);
        toast.success("Customer updated successfully!");
      } else {
        await customerApi.addCustomer(formData);
        toast.success("Customer added successfully!");
        setFormData({
          name: "",
          email: "",
          mobileNumber: "",
          whatsappNumber: "",
          address: "",
          userId: getUserId
        });
      }
      navigate("/app/view-customer");
    } catch (error) {
      const msg = error.response?.data?.message || "Something went wrong";
      toast.error(msg);
    }
  };

  return (
    <div className="scrollable">
      <div className="customer-container">
        <h2>{isEdit ? "Update Customer" : "Add Customer"}</h2>
        <div className="line"></div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name <span>*</span></label>
            <input
              type="text"
              name="name"
              className="input"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter full name"
              required
            />
          </div>

          <div className="form-group">
            <label>Email <span>*</span></label>
            <input
              type="email"
              name="email"
              className="input"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email"
              required
            />
          </div>

          <div className="form-group">
            <label>Mobile Number <span>*</span></label>
            <input
              type="tel"
              name="mobileNumber"
              className="input"
              pattern="\d{10}"
              title="Mobile number must be exactly 10 digits"
              value={formData.mobileNumber}
              onChange={handleChange}
              placeholder="Enter mobile number"
              required
            />
          </div>

          <div className="form-group">
            <label>WhatsApp Number <span>*</span></label>
            <input
              type="tel"
              name="whatsappNumber"
              className="input"
              value={formData.whatsappNumber}
              onChange={handleChange}
              placeholder="Enter WhatsApp number"
              pattern="\d{10}"
              title="WhatsApp number must be exactly 10 digits"
              required
            />
          </div>

          <div className="form-group">
            <label>Address <span>*</span></label>
            <textarea
              name="address"
              className="input textarea"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter address"
              rows="3"
              required
            ></textarea>
          </div>

          <button type="submit" className="btn-submit">
            {isEdit ? "Update Customer" : "Add Customer"}
          </button>
        </form>
      </div>
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default ManageCustomer;
