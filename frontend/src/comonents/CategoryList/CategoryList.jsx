import React, { useEffect, useState } from "react";
import { MdDelete } from "react-icons/md";
import "./CategoryList.css";
import categoryApi from "../../api/categoryApi";
import { ToastContainer, toast } from "react-toastify";

const CategoryList = () => {
  const [categories, setCategories] = useState([]);

  const handleDelete = async (id) => {

    try {

      const response = await categoryApi.deleteCategory(id)

      if (response.data.status == 'success') {
        setCategories(categories.filter((cat) => cat.id !== id));
        toast.success("Category deleted successfully!");
      }
    } catch (error) {

      const msg = error.response?.data?.message || "Something went wrong!";
      console.error(msg);
      toast.error(msg);
    }

  };

  useEffect(
    () => {
      const fetchAllCategory = async () => {
        try {
          const response = await categoryApi.getAllCategory();

          setCategories(response.data.data)

        } catch (error) {
          console.log(error)
        }
      }
      fetchAllCategory()

    }, [])

  useEffect(() => {
    console.log("Updated categories:", categories);
  }, [categories]);

  return (
    <>
      <h2 className="heading">Category List</h2>

      <div className="single-column-wrapper">


        {categories.length > 0 ? (
          categories.map((cat, index) => (
            <div key={cat.id} className="category-card-vertical">

              <h3>{index + 1}</h3>
              <span className="category-name">{cat.name}</span>
              <MdDelete
                className="delete-icon"
                onClick={() => handleDelete(cat.id)}
              />
            </div>
          ))
        ) : (
          <p className="no-data">No Categories Found</p>
        )}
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
    </>
  );
};

export default CategoryList;
