import React, { useEffect, useState } from "react";
import "./DeliveryDashboard.css";
import dashBoardApi from "../../../api/dashBoardApi";
import getUserInfo from "../../../utils/getUserInfo";

const DeliveryDashboard = () => {

    const [totalDue, setTotalDue] = useState(0);
    const [totalPending, setTotalPending] = useState(0);
    const [todayPending, setTodayPending] = useState(0);
    const [totalCompleted, setTotalCompleted] = useState(0);
    const userId = getUserInfo().id


    useEffect(() => {
        const fetchData = async () => {

            const [countTotalPending, countTotalCompleted, countTodayPending, countDue] = await Promise.all([
                dashBoardApi.getTotalPendingDeliveryByUser(userId),
                dashBoardApi.getTotalCompletedDeliveryByUser(userId),
                dashBoardApi.getTodayPendingDeliveryByUser(userId),
                dashBoardApi.getDueDeliveryByUser(userId),

            ]);

            console.log(countTotalCompleted.data.data);
            

            if (countTotalPending.data.status === 'success') setTotalPending(countTotalPending.data.data);
            if (countTotalCompleted.data.status === 'success') setTotalCompleted(countTotalCompleted.data.data);
            if (countTodayPending.data.status === 'success') setTodayPending(countTodayPending.data.data);
            if (countDue.data.status === 'success') setTotalDue(countDue.data.data);
        };

        fetchData();
    }, []);

    return (
        <div className="dashboard-scroll">
            <div className="dashboard-container">

                <h2 className="dashboard-title">Delivery Dashboard</h2>

                {/* ---------- TOP CARDS ---------- */}
                <div className="dashboard-cards">
                    <div className="card total due">
                        <p className="value">{totalDue}</p>
                        <p className="label">Due</p>
                    </div>
                    <div className="card today pending">
                        <p className="value">{todayPending}</p>
                        <p className="label">Today Pending</p>
                    </div>
                    <div className="card total pending">
                        <p className="value">{totalPending}</p>
                        <p className="label">Total Pending </p>
                    </div>
                    <div className="card total completed">
                        <p className="value">{totalCompleted}</p>
                        <p className="label">Total Completed</p>
                    </div>

                </div>
            </div>
        </div>
    );
};


export default DeliveryDashboard
