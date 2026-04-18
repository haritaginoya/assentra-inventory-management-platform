import React, { useEffect, useState } from "react";
import "./ManageUser.css";
import userApi from "../../../api/userApi";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import getUserInfo from "../../../utils/getUserInfo";

const ManageUser = () => {

  const { id: userId } = useParams(); // user id for edit

  const isEdit = Boolean(userId);
  const location = useLocation();
  const navigate = useNavigate();
  const [isReadOnly, setIsReadOnly] = useState(false)

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    role: "ADMIN"
  });

  const [loading, setLoading] = useState(false);

  // Reset form when location changes
  // useEffect(() => {

  //   setFormData({
  //     username: "",
  //     password: "",
  //     role: "ADMIN",
  //   });

  // }, [location.key]);


  // Fetch user data if editing
  useEffect(() => {


    if (isEdit) {
      const fetchUser = async () => {
        try {
          const res = await userApi.getUserById(userId);
          if (res.data.status === "success") {
            setFormData({
              username: res.data.data.username,
              password: res.data.data.password,
              role: res.data.data.role,
            });
          }
        } catch (error) {
          console.error(error);
          toast.error("Failed to fetch user data");
        }
      };
      fetchUser();
    }
  }, [isEdit, userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.username || (!isEdit && !formData.password)) {
      toast.error("Please fill all required fields");
      return;
    }

    setLoading(true);

    try {

      if (isEdit) {
        const res = await userApi.updateUser(userId, formData);
        console.log(res.data);

        toast.success("User updated successfully!");
      } else {
        await userApi.createUser(formData);
        toast.success("User added successfully!");
        setFormData({ username: "", password: "", role: "admin" });
      }
      if (getUserInfo().id == userId) {
        localStorage.removeItem("user");
        navigate("/", { replace: true });
      }
      else {
        navigate("/app/view-user", { replace: true });
      }
    } catch (error) {
      const msg = error.response?.data.message || 'Something went wrong!'
      console.error(error);
      toast.error(msg);
    }
    setLoading(false);
  };

  return (
    <div className="scrollable">
      <div className="user-container">
        <h2 className="title">{getUserInfo().id == userId ? "Update Your Profile" : isEdit ? "Update User" : "Add User"}</h2>

        <form onSubmit={handleSubmit}>
          {/* USERNAME */}
          <div className="form-group">
            <label>Username <span>*</span></label>
            <input
              type="text"
              name="username"
              className="input"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter username"
              required
            />
          </div>

          {/* PASSWORD */}
          <div className="form-group">
            <label>Password {!isEdit && <span>*</span>}</label>
            <input
              type="password"
              name="password"
              className="input"
              value={formData.password}
              onChange={handleChange}
              placeholder={"Enter password"}
              required
            />
          </div>

          {isReadOnly && <div className="warning-msg">⚠️ Some fields is not changable because this purchase is used in some sale</div>}

          {/* ROLE */}
          <div className="form-group">
            <label>Role <span>*</span></label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="input"
              required
            >
              <option value="ADMIN">Admin</option>
              <option value="MANAGER">MANAGER</option>
              <option value="CASHIER">CASHIER</option>
              <option value="DELIVERY_PERSON">DELIVERY_PERSON</option>
            </select>
          </div>

          {/* SUBMIT BUTTON */}
          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? (isEdit ? "Updating..." : "Creating...") : getUserInfo().id == userId ? "Confirm" : isEdit ? "Update User" : "Add User"}
          </button>
        </form>
      </div>
      <ToastContainer />
    </div>
  );
};

export default ManageUser;
