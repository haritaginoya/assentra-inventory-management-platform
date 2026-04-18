import React, { useEffect, useState } from "react";
import userApi from "../../../api/userApi";
import "./ViewUser.css";
import { FaEdit, FaUser, FaUserShield, FaCalendarAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import getUserInfo from "../../../utils/getUserInfo";

const ViewUser = () => {
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  const getUserId = getUserInfo().id;

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await userApi.getAllUser();
        const filterd = res.data.data.filter((user) => user.id != getUserId)
        if (res.data.status === "success") setUsers(filterd);

      } catch (error) {
        console.error(error);
        toast.error("Failed to fetch users");
      }
    };
    fetchUsers();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      const res = await userApi.updateUserStatus(id, status === "Active");
      console.log(res);
      if (res.data.status == 'success') {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === id ? { ...u, active: status === "Active" } : u
          )
        );
        toast.success(`User status updated to ${status}`);
      }

    } catch (error) {
      console.error(error);
      toast.error("Failed to update status");
    }
  };

  const handleEdit = (id) => {
    navigate(`/app/edit-user/${id}`, { replace: true });
  };

  return (
    <div className="scrollable">
      <div className="user-wrapper">
        <h2 className="title">All Users</h2>
        {users.map((user) => (
          <div className="user-card" key={user.id}>
            <div className="card-header">
              <FaUser /> {user.username}
            </div>
            <div className="user-info">
              <p><FaUserShield /> Role: {user.role}</p>
              <p><FaCalendarAlt /> Created: {user.createdAt}</p>
              <p>
                Status:{" "}
                <select
                  value={user.active ? "Active" : "Inactive"}
                  onChange={(e) => handleStatusChange(user.id, e.target.value)}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </p>
            </div>
            <div className="user-actions">
              <button className="btn edit-btn" onClick={() => handleEdit(user.id)}>
                <FaEdit /> Edit
              </button>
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

export default ViewUser;
