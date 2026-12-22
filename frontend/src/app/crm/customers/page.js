"use client";

import "./customers.css";
import { useState } from "react";
import { useCustomers } from "../../../hook/useCustomers";
import CardCustomers from "../component/cardcustomers/CardCustomers";
import TableCustomers from "../component/cardTable/cardTable";
import Loading from "../component/loading/loading";
import toast from "react-hot-toast";

export default function CustomersPage() {
  const {
    customers,
    isLoadingCustomers,
    createCustomer,
    isCreating,
    deleteCustomer,
  } = useCustomers();

  // States
  const [button, setButton] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const customerStatuses = [
    { value: "lead", label: "Lead" },
    { value: "in_progress", label: "In Progress" },
    { value: "closed_won", label: "Closed Won" },
    { value: "pending", label: "Pending" },
    { value: "rejected", label: "Rejected" },
  ];

  const [customer, setCustomer] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    idNumber: "",
    address: {
      city: "",
      street: "",
      houseNumber: "",
      apartment: "",
      entrance: "",
    },
  });

  // פונקציות עזר להצגת הודעות ואיפוסן אוטומטית
  const filteredCustomers = customers?.filter((cust) => {
    const matchesStatus =
      selectedStatus === "all" ||
      (cust.status ?? "lead").toLowerCase() === selectedStatus;
    const searchValue = search.toLowerCase();
    const matchesSearch =
      cust.firstName?.toLowerCase().includes(searchValue) ||
      cust.lastName?.toLowerCase().includes(searchValue) ||
      cust.email?.toLowerCase().includes(searchValue) ||
      cust.phone?.includes(searchValue) ||
      cust.idNumber?.includes(searchValue);

    return matchesStatus && matchesSearch;
  });

  if (isLoadingCustomers) {
    return <Loading />;
  }

  // הוספת לקוח
  const handleCreateCustomer = async () => {
    try {
      if (!customer.firstName?.trim() || !customer.lastName?.trim()) {
        toast.error("First Name and Last Name are required.");
        return;
      }

      if (
        !customer.email?.trim() ||
        !/^\S+@\S+\.\S+$/.test(customer.email.trim())
      ) {
        toast.error(
          "Invalid email address. Please enter a valid email (e.g. example@gmail.com).",
        );
        return;
      }

      if (!/^\d{9}$/.test(customer.idNumber?.trim() || "")) {
        toast.error("ID Number must contain exactly 9 digits.");
        return;
      }

      if (!/^\d{10}$/.test(customer.phone?.trim() || "")) {
        toast.error("Phone must contain exactly 10 digits.");
        return;
      }

      await createCustomer(customer);

      // איפוס הטופס
      setCustomer({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        idNumber: "",
        address: {
          city: "",
          street: "",
          houseNumber: "",
          apartment: "",
          entrance: "",
        },
      });

      // סגירת הטופס לאחר שנייה וחצי
      setTimeout(() => {
        setButton(false);
      }, 1500);
    } catch {
      // The mutation hook reports failures with a toast.
    }
  };

  // מחיקת לקוח
  const handleDeleteButton = async (id) => {
    try {
      await deleteCustomer(id);
    } catch {
      // The mutation hook reports failures with a toast.
    }
  };

  const handelPreviousButton = () => {
    console.log("Previous was clicked");
  };

  const handelNextButton = () => {
    console.log("next was clicked");
  };
  // ---------------------------------------------------------------------------
  // 1. מסך טופס הוספת לקוח
  // ---------------------------------------------------------------------------
  if (button) {
    return (
      <div className="add-customer-form">
        {/* הודעות הצלחה ושגיאה בתוך הטופס */}
        <h2>Add New Customer</h2>

        <div className="form-container">
          {/* פרטים אישיים */}
          <div className="form-section">
            <div className="customer-form-field">
              <label htmlFor="new-customer-first-name">
                First Name <span className="required-indicator">*</span>
              </label>
              <input
                id="new-customer-first-name"
                placeholder="First Name"
                value={customer.firstName}
                required
                onChange={(e) =>
                  setCustomer({ ...customer, firstName: e.target.value })
                }
              />
            </div>
            <div className="customer-form-field">
              <label htmlFor="new-customer-last-name">
                Last Name <span className="required-indicator">*</span>
              </label>
              <input
                id="new-customer-last-name"
                placeholder="Last Name"
                value={customer.lastName}
                required
                onChange={(e) =>
                  setCustomer({ ...customer, lastName: e.target.value })
                }
              />
            </div>
            <div className="customer-form-field">
              <label htmlFor="new-customer-email">
                Email <span className="required-indicator">*</span>
              </label>
              <input
                id="new-customer-email"
                type="email"
                placeholder="Email"
                value={customer.email}
                required
                onChange={(e) =>
                  setCustomer({ ...customer, email: e.target.value })
                }
              />
            </div>
            <div className="customer-form-field">
              <label htmlFor="new-customer-phone">
                Phone <span className="required-indicator">*</span>
              </label>
              <input
                id="new-customer-phone"
                placeholder="Phone"
                value={customer.phone}
                required
                onChange={(e) =>
                  setCustomer({ ...customer, phone: e.target.value })
                }
              />
            </div>
            <div className="customer-form-field">
              <label htmlFor="new-customer-id-number">
                ID Number <span className="required-indicator">*</span>
              </label>
              <input
                id="new-customer-id-number"
                placeholder="ID Number"
                value={customer.idNumber}
                required
                onChange={(e) =>
                  setCustomer({ ...customer, idNumber: e.target.value })
                }
              />
            </div>
          </div>

          {/* כתובת */}
          <div className="address-section-two">
            <input
              placeholder="City"
              value={customer.address.city}
              onChange={(e) =>
                setCustomer({
                  ...customer,
                  address: { ...customer.address, city: e.target.value },
                })
              }
            />
            <input
              placeholder="Street"
              value={customer.address.street}
              onChange={(e) =>
                setCustomer({
                  ...customer,
                  address: { ...customer.address, street: e.target.value },
                })
              }
            />
            <input
              placeholder="House Number"
              value={customer.address.houseNumber}
              onChange={(e) =>
                setCustomer({
                  ...customer,
                  address: { ...customer.address, houseNumber: e.target.value },
                })
              }
            />
            <input
              placeholder="Apartment"
              value={customer.address.apartment}
              onChange={(e) =>
                setCustomer({
                  ...customer,
                  address: { ...customer.address, apartment: e.target.value },
                })
              }
            />
            <input
              placeholder="Entrance"
              value={customer.address.entrance}
              onChange={(e) =>
                setCustomer({
                  ...customer,
                  address: { ...customer.address, entrance: e.target.value },
                })
              }
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            className="btn-save"
            onClick={handleCreateCustomer}
            disabled={isCreating}
          >
            {isCreating ? "Saving..." : "Save Customer"}
          </button>

          <button className="btn-back" onClick={() => setButton(false)}>
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. מסך רשימת הלקוחות הראשית
  // ---------------------------------------------------------------------------
  return (
    <div className="customers-page">
      {/* הודעות הצלחה ושגיאה בראש העמוד */}
      <div className="page-header">
        <div>
          <h1 className="crm-page-title">Customers Management</h1>
          <p className="crm-page-subtitle">View, add and manage customers.</p>
        </div>

        <button className="btn-add" onClick={() => setButton(true)}>
          + Add Customer
        </button>
      </div>

      {/* חיפוש */}
      <div className="search-container">
        <i className="fa-solid fa-magnifying-glass search-icon"></i>
        <input
          type="text"
          placeholder="Search by name, email or phone number..."
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="filterAndGroup">
        <div
          className="customer-status-filters"
          aria-label="Filter customers by status"
        >
          <button
            type="button"
            className={`customer-status-filter${selectedStatus === "all" ? " active" : ""}`}
            aria-pressed={selectedStatus === "all"}
            onClick={() => setSelectedStatus("all")}
          >
            All <span>{customers.length}</span>
          </button>
          {customerStatuses.map(({ value, label }) => {
            const count = customers.filter(
              (cust) => (cust.status ?? "lead").toLowerCase() === value,
            ).length;

            return (
              <button
                type="button"
                className={`customer-status-filter${selectedStatus === value ? " active" : ""}`}
                aria-pressed={selectedStatus === value}
                key={value}
                onClick={() => setSelectedStatus(value)}
              >
                {label} <span>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="buttonNextAndAfter">
          <div className="buttonContainerBA">
            <button onClick={handelPreviousButton}>Previous </button>
            <button onClick={handelNextButton}>next</button>
          </div>

          <div className="displayPageForUser">
            <h4>1</h4>
            <p>-</p>
            <p>10</p>
          </div>
        </div>
      </div>

      {/* כרטיסיות */}
      <div className="customers-cards">
        {filteredCustomers?.map((cust) => (
          <CardCustomers
            customer={cust}
            handleDeleteButton={handleDeleteButton}
            key={cust._id}
          />
        ))}
      </div>

      {/* טבלה */}
      <div className="table-container">
        <table className="customers-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers?.map((cust) => (
              <TableCustomers
                customer={cust}
                handleDeleteButton={handleDeleteButton}
                key={cust._id}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
