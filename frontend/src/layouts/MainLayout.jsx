import React from 'react'
import Navbar from './navbar/navbar'
import { Outlet } from 'react-router-dom'

const MainLayout = () => {
    return (
        <>

            <div style={{ display: "flex", height: "100vh", flexDirection: "column", }}>

                {/* Left side navbar (20%) */}
                <div style={{ height: "8%", background: "#222" }}>
                    <Navbar />
                </div>

                {/* Right side content (80%) */}
                <div style={{ height: "92%", padding: "10px 0px 0px 0px", background: "#f5f6fa" }}>
                    <Outlet />
                </div>

            </div>
        </>
)
}

export default MainLayout
