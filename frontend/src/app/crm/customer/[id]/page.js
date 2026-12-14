"use client";

import { useEffect, useState } from "react";
import Loading from "../../component/loading/loading";
import { useParams } from "next/navigation";
import { useCustomers } from "../../../../hook/useCustomers";
import "./customer.css";
import TableActivity from "../../component/tableactivity/page";
import { useActivities } from "../../../../hook/useActivities";
import { useCustomerMeetings } from "../../../../hook/useMeetings";
import Link from "next/link";
import toast from "react-hot-toast";

const formatMeetingDate = (value) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value));

export default function CustomerPage() {
  const { id } = useParams();

  const { customer, isLoadingDetail, updateCustomer, isUpdating } =
    useCustomers(id);

  const { activities, count, addActivity, isAddingActivity } = useActivities(
    customer?._id,
  );
  const {
    meetings,
    isLoading: isLoadingMeetings,
    isError: isMeetingsError,
    error: meetingsError,
  } = useCustomerMeetings(customer?._id);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(null);
  const [currentTime, setCurrentTime] = useState(null);
  const [activeMobileSection, setActiveMobileSection] = useState("customer");

  // States חדשים לטיפול בהוספת Activity בלבד
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [activityForm, setActivityForm] = useState({
    statusAtTime: "in_progress",
    notes: "",
  });

  useEffect(() => {
    const updateTime = () => setCurrentTime(Date.now());
    const initialUpdate = window.setTimeout(updateTime, 0);
    const interval = window.setInterval(updateTime, 60_000);

    return () => {
      window.clearTimeout(initialUpdate);
      window.clearInterval(interval);
    };
  }, []);

  if (isLoadingDetail) return <Loading />;

  if (!customer) {
    return <div className="not-found">Customer not found</div>;
  }

  const nextMeeting = meetings
    .filter(
      (meeting) =>
        meeting.status === "scheduled" &&
        currentTime !== null &&
        new Date(meeting.date).getTime() > currentTime,
    )
    .sort((first, second) => new Date(first.date) - new Date(second.date))[0];
  const customerName =
    [customer.firstName, customer.lastName].filter(Boolean).join(" ") ||
    "Customer";
  const customerInitials =
    [customer.firstName, customer.lastName]
      .filter(Boolean)
      .map((name) => name[0])
      .join("")
      .toUpperCase() || "C";

  const handleEdit = () => {
    setActiveMobileSection("customer");
    setFormData({
      firstName: customer.firstName || "",
      lastName: customer.lastName || "",
      email: customer.email || "",
      phone: customer.phone || "",
      idNumber: customer.idNumber || "",
      address: {
        city: customer.address?.city || "",
        street: customer.address?.street || "",
        houseNumber: customer.address?.houseNumber || "",
        apartment: customer.address?.apartment || "",
        entrance: customer.address?.entrance || "",
      },
    });

    setIsEditing(true);
  };

  const hasChanges = () => {
    const originalData = {
      firstName: customer.firstName || "",
      lastName: customer.lastName || "",
      email: customer.email || "",
      phone: customer.phone || "",
      idNumber: customer.idNumber || "",
      address: {
        city: customer.address?.city || "",
        street: customer.address?.street || "",
        houseNumber: customer.address?.houseNumber || "",
        apartment: customer.address?.apartment || "",
        entrance: customer.address?.entrance || "",
      },
    };

    return JSON.stringify(formData) !== JSON.stringify(originalData);
  };

  const handleSave = async () => {
    // בדיקה האם בוצע שינוי
    if (!hasChanges()) {
      toast.error("No changes were made.");
      return;
    }

    if (formData.firstName.trim() === "" || formData.lastName.trim() === "") {
      toast.error("First Name and Last Name are required.");
      return;
    }
    if (formData.email.trim() === "" || !/\S+@\S+\.\S+/.test(formData.email)) {
      toast.error(
        "Invalid email address. Please enter a valid email (e.g. example@gmail.com).",
      );
      return;
    }
    if (!/^\d{9}$/.test(formData.idNumber.trim())) {
      toast.error("ID Number must contain exactly 9 digits.");
      return;
    }
    if (!/^\d{10}$/.test(formData.phone.trim())) {
      toast.error("Phone must contain exactly 10 digits.");
      return;
    }
    if (
      formData.idNumber.trim() === "" ||
      formData.idNumber.trim().length < 9
    ) {
      toast.error("ID Number is required.");
      return;
    }
    // if(formData.address.city.trim() === "" || formData.address.street.trim() === "" || formData.address.houseNumber.trim() === "") {
    //   setErrorMessage("City, Street and House Number are required.");
    //   return;
    // }

    try {
      await updateCustomer({
        id,
        customerData: formData,
      });

      setIsEditing(false);
    } catch {
      // The mutation hook reports failures with a toast.
    }
  };
  const handleChange = (field) => (e) => {
    setFormData((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleAddressChange = (field) => (e) => {
    setFormData((prev) => ({
      ...prev,
      address: {
        ...prev.address,
        [field]: e.target.value,
      },
    }));
  };

  const handleClickCancelform = () => {
    setIsEditing(false);
  };

  // פונקציית השליחה החדשה להוספת Activity
  const handleAddActivitySubmit = async (e) => {
    e.preventDefault();

    try {
      await addActivity({
        customerId: customer._id,
        activityData: {
          statusAtTime: activityForm.statusAtTime,
          notes: activityForm.notes,
        },
      });

      setShowAddActivity(false); // סגירת הטופס
      setActivityForm({ statusAtTime: "in_progress", notes: "" }); // איפוס הטופס
    } catch {
      // The mutation hook reports failures with a toast.
    }
  };

  return (
    <div className="customer-details">
      <div className="customer-details-header">
        <div>
          <h1 className="crm-page-title">Customer Details</h1>
          <p className="crm-page-subtitle">
            Manage customer information add activity , update and close deals
          </p>
        </div>
      </div>
      <nav className="customer-mobile-section-nav" aria-label="Customer sections">
        <button
          type="button"
          className={`customer-mobile-tab${activeMobileSection === "customer" ? " is-active" : ""}`}
          aria-pressed={activeMobileSection === "customer"}
          disabled={isEditing}
          onClick={() => setActiveMobileSection("customer")}
        >
          Customer
        </button>
        <button
          type="button"
          className={`customer-mobile-tab${activeMobileSection === "meetings" ? " is-active" : ""}`}
          aria-pressed={activeMobileSection === "meetings"}
          disabled={isEditing}
          onClick={() => setActiveMobileSection("meetings")}
        >
          Meetings
        </button>
        <button
          type="button"
          className={`customer-mobile-tab${activeMobileSection === "history" ? " is-active" : ""}`}
          aria-pressed={activeMobileSection === "history"}
          disabled={isEditing}
          onClick={() => setActiveMobileSection("history")}
        >
          History
        </button>
      </nav>
      <div className="customer-info-section">
        <div
          className={`customer-card-page customer-mobile-panel${activeMobileSection === "customer" ? " is-active" : ""}`}
        >
          <div className="customer-info-card-header">
            <div className="section-title">
              <h2>Customer Information</h2>
            </div>
            <div className="customer-info-card-actions">
              {isEditing ? (
                <>
                  <button
                    className="save-btn"
                    onClick={handleSave}
                    disabled={isUpdating}
                  >
                    {isUpdating ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    className="cancel-btn-form"
                    onClick={handleClickCancelform}
                    aria-label="Cancel editing"
                    title="Cancel editing"
                  >
                    X
                  </button>
                </>
              ) : (
                <button className="save-btn" onClick={handleEdit}>
                  Edit Customer
                </button>
              )}
            </div>
          </div>
          <div className="customer-profile-summary">
            <div className="customer-profile-avatar" aria-hidden="true">
              {customerInitials}
            </div>
            <div className="customer-profile-identity">
              <h3>{customerName}</h3>
              <p>{customer.email || customer.phone || "Customer profile"}</p>
            </div>
          </div>
          <div className="customer-info-wrapper">
            <div className="customer-info-item">
              <label>
                First Name
                {isEditing && <span className="required-indicator"> *</span>}
              </label>
              {isEditing ? (
                <input
                  value={formData.firstName}
                  required
                  onChange={handleChange("firstName")}
                />
              ) : (
                <span>{customer.firstName || "-"}</span>
              )}
            </div>

            <div className="customer-info-item">
              <label>
                Last Name
                {isEditing && <span className="required-indicator"> *</span>}
              </label>
              {isEditing ? (
                <input
                  value={formData.lastName}
                  required
                  onChange={handleChange("lastName")}
                />
              ) : (
                <span>{customer.lastName || "-"}</span>
              )}
            </div>

            <div className="customer-info-item">
              <label>
                Email
                {isEditing && <span className="required-indicator"> *</span>}
              </label>
              {isEditing ? (
                <input
                  value={formData.email}
                  required
                  onChange={handleChange("email")}
                />
              ) : (
                <span>{customer.email || "-"}</span>
              )}
            </div>

            <div className="customer-info-item">
              <label>
                Phone
                {isEditing && <span className="required-indicator"> *</span>}
              </label>
              {isEditing ? (
                <input
                  value={formData.phone}
                  required
                  onChange={handleChange("phone")}
                />
              ) : (
                <span>{customer.phone || "-"}</span>
              )}
            </div>

            <div className="customer-info-item">
              <label>
                ID Number
                {isEditing && <span className="required-indicator"> *</span>}
              </label>
              {isEditing ? (
                <input
                  value={formData.idNumber}
                  required
                  onChange={handleChange("idNumber")}
                />
              ) : (
                <span>{customer.idNumber || "-"}</span>
              )}
            </div>
          </div>
          <div className="address-section">
            <div className="section-title">
              <h2>Address</h2>
            </div>

            <div className="customer-info-wrapper">
              <div className="customer-info-item">
                <label>City</label>
                {isEditing ? (
                  <input
                    value={formData.address.city}
                    onChange={handleAddressChange("city")}
                  />
                ) : (
                  <span>{customer.address?.city || "-"}</span>
                )}
              </div>

              <div className="customer-info-item">
                <label>Street</label>
                {isEditing ? (
                  <input
                    value={formData.address.street}
                    onChange={handleAddressChange("street")}
                  />
                ) : (
                  <span>{customer.address?.street || "-"}</span>
                )}
              </div>

              <div className="customer-info-item">
                <label>House Number</label>
                {isEditing ? (
                  <input
                    value={formData.address.houseNumber}
                    onChange={handleAddressChange("houseNumber")}
                  />
                ) : (
                  <span>{customer.address?.houseNumber || "-"}</span>
                )}
              </div>

              <div className="customer-info-item">
                <label>Apartment</label>
                {isEditing ? (
                  <input
                    value={formData.address.apartment}
                    onChange={handleAddressChange("apartment")}
                  />
                ) : (
                  <span>{customer.address?.apartment || "-"}</span>
                )}
              </div>

              <div className="customer-info-item">
                <label>Entrance</label>
                {isEditing ? (
                  <input
                    value={formData.address.entrance}
                    onChange={handleAddressChange("entrance")}
                  />
                ) : (
                  <span>{customer.address?.entrance || "-"}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <section
          className={`customer-meetings-section customer-mobile-panel${activeMobileSection === "meetings" ? " is-active" : ""}`}
        >
          <div className="customer-meetings-header">
            <h2>Meetings</h2>
            <div className="customer-meeting-actions">
              <Link
                className="customer-meeting-create"
                href={`/crm/customer/${customer._id}/meetings/new`}
              >
                <span aria-hidden="true">+</span>
                Schedule Appointment
              </Link>
              <Link
                className="customer-meeting-view"
                href={`/crm/customer/${customer._id}/meetings`}
              >
                View All Meetings
              </Link>
            </div>
          </div>
          <div className="customer-next-meeting-area">
            {isLoadingMeetings || currentTime === null ? (
              <p className="customer-meetings-empty">
                Loading upcoming meetings...
              </p>
            ) : isMeetingsError ? (
              <p className="customer-meetings-empty customer-meetings-error">
                {meetingsError?.message || "Failed to load upcoming meetings."}
              </p>
            ) : nextMeeting ? (
              <div className="customer-next-meeting">
                <span className="customer-next-meeting-icon" aria-hidden="true">
                  <i className="fa-solid fa-calendar-days"></i>
                </span>
                <div className="customer-next-meeting-details">
                  <span className="customer-next-meeting-label">
                    Next Meeting:
                  </span>
                  <time dateTime={nextMeeting.date}>
                    {formatMeetingDate(nextMeeting.date)}
                  </time>
                  <p>
                    <span>Topic:</span> {nextMeeting.subject}
                  </p>
                  {nextMeeting.createdBy?.name && (
                    <div className="customer-meeting-creator">
                      <span
                        className="customer-meeting-avatar"
                        aria-hidden="true"
                      >
                        {nextMeeting.createdBy.name.charAt(0).toUpperCase()}
                      </span>
                      <span>{nextMeeting.createdBy.name}</span>
                      <span>|</span>
                      <span>{nextMeeting.createdBy.email}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="customer-meetings-empty">
                No upcoming meetings scheduled.
              </p>
            )}
          </div>
        </section>

        <div
          className={`customer-activities customer-mobile-panel${activeMobileSection === "history" ? " is-active" : ""}`}
        >
          <div className="header-activity">
            <div className="title-activity">
              <h2>Customer Activity</h2>
              <p className="total-activities">Total activities: {count || 0}</p>
            </div>
            <div className="add-activity-btn">
              <button
                className={showAddActivity ? "cancel-btn" : ""}
                onClick={() => setShowAddActivity((prev) => !prev)}
              >
                {showAddActivity ? "Cancel" : "+ Add Activity"}
              </button>
            </div>
          </div>

          {/* טופס הוספה שנפתח רק בלחיצה על הכפתור */}
          {showAddActivity && (
            <form
              onSubmit={handleAddActivitySubmit}
              className="add-activity-form"
            >
              <div className="form-group">
                <label>Status:</label>
                <select
                  value={activityForm.statusAtTime}
                  onChange={(e) =>
                    setActivityForm({
                      ...activityForm,
                      statusAtTime: e.target.value,
                    })
                  }
                >
                  <option value="lead">lead</option>
                  <option value="pending">pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="closed_won">Closed Won</option>
                  <option value="rejected">rejected</option>
                </select>
              </div>

              <div className="form-group">
                <label>Notes:</label>
                <input
                  type="text"
                  placeholder="Notes"
                  value={activityForm.notes}
                  onChange={(e) =>
                    setActivityForm({ ...activityForm, notes: e.target.value })
                  }
                />
              </div>

              <button
                type="submit"
                className="save-btn"
                disabled={isAddingActivity}
              >
                {isAddingActivity ? "Saving..." : "Save Activity"}
              </button>
            </form>
          )}

          <div className="table-container-two">
            <table className="activity-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Customer</th>
                  <th>Notes</th>
                  <th>performedBy</th>
                </tr>
              </thead>

              <tbody>
                {activities?.length > 0 ? (
                  activities.map((activity) => (
                    <TableActivity customer={activity} key={activity._id} />
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="empty-table">
                      No activities found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
