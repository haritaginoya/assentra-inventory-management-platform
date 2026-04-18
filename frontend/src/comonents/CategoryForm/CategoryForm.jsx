import React, { useState } from "react";
import "./CategoryForm.css";
import categoryApi from "../../api/categoryApi";
import { ToastContainer, toast } from "react-toastify";
import getUserInfo from "../../utils/getUserInfo";
const CategoryForm = () => {

  const getUserId = getUserInfo().id;

  const [category, setCategory] = useState({
    "name": "",
    userId: getUserId
  });

  const handleChange = (e) => {
    setCategory({
      ...category,
      [e.target.id]: e.target.value
    })
  }

  const submitCategory = async (e) => {
    // e.preventDefault();
    try {
      const res = await categoryApi.createCategory(category)
      if (res.data.status == 'success') {
        toast.success('Category Created')
      }
      console.log(res.data)
    } catch (error) {
      const msg = error.resposnse?.data.message || 'Something went wrong'
      toast.error(msg)
      console.log(error);

    }

  }

  return (
    <div className="category-wrapper">
      <div className="category-card">

        <h2 className="form-title">Add Category</h2>

        <form onSubmit={submitCategory}>
          <div className="form-group">
            <label htmlFor="name" className="form-label">Name <span>*</span></label>
            <input
              type="text"
              id="name"
              className="form-input"
              placeholder="Category Name"
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="submit-btn">Submit</button>
        </form>

      </div>
      <ToastContainer
        position="top-right"
        autoClose={2000}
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

export default CategoryForm;
