import React, { useEffect, useState, useRef } from "react";
import saleApi from "../../../api/saleApi";
import "./CreateBill.css";
import { useParams, useNavigate } from "react-router-dom";

const CreateBill = () => {
  const { id } = useParams();
  const [sale, setSale] = useState(null);
  const navigate = useNavigate();
  const printableRef = useRef();

  useEffect(() => {
    const fetchSale = async () => {
      try {
        // Try to fetch single sale if API available, else fetch all and find
        if (saleApi.getSaleById) {
          const res = await saleApi.getSaleById(id);
          setSale(res.data.data);
        } else {
          const res = await saleApi.getSale();
          const found = (res.data.data || []).find((s) => String(s.id) === String(id));
          setSale(found || null);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchSale();
  }, [id]);

  if (!sale) return <div className="create-bill-page"><p>Loading...</p></div>;

  const subtotal = sale.items.reduce((acc, it) => acc + Number(it.finalPrice || 0), 0);
  const tax = 0; // you can compute tax if needed
  const total = subtotal + tax;

  const handlePrint = () => {
    // Print only the printable area
    window.print();
  };

  return (
    <div className="create-bill-page">
      <div className="bill-card" ref={printableRef}>
        <div className="bill-header">
          <h2>Assentra - Invoice</h2>
          <div>
            <p><strong>Date</strong> : {new Date(sale.saleDate).toLocaleString()}</p>
          </div>
        </div>

        <div className="bill-customer">
          <h3>Customer Details : </h3>
          <p><strong>Name :{sale.customerName}</strong></p>
          <p>Mobile Number : {sale.mobileNumber || ""}</p>
          <p>Payment Type : {sale.paymentType || ""}</p>
          {sale.deliveryAddress && <p>Address : {sale.deliveryAddress}</p>}
        </div>

        <div className="bill-items">
          <table className="bill-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Item</th>
                <th>Batch</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Discount</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {sale.items.map((it, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{it.productName}</td>
                  <td>{it.batchNumber}</td>
                  <td>{it.quantity}</td>
                  <td>₹{it.pricePerUnit}</td>
                  <td>₹{it.discountPerUnit}</td>
                  <td>₹{it.finalPrice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bill-summary">
          <div>Subtotal: ₹{subtotal.toFixed(2)}</div>
          <div className="bill-total">Total: ₹{total.toFixed(2)}</div>
        </div>
      </div>

      <div className="bill-actions">
        <button onClick={() => navigate(-1)} className="btn back">Back</button>
        <button onClick={handlePrint} className="btn print">Print</button>
      </div>
    </div>
  );
};

export default CreateBill;
