import React, { useEffect, useMemo, useState } from "react";
import saleApi from "../../../api/saleApi";
import "./ViewSale.css";
import {
    FaTrash,
    FaEdit,
    FaChevronDown,
    FaChevronUp,
    FaFileInvoice,
    FaSearch,
    FaSortAmountDown,
    FaSortAmountUpAlt,
} from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import getUserInfo from "../../../utils/getUserInfo";

const DEFAULT_PAGE_SIZE = 8;

const ViewSale = () => {
    const [sales, setSales] = useState([]);
    const [expanded, setExpanded] = useState(null);
    const userRole = getUserInfo().role;

    // Filters & ui state
    const [filters, setFilters] = useState({
        date: "",
        payment: "",
        delivery: "",
        payment_status: "",
    });

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

    // sorting
    const [sortField, setSortField] = useState(""); // "amount" | "date" | ""
    const [sortOrder, setSortOrder] = useState("desc"); // "asc" | "desc"

    const navigate = useNavigate();

    useEffect(() => {
        fetchSales();
    }, []);

    // debounce search 300ms
    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(search.trim().toLowerCase()), 300);
        return () => clearTimeout(t);
    }, [search]);

    const fetchSales = async () => {
        try {
            const res = await saleApi.getSale(); // existing API
            if (res.data.status == 'success') {

                if (userRole === 'ADMIN' || userRole === 'MANAGER')
                    setSales(res.data.data || []);
                if (userRole == 'CASHIER') {
                    const filtered = res.data.data.filter((sale) => sale.createdBy === getUserInfo().username)
                    setSales(filtered);
                }
            }
        } catch (err) {
            console.log(err);
            toast.error("Failed to fetch sales");
        }
    };

    const toggleExpand = (id) => {
        setExpanded((prev) => (prev === id ? null : id));
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
        setPage(1);
    };

    // correct name mapping from select inputs
    const handleSelect = (name, value) => {
        setFilters((prev) => ({ ...prev, [name]: value }));
        setPage(1);
    };

    // deletion
    const handleDelete = async (id) => {
        try {
            const confirmDelete = window.confirm("Are you sure you want to delete this sale?");
            if (!confirmDelete) return;
            const res = await saleApi.deleteSale(id);
            if (res.data?.message === "success" || res.data?.status === "success") {
                toast.success("Deleted successfully");
            } else {
                toast.success("Deleted");
            }
            fetchSales();
        } catch (error) {
            const msg = error.response?.data?.message || "Something went wrong";
            toast.error(msg);
            console.log(error);
        }
    };

    const createBill = (id) => navigate(`/app/create-bill/${id}`);

    // Combined filtering, searching, sorting
    const processed = useMemo(() => {
        // 1) Filter
        let list = sales.filter((sale) => {
            const dateMatch = filters.date
                ? new Date(sale.saleDate).toDateString() === new Date(filters.date).toDateString()
                : true;

            const paymentMatch = filters.payment ? sale.paymentType === filters.payment : true;
            const deliveryMatch = filters.delivery ? sale.deliveryType === filters.delivery : true;
            const paymentStatusMatch = filters.payment_status
                ? sale.paymentStatus === filters.payment_status
                : true;

            return dateMatch && paymentMatch && deliveryMatch && paymentStatusMatch;
        });

        // 2) Search: Option D — search across multiple fields
        if (debouncedSearch) {
            const q = debouncedSearch;
            list = list.filter((sale) => {
                // search fields: customerName, id, paymentType, paymentStatus, deliveryType, deliveryAddress,
                // plus each item's productName and batchNumber
                const parts = [
                    String(sale.customerName || ""),
                    String(sale.id || ""),
                    String(sale.paymentType || ""),
                    String(sale.paymentStatus || ""),
                    String(sale.deliveryType || ""),
                    String(sale.deliveryAddress || ""),
                ]
                    .join(" ")
                    .toLowerCase();

                if (parts.includes(q)) return true;

                if (Array.isArray(sale.items)) {
                    for (const it of sale.items) {
                        const itemParts = `${it.productName || ""} ${it.batchNumber || ""}`.toLowerCase();
                        if (itemParts.includes(q)) return true;
                    }
                }
                return false;
            });
        }

        // 3) Sort
        if (sortField) {
            list.sort((a, b) => {
                if (sortField === "amount") {
                    const aa = Number(a.totalAmount || 0);
                    const bb = Number(b.totalAmount || 0);
                    return sortOrder === "asc" ? aa - bb : bb - aa;
                } else if (sortField === "date") {
                    const aa = new Date(a.saleDate).getTime() || 0;
                    const bb = new Date(b.saleDate).getTime() || 0;
                    return sortOrder === "asc" ? aa - bb : bb - aa;
                }
                return 0;
            });
        }

        return list;
    }, [sales, filters, debouncedSearch, sortField, sortOrder]);

    // pagination
    const totalItems = processed.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    useEffect(() => {
        if (page > totalPages) setPage(totalPages);
    }, [totalPages, page]);

    const pageData = useMemo(() => {
        const start = (page - 1) * pageSize;
        return processed.slice(start, start + pageSize);
    }, [processed, page, pageSize]);

    // helper for page buttons (show up to 7 pages window)
    const getPageRange = () => {
        const maxButtons = 7;
        if (totalPages <= maxButtons) return Array.from({ length: totalPages }, (_, i) => i + 1);

        const half = Math.floor(maxButtons / 2);
        let start = Math.max(1, page - half);
        let end = start + maxButtons - 1;
        if (end > totalPages) {
            end = totalPages;
            start = end - maxButtons + 1;
        }
        return Array.from({ length: end - start + 1 }, (_, i) => start + i);
    };

    // UI helpers
    const clearAll = () => {
        setFilters({ date: "", payment: "", delivery: "", payment_status: "" });
        setSearch("");
        setSortField("");
        setSortOrder("desc");
        setPage(1);
        setPageSize(DEFAULT_PAGE_SIZE);
    };

    return (
        <div className="sale-vertical-layout">
            <div className="sale-title-section">
                <h2>View Sales</h2>
            </div>

            <div className="sale-content-section">
                {/* Top controls: search, filters, sorting, page-size */}
                <div className="controls-row">
                    <div className="search-wrap">
                        <FaSearch className="icon" />
                        <input
                            placeholder="Search customer, sale id, product, payment, address..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            className="search-input"
                        />
                    </div>

                    <div className="filters-row">
                        <input
                            type="date"
                            name="date"
                            value={filters.date}
                            onChange={handleFilterChange}
                            className="filter-input"
                        />

                        <select
                            name="payment"
                            value={filters.payment}
                            onChange={handleFilterChange}
                            className="filter-input"
                        >
                            <option value="">All Payment</option>
                            <option value="CASH">CASH</option>
                            <option value="ONLINE">ONLINE</option>
                            <option value="CARD">CARD</option>
                        </select>

                        <select
                            name="delivery"
                            value={filters.delivery}
                            onChange={handleFilterChange}
                            className="filter-input"
                        >
                            <option value="">All Delivery</option>
                            <option value="PICKUP">PICKUP</option>
                            <option value="HOME_DELIVERY">HOME_DELIVERY</option>
                        </select>

                        <select
                            name="payment_status"
                            value={filters.payment_status}
                            onChange={handleFilterChange}
                            className="filter-input"
                        >
                            <option value="">All Payment Status</option>
                            <option value="PAID">PAID</option>
                            <option value="PENDING">PENDING</option>
                        </select>

                        <select
                            value={sortField ? `${sortField}:${sortOrder}` : ""}
                            onChange={(e) => {
                                const val = e.target.value;
                                if (!val) {
                                    setSortField("");
                                    setSortOrder("desc");
                                } else {
                                    const [field, order] = val.split(":");
                                    setSortField(field);
                                    setSortOrder(order);
                                }
                                setPage(1);
                            }}
                            className="filter-input"
                        >
                            <option value="">Sort (None)</option>
                            <option value="date:desc">Date (Newest)</option>
                            <option value="date:asc">Date (Oldest)</option>
                            <option value="amount:desc">Amount (High → Low)</option>
                            <option value="amount:asc">Amount (Low → High)</option>
                        </select>

                        <select
                            value={pageSize}
                            onChange={(e) => {
                                setPageSize(Number(e.target.value));
                                setPage(1);
                            }}
                            className="filter-input"
                        >
                            <option value={5}>5 / page</option>
                            <option value={8}>8 / page</option>
                            <option value={12}>12 / page</option>
                            <option value={20}>20 / page</option>
                        </select>

                        <button className="clear-filters" onClick={clearAll}>
                            Clear All
                        </button>
                    </div>
                </div>

                {/* List */}
                <div className="sale-list">
                    {pageData.length === 0 && <p className="no-data">No sales found</p>}

                    {pageData.map((sale, index) => (
                        <div className="sale-card" key={sale.id}>
                            <div className="sale-card-header">
                                <div>
                                    <h3 className="sale-id">{(page - 1) * pageSize + index + 1}</h3>
                                    <p className="sale-customer">{sale.customerName}</p>
                                </div>

                                <div className="sale-actions">
                                    <button className="create-bill-btn" onClick={() => createBill(sale.id)}>
                                        View Bill
                                    </button>

                                    {
                                        (userRole == 'ADMIN' || userRole == 'CASHIER') &&
                                        <button className="edit-btn" onClick={() => navigate(`/app/edit-sale/${sale.id}`)}>
                                            Edit
                                        </button>
                                    }

                                    {
                                        (userRole == 'ADMIN') &&
                                        <button className="delete-btn" onClick={() => handleDelete(sale.id)}>
                                            Delete
                                        </button>
                                    }
                                </div>
                            </div>

                            <div className="sale-info">
                                <p>
                                    <span>Total:</span> ₹{sale.totalAmount}
                                </p>
                                <p>
                                    <span>Payment:</span> {sale.paymentType} ({sale.paymentStatus})
                                </p>
                                <p>
                                    <span>Delivery:</span> {sale.deliveryType}
                                </p>
                                <p>
                                    <span>Address:</span> {sale.deliveryAddress || "N/A"}
                                </p>
                                <p>
                                    <span>Date:</span> {new Date(sale.saleDate).toLocaleString()}
                                </p>
                            </div>

                            <button className="items-toggle" onClick={() => toggleExpand(sale.id)}>
                                {expanded === sale.id ? "Hide Items" : "View Items"}
                                {expanded === sale.id ? <FaChevronUp /> : <FaChevronDown />}
                            </button>

                            {expanded === sale.id && (
                                <div className="sale-items">
                                    {sale.items?.length === 0 ? (
                                        <p className="no-items">No items in this sale</p>
                                    ) : (
                                        sale.items.map((item) => (
                                            <div className="item-card" key={item.id}>
                                                <div className="item-left">
                                                    <h4>{item.productName}</h4>
                                                    <p>Batch: {item.batchNumber}</p>
                                                </div>
                                                <div className="item-right">
                                                    <p>Qty: {item.quantity}</p>
                                                    <p>Price: ₹{item.pricePerUnit}</p>
                                                    <p>Discount: ₹{item.discountPerUnit}</p>
                                                    <p className="item-final">Total: ₹{item.finalPrice}</p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Pagination */}
                <div className="pagination-row">
                    <div className="pagination-left">
                        <span>
                            Showing <strong>{(page - 1) * pageSize + (pageData.length ? 1 : 0)}</strong> -
                            <strong> {(page - 1) * pageSize + pageData.length}</strong> of <strong>{totalItems}</strong>
                        </span>
                    </div>

                    <div className="pagination-controls">
                        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                            Prev
                        </button>

                        {getPageRange().map((p) => (
                            <button
                                key={p}
                                className={`page-btn ${p === page ? "active" : ""}`}
                                onClick={() => setPage(p)}
                            >
                                {p}
                            </button>
                        ))}

                        <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                            Next
                        </button>
                    </div>
                </div>
            </div>

            <ToastContainer position="top-right" autoClose={2500} />
        </div>
    );
};

export default ViewSale;
