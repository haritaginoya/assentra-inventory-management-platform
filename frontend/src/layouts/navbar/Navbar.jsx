import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Navbar.css";
import { FaUser, FaEdit, FaSignOutAlt } from "react-icons/fa";
import getUserInfo from '../../utils/getUserInfo'
const NAVBAR_HEIGHT = 64;

const Navbar = () => {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null); // for nav dropdowns
  const userRole = getUserInfo().role;


  const closeAll = () => {
    setOpenDropdown(null);
    setMobileOpen(false);
  };

  const go = (path) => {
    closeAll();
    navigate(path, { replace: true });
  };

  const handleLogout = () => {
    const confirm = window.confirm("Are you sure you want to logout?");
    if (!confirm) return;
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  useEffect(() => {
    const onDocClick = (e) => {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target)) {
        closeAll();
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);


  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900 && mobileOpen) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [mobileOpen]);

  const toggleDropdown = (name) => {
    setOpenDropdown((prev) => (prev === name ? null : name));
  };

  const handleEdit = () => {
    navigate(`/app/edit-user/${getUserInfo().id}`, { replace: true });
  };

  return (
    <nav className="navbar" ref={rootRef} style={{ height: NAVBAR_HEIGHT }}>
      <div className="nav-inner">
        <div className="nav-left">
          <div className="logo" onClick={() => go("/")}>Assentra</div>
        </div>

        <div className="nav-right">
          <button
            className="mobile-toggle"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((s) => !s)}
          >
            ☰
          </button>

          <ul className={`nav-links ${mobileOpen ? "open" : ""}`}>
            {/* DASHBOARD */}
            <li className="nav-item">
              <button className="nav-link" onClick={() => go("/")}>
                Dashboard
              </button>
            </li>

            {(userRole == 'ADMIN' || userRole == 'MANAGER') &&
              <>

                {/* CATEGORY */}
                <li className="nav-item">
                  <button className="nav-link" onClick={() => go("/app/category")}>
                    Category
                  </button>
                </li>

                {/* PRODUCT */}
                <li className="nav-item">
                  <button
                    className="nav-link has-sub"
                    onClick={() => toggleDropdown("product")}
                    aria-expanded={openDropdown === "product"}
                  >
                    Product
                  </button>
                  <ul className={`dropdown-menu ${openDropdown === "product" ? "active" : ""}`}>
                    <li><button onClick={() => go("/app/add-product")}>Add Product</button></li>
                    <li><button onClick={() => go("/app/view-products")}>View Products</button></li>
                  </ul>
                </li>

                {/* PURCHASE */}
                <li className="nav-item">
                  <button
                    className="nav-link has-sub"
                    onClick={() => toggleDropdown("purchase")}
                    aria-expanded={openDropdown === "purchase"}
                  >
                    Purchase
                  </button>
                  <ul className={`dropdown-menu ${openDropdown === "purchase" ? "active" : ""}`}>
                    <li><button onClick={() => go("/app/add-purchase")}>Add Purchase</button></li>
                    <li><button onClick={() => go("/app/view-purchase")}>View Purchases</button></li>
                  </ul>
                </li>
              </>
            }
            {/* SALE */}
            {(userRole != 'DELIVERY_PERSON') &&
              <li className="nav-item">
                <button
                  className="nav-link has-sub"
                  onClick={() => toggleDropdown("sale")}
                  aria-expanded={openDropdown === "sale"}
                >
                  Sale
                </button>
                <ul className={`dropdown-menu ${openDropdown === "sale" ? "active" : ""}`}>
                  {(userRole == 'ADMIN' || userRole == 'CASHIER') && <li><button onClick={() => go("/app/add-sale")}>Add Sale</button></li>}
                  <li><button onClick={() => go("/app/view-sale")}>View Sales</button></li>
                </ul>
              </li>
            }
            {/* CUSTOMER */}
            {(userRole != 'DELIVERY_PERSON') &&
              <li className="nav-item">
                <button
                  className="nav-link has-sub"
                  onClick={() => toggleDropdown("customer")}
                  aria-expanded={openDropdown === "customer"}
                >
                  Customer
                </button>
                <ul className={`dropdown-menu ${openDropdown === "customer" ? "active" : ""}`}>
                  {(userRole == 'ADMIN' || userRole == 'CASHIER') && <li><button onClick={() => go("/app/add-customer")}>Add Customer</button></li>}
                  <li><button onClick={() => go("/app/view-customer")}>View Customers</button></li>
                </ul>
              </li>
            }
            {/* USER */}
            {(userRole == 'ADMIN') &&
              <li className="nav-item">
                <button
                  className="nav-link has-sub"
                  onClick={() => toggleDropdown("user")}
                  aria-expanded={openDropdown === "user"}
                >
                  User
                </button>
                <ul className={`dropdown-menu ${openDropdown === "user" ? "active" : ""}`}>
                  <li><button onClick={() => go("/app/add-user")}>Add User</button></li>
                  <li><button onClick={() => go("/app/view-user")}>View Users</button></li>
                </ul>
              </li>
            }
            {/* DELIVERY */}

            {(userRole == 'ADMIN' || userRole == 'MANAGER') &&
              <li className="nav-item">
                <button
                  className="nav-link has-sub"
                  onClick={() => toggleDropdown("delivery")}
                  aria-expanded={openDropdown === "delivery"}
                >
                  Delivery
                </button>

                <ul className={`dropdown-menu ${openDropdown === "delivery" ? "active" : ""}`}>
                  <li><button onClick={() => go("/app/assign-delivery")}>Assign Delivery</button></li>
                  <li><button onClick={() => go("/app/view-delivery")}>Pending Delivery</button></li>
                  <li><button onClick={() => go("/app/view-delivered-delivery")}>Completed Delivery</button></li>
                </ul>

              </li>
            }

            {(userRole === 'DELIVERY_PERSON') &&
              <>
                <button
                  className="nav-link"
                  onClick={() => {
                    go("/app/view-delivery")
                  }}
                >
                  Pending Delivery
                </button>
                <button
                  className="nav-link"
                  onClick={() => {
                    go("/app/view-delivered-delivery")
                  }}
                >
                  Completed Delivery
                </button>

              </>

            }

            {/* USER AVATAR LOGOUT */}




            <li className="nav-item user-avatar">
              <button
                className="nav-link user-icon-btn"
                onClick={() => toggleDropdown("userProfile")}
                aria-expanded={openDropdown === "userProfile"}
              >
                <FaUser />
              </button>

              <div
                className={`user-dropdown ${openDropdown === "userProfile" ? "active" : ""
                  }`}
              >
                <div className="user-info">
                  <h4>{getUserInfo().username}</h4>
                  <p>{getUserInfo().role}</p>
                </div>

                {(userRole == 'ADMIN') && <div className="dropdown-item" onClick={handleEdit}>
                  <FaEdit /> Edit Profile
                </div>
                }
                <div className="dropdown-item logout" onClick={handleLogout}>
                  <FaSignOutAlt /> Logout
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
