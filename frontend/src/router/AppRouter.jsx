import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/User/Login/Login";
import MainLayout from "../layouts/MainLayout";
import ManageCategory from "../pages/Category/ManageCategory";
import ManageProduct from "../pages/Product/Manage/ManageProduct";
import ViewProduct from "../pages/Product/View/ViewProduct";
import ProductDetails from "../pages/Product/View/ProductDetails";
import ManagePurchases from "../pages/Purchase/Manage/ManagePurchases";
import ViewPurchases from "../pages/Purchase/View/ViewPurchases";
import ManageCustomer from "../pages/Customer/Manage/ManageCustomer";
import ViewCustomer from "../pages/Customer/View/ViewCustomer";
import ManageUser from "../pages/User/Manage/ManageUser";
import ViewUser from "../pages/User/View/ViewUser";
import ManageSale from "../pages/Sale/Manage/ManageSale";
import ViewSale from "../pages/Sale/View/ViewSale";
import AssignDelivery from "../pages/Delivery/Assign/AssignDelivery";
import ViewDelivery from "../pages/Delivery/View/ViewDelivery";
import ViewDeliveryDetails from "../pages/Delivery/View/ViewDeliveryDetails";
import DashBoard from "../pages/DashBoard/MainDashBoard.jsx/Dashboard";
import CashierDashboard from "../pages/DashBoard/CashierDashboard/CashierDashboard";
import CreateBill from "../pages/Sale/CreateBill/CreateBill";
import getUserInfo from "../utils/getUserInfo";
import DeliveryDashboard from "../pages/DashBoard/DeliveryDashboard/DeliveryDashboard";
import { useEffect, useState } from "react";
import DeliveredDeliveries from "../pages/Delivery/DeliveredDeliveries/DeliveredDeliveries";

const AppRouter = () => {

    const [user, setUser] = useState(null);

    useEffect(() => {
        const syncUser = () => {
            const user = localStorage.getItem("user");
            setUser(user ? JSON.parse(user) : null);
        };

        // Run initially
        syncUser();

        // Listen when user logs in/out
        window.addEventListener("storage", syncUser);

        return () => {
            window.removeEventListener("storage", syncUser);
        };
    }, []);

    return (
        <BrowserRouter>
            <Routes>

                <Route path='/' element={<Login />} />

                <Route path='/app' element={
                    localStorage.getItem("user") ? <MainLayout /> : <Navigate to="/" />
                } >
                    <Route index element={<Navigate to="dashboard" />} />
                    <Route path="dashboard" element={(() => {
                        {console.log('-----',user?.role);
                        }
                        return (user?.role === 'ADMIN' || user?.role === 'MANAGER')
                            ? <DashBoard />
                            : user?.role === 'CASHIER'
                                ? <CashierDashboard />
                                : <DeliveryDashboard />;
                    })
                        ()} />
                    <Route path="category" element={<ManageCategory />} />

                    <Route path="add-product" element={<ManageProduct key="add" />} />
                    <Route path="edit-product/:id" element={<ManageProduct key="update" />} />
                    <Route path="view-products" element={<ViewProduct />} />
                    <Route path="view-products/:id" element={<ProductDetails />} />

                    <Route path="add-purchase" element={<ManagePurchases />} />
                    <Route path="add-purchase/:id" element={<ManagePurchases />} />
                    <Route path="edit-purchase/:id" element={<ManagePurchases />} />
                    <Route path="view-purchase" element={<ViewPurchases />} />

                    <Route path="add-customer" element={<ManageCustomer />} />
                    <Route path="edit-customer/:id" element={<ManageCustomer />} />
                    <Route path="view-customer" element={<ViewCustomer />} />

                    <Route path="add-user" element={<ManageUser />} />
                    <Route path="edit-user/:id" element={<ManageUser />} />
                    <Route path="view-user" element={<ViewUser />} />

                    <Route path="add-sale" element={<ManageSale />} />
                    <Route path="add-sale/:id" element={<ManageSale />} />
                    <Route path="edit-sale/:id" element={<ManageSale />} />
                    <Route path="view-sale" element={<ViewSale />} />

                    <Route path="assign-delivery" element={<AssignDelivery />} />
                    <Route path="view-delivery" element={<ViewDelivery />} />
                    <Route path="view-delivery/:id" element={<ViewDeliveryDetails />} />
                    <Route path="view-delivered-delivery" element={<DeliveredDeliveries />} />

                    <Route path="edit-profile" element={<ManageUser />} />

                    <Route path="create-bill/:id" element={<CreateBill />} />

                </Route>
            </Routes>
        </BrowserRouter>
    );
};
export default AppRouter;
