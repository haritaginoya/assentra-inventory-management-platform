import React, { useEffect, useState } from "react";
import "./CashierDashboard.css";
import dashBoardApi from "../../../api/dashBoardApi";
import getUserInfo from "../../../utils/getUserInfo";

const CashierDashboard = () => {

    const [totalSales, setTotalSales] = useState(0);
    const [todaySales, setTodaySales] = useState(0);
    const [totalCustomers, setTotalCustomers] = useState(0);
    const [todayCustomers, setTodayCustomers] = useState(0);
    const userId = getUserInfo().id


    useEffect(() => {
        const fetchData = async () => {

            const [countTotalSales, countTodaySales, countTotalCustomer, countTodayCustomer] = await Promise.all([

                dashBoardApi.getTotalSale(userId),
                dashBoardApi.getTodaySale(userId),
                dashBoardApi.getTotalCustomer(userId),
                dashBoardApi.getTodayCustomer(userId),

            ]);

            if (countTotalSales.data.status === 'success') setTotalSales(countTotalSales.data.data);
            if (countTodaySales.data.status === 'success') setTodaySales(countTodaySales.data.data);
            if (countTotalCustomer.data.status === 'success') setTotalCustomers(countTotalCustomer.data.data);
            if (countTodayCustomer.data.status === 'success') setTodayCustomers(countTodayCustomer.data.data);
        };

        fetchData();
    }, []);

    return (
        <div className="dashboard-scroll">
            <div className="dashboard-container">

                <h2 className="dashboard-title">Dashboard</h2>

                {/* ---------- TOP CARDS ---------- */}
                <div className="dashboard-cards">
                    <div className="card today sale">
                        <p className="value">{todaySales}</p>
                        <p className="label">Today Sale</p>
                    </div>
                    <div className="card today customer">
                        <p className="value">{todayCustomers}</p>
                        <p className="label">Today Customer</p>
                    </div>
                    <div className="card total sale">
                        <p className="value">{totalSales}</p>
                        <p className="label">Total Sales</p>
                    </div>
                    <div className="card total customer">
                        <p className="value">{totalCustomers}</p>
                        <p className="label">Total Customers</p>
                    </div>

                </div>
            </div>
        </div>
    );
};


export default CashierDashboard
