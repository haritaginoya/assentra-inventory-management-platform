import React, { useEffect, useState } from "react";
import "./Dashboard.css";
import productApi from "../../../api/productApi";
import categoryApi from "../../../api/categoryApi";
import customerApi from "../../../api/customerApi";
import userApi from "../../../api/userApi";
import deliveryApi from "../../../api/deliveryApi";
import dashBoardApi from "../../../api/dashBoardApi";
import getUserInfo from "../../../utils/getUserInfo";
import {
    BarChart, Bar,
    XAxis, YAxis,
    CartesianGrid, Tooltip,
    ResponsiveContainer
} from "recharts";

const Dashboard = () => {

    const [totalProducts, setTotalProducts] = useState(0);
    const [totalCategories, setTotalCategories] = useState(0);
    const [totalCustomers, setTotalCustomers] = useState(0);
    const [totalUsers, setTotalUsers] = useState(0);
    const [todayDelivery, setTodayDelivery] = useState(0);
    const [overdueDelivery, setOverdueDelivery] = useState(0);
    const [completedDelivery, setCompletedDelivery] = useState(0);
    const [lowStockProducts, setLowStockProducts] = useState([]);
    const [outOfStockProducts, setOutOfStockProducts] = useState([]);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [saleTrend, setSaleTrend] = useState([]);
    const [productTrend, setProductTrend] = useState([]);
    const [totalSale, setTotalSale] = useState([]);
    const [todaySale, setTodaySale] = useState([]);
    const userRole = getUserInfo().role
    const years = [2023, 2024, 2025];

    const [salesRange, setSalesRange] = useState("month");

    // ----- Load sales chart -----
    useEffect(() => {
        const loadMonthly = async () => {
            const res = await dashBoardApi.monthlySale();
            const filtered = res.data.filter(item => Number(item.month.split("-")[0]) === selectedYear);
            setSaleTrend(filtered);
        };

        const loadYearly = async () => {
            const res = await dashBoardApi.yearlySale();
            setSaleTrend(res.data);
        };

        if (salesRange === "month") loadMonthly();
        else loadYearly();

    }, [salesRange, selectedYear]);

    // ----- Load trending products -----
    useEffect(() => {
        const fetchTrending = async () => {
            const res = await dashBoardApi.trendingProducts();
            if (res.data.status === 'success') {
                setProductTrend(res.data.data.slice(0, 5));
            }
        };
        fetchTrending();
    }, []);

    // ----- Load other stats -----
    useEffect(() => {
        const fetchData = async () => {

            const [products, categories, customers, users, lowStock, todayDel, overdueDel, completedDel, totalSale, todaySale] = await Promise.all([
                productApi.getAllProduct(),
                categoryApi.getAllCategory(),
                customerApi.getCustomers(),
                userApi.getAllUser(),
                productApi.getLowStockProduct(),
                deliveryApi.todayDelivery(),
                deliveryApi.overDueDelivery(),
                deliveryApi.getDeliveryByStatus('DELIVERED'),
                dashBoardApi.getAllTotalSale(),
                dashBoardApi.getAllTodaySale()
            ]);

            if (products.data.status === 'success') setTotalProducts(products.data.data.length);
            if (categories.data.status === 'success') setTotalCategories(categories.data.data.length);
            if (customers.data.status === 'success') setTotalCustomers(customers.data.data.length);
            if (users.data.status === 'success') setTotalUsers(users.data.data.length);

            if (lowStock.data.status === 'success') {
                setLowStockProducts(lowStock.data.data.filter(p => p.availableStock !== 0));
                setOutOfStockProducts(lowStock.data.data.filter(p => p.availableStock === 0));
            }

            if (todayDel.data.status === 'success') setTodayDelivery(todayDel.data.data.length);
            if (overdueDel.data.status === 'success') setOverdueDelivery(overdueDel.data.data.length);
            if (completedDel.data.status === 'success') setCompletedDelivery(completedDel.data.data.length);


            if (totalSale.data.status === 'success') setTotalSale(totalSale.data.data);
            if (todaySale.data.status === 'success') setTodaySale(todaySale.data.data);

        };

        fetchData();
    }, []);

    return (
        <div className="dashboard-scroll">
            <div className="dashboard-container">

                <h2 className="dashboard-title">Dashboard</h2>

                {/* ---------- TOP BIG CARDS ---------- */}
<div className="dashboard-top-cards">
    <div className="big-card today-sale">
        <p className="big-value">₹ {todaySale}</p>
        <p className="big-label">Today's Sale</p>
    </div>

    <div className="big-card total-sale">
        <p className="big-value">₹ {totalSale}</p>
        <p className="big-label">Total Sale</p>
    </div>
</div>

{/* ---------- NORMAL CARDS ---------- */}
<div className="dashboard-cards">
    <div className="card products">
        <p className="value">{totalProducts}</p>
        <p className="label">Products</p>
    </div>

    <div className="card categories">
        <p className="value">{totalCategories}</p>
        <p className="label">Categories</p>
    </div>

    <div className="card customers">
        <p className="value">{totalCustomers}</p>
        <p className="label">Customers</p>
    </div>

    {userRole === 'ADMIN' && (
        <div className="card users">
            <p className="value">{totalUsers}</p>
            <p className="label">Users</p>
        </div>
    )}

    <div className="card warning">
        <p className="value">{lowStockProducts.length}</p>
        <p className="label">Low Stock Products</p>
    </div>
</div>

                {/* ---------- DELIVERY STATUS ---------- */}
                <h3 className="section-title">Delivery Status</h3>
                <div className="delivery-cards">
                    <div className="delivery-card today">
                        <p className="value">{todayDelivery}</p>
                        <p className="label">Today</p>
                    </div>
                    <div className="delivery-card overdue">
                        <p className="value">{overdueDelivery}</p>
                        <p className="label">Overdue</p>
                    </div>
                    <div className="delivery-card completed">
                        <p className="value">{completedDelivery}</p>
                        <p className="label">Completed</p>
                    </div>
                </div>

                {/* ---------- STOCK OVERVIEW ---------- */}
                <h3 className="section-title">Stock Overview</h3>
                <div className="stock-grid">
                    {/* Low Stock */}
                    <div className="stock-box">
                        <h4 className="sub-title">Low Stock Products</h4>
                        <div className="table-container">
                            <table className="stock-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Current Qty</th>
                                        <th>Minimum Qty</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {lowStockProducts.length ? lowStockProducts.map(item => (
                                        <tr key={item.id}>
                                            <td>{item.name}</td>
                                            <td>{item.availableStock}</td>
                                            <td>{item.reorderLevel}</td>
                                            <td className="status warning">Low</td>
                                        </tr>
                                    )) : <tr><td colSpan="4" className="empty-row">No Data</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Out of Stock */}
                    <div className="stock-box">
                        <h4 className="sub-title">Out of Stock Products</h4>
                        <div className="table-container">
                            <table className="stock-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Category</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {outOfStockProducts.length ? outOfStockProducts.map(item => (
                                        <tr key={item.id}>
                                            <td>{item.name}</td>
                                            <td>{item.category.name}</td>
                                            <td className="status danger">Out</td>
                                        </tr>
                                    )) : <tr><td colSpan="3" className="empty-row">No Data</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>


                {/* ---------- ANALYTICS ---------- */}
                <h3 className="section-title">Analytics</h3>
                <div className="chart-grid">

                    {/* Sales Chart */}
                    <div className="chart-box">
                        <div className="chart-header">
                            <h4 className="sub-title">Sales Report</h4>
                            <div className="chart-filters">
                                <select value={salesRange} onChange={e => setSalesRange(e.target.value)}>
                                    <option value="month">Monthly</option>
                                    <option value="year">Yearly</option>
                                </select>

                                {salesRange !== "year" && (
                                    <select value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))}>
                                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                                    </select>
                                )}
                            </div>
                        </div>

                        {saleTrend.length ? (
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={saleTrend}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                                    <XAxis dataKey={salesRange === "year" ? "year" : "month"} tick={{ fontSize: 12 }} />
                                    <YAxis domain={[0, 'dataMax + 5000']} />
                                    <Tooltip cursor={{ fill: 'rgba(0,0,0,0.1)' }} />
                                    <Bar dataKey="total" fill="url(#saleGradient)" radius={[8, 8, 0, 0]} />
                                    <defs>
                                        <linearGradient id="saleGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#203d59" stopOpacity={0.8} />
                                            <stop offset="100%" stopColor="#244767ff" stopOpacity={0.3} />
                                        </linearGradient>
                                    </defs>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : <p style={{ textAlign: "center" }}>No sales data</p>}
                    </div>


                    {/* Trending Products Chart */}

                    <div className="chart-box">
                        <div className="chart-header">
                            <h4 className="sub-title">Most Trending Products</h4>
                        </div>

                        {productTrend.length ? (
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={productTrend}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                                    <XAxis dataKey="productName" tick={{ fontSize: 12 }} />
                                    <YAxis />
                                    <Tooltip cursor={{ fill: 'rgba(0,0,0,0.1)' }} />
                                    <Bar dataKey="totalSold" fill="url(#trendGradient)" radius={[8, 8, 0, 0]} />
                                    <defs>
                                        <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#203d59" stopOpacity={0.8} />
                                            <stop offset="100%" stopColor="#244767ff" stopOpacity={0.3} />
                                        </linearGradient>
                                    </defs>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : <p style={{ textAlign: "center" }}>No trending products</p>}
                    </div>

                </div>

            </div>
        </div>
    );
};

export default Dashboard;
