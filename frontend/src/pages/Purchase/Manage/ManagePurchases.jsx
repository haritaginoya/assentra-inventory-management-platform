import React, { useEffect, useState } from "react";
import "./ManagePurchases.css";
import productApi from "../../../api/productApi";
import purchaseApi from "../../../api/purchaseApi";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import getUserInfo from "../../../utils/getUserInfo";

const ManagePurchases = () => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isReadOnly, setIsReadOnly] = useState(false)
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isEdit = Boolean(id)
  const query = new URLSearchParams(useLocation().search)
  const productId = query?.get("productId") || ""
  const getUserId = getUserInfo().id;

  const [formData, setFormData] = useState({
    productId: productId,
    quantity: "",
    purchasePrice: "",
    sellingPrice: "",
    expiryDate: "",
    userId: getUserId
  });

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await productApi.getAllProduct();
        if (response.data.status === "success") {
          setProducts(response.data.data);
        }
      } catch (error) {
        console.log(error);
        toast.error("Failed to load products");
      }
    };
    fetchProducts();
  }, []);

  // Reset form when location changes
  useEffect(() => {
    setFormData({
      productId: productId,
      quantity: "",
      purchasePrice: "",
      sellingPrice: "",
      expiryDate: "", userId: getUserId
    });
    setIsReadOnly(false)
    setSelectedProduct(null);
  }, [location.key]);

  // Load purchase if editing
  useEffect(() => {
    if (isEdit) {
      const fetchPurchase = async () => {
        try {
          const res = await purchaseApi.getPurchaseById(id);
          if (res.data.status === "success") {

            const purchase = res.data.data;

            setFormData({
              productId: purchase.product.id,
              quantity: purchase.quantity,
              purchasePrice: purchase.purchasePrice,
              sellingPrice: purchase.sellingPrice,
              expiryDate: purchase.product.isExpirable ? purchase.expiryDate : "",
              userId: getUserId
            });

            const result = await purchaseApi.isUpdatable(id)
            if (result.data.status == 'success') {
              console.log(!result.data.data);

              setIsReadOnly(!result.data.data)
            }
            handleSelectProduct(purchase.product.id);
          }
        } catch (error) {
          toast.error("Failed to fetch purchase data");
        }
      };
      fetchPurchase();
    }
  }, [isEdit, id, products]);

  // Handle product selection
  const handleSelectProduct = (productId) => {
    const product = products.find((p) => p.id === Number(productId));
    setSelectedProduct(product);

    setFormData((prev) => ({
      ...prev,
      productId,
      expiryDate: product?.isExpirable ? prev.expiryDate : "",
    }));
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log(formData);

    try {
      if (isEdit) {
        const res = await purchaseApi.updatePurchase(id, formData);
        if (res.data.status === "success") {
          toast.success("Purchase updated successfully!");
          navigate("/app/view-purchase", { replace: true });
        }
      } else {
        const res = await purchaseApi.addPurchase(formData);
        if (res.data.status === "success") {
          toast.success("Purchase added successfully!");
          setFormData({
            productId: productId,
            quantity: "",
            purchasePrice: "",
            sellingPrice: "",
            expiryDate: "",
            userId: getUserId
          })
          setSelectedProduct(null)
        }
      }
    } catch (error) {
      const msg = error.response?.data?.message || "Something went wrong";
      toast.error(msg);
    }
  };


  return (
    <div className="scrollable">
      <div className="purchase-container">
        <h2>{isEdit ? "Update Purchase" : "Add Purchase"}</h2>
        <div className="line"></div>

        {isReadOnly && <div className="warning-msg">⚠️ Some fields is not changable because this purchase is used in some sale</div>}
        <form onSubmit={handleSubmit}>
          {/* Product */}
          <div className="form-group">
            <label>Select Product <span>*</span></label>

            <select
              readOnly={isReadOnly}
              name="productId"
              className="input"
              value={formData.productId}
              onChange={(e) => handleSelectProduct(e.target.value)}
              required
            >
              <option value="">Select Product...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} - {p.companyName}
                </option>
              ))}
            </select>
          </div>

          {/* Product Preview */}
          {selectedProduct && (
            <div className="product-preview">
              <h4>Product Details</h4>
              <p><b>Name:</b> {selectedProduct.name}</p>
              <p><b>Company:</b> {selectedProduct.companyName}</p>
              <p><b>Category:</b> {selectedProduct.category.name}</p>
              <p><b>Expirable:</b> {selectedProduct.isExpirable ? "Yes" : "No"}</p>
            </div>
          )}

          {/* Quantity */}
          <div className="form-group">
            <label>Quantity <span>*</span></label>
            <input
              type="number"
              name="quantity"
              className="input"
              value={formData.quantity}
              onChange={handleChange}
              required
            />
          </div>

          {/* Purchase Price */}
          <div className="form-group">
            <label>Purchase Price <span>*</span></label>
            <input
              readOnly={isReadOnly}
              type="number"
              name="purchasePrice"
              className="input"
              value={formData.purchasePrice}
              onChange={handleChange}
              required
            />
          </div>

          {/* Selling Price */}
          <div className="form-group">
            <label>Selling Price <span>*</span></label>
            <input
              type="number"
              name="sellingPrice"
              className="input"
              value={formData.sellingPrice}
              onChange={handleChange}
              required
            />
          </div>

          {/* Expiry Date */}
          {selectedProduct?.isExpirable && (
            <div className="form-group">
              <label>Expiry Date</label>
              <input
                type="date"
                name="expiryDate"
                className="input"
                value={formData.expiryDate}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <button type="submit" className="btn-submit">
            {isEdit ? "Update Purchase" : "Add Purchase"}
          </button>
        </form>
      </div>
      <ToastContainer />
    </div>
  );
};

export default ManagePurchases;
