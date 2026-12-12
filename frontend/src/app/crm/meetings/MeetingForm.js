"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { customersApi } from "../../../api/customersApi";
import { useCreateMeeting, useUpdateMeeting } from "../../../hook/useMeetings";
import { toastPromise } from "../../../utils/toast";
import toast from "react-hot-toast";

const getLocalDateParts = (dateValue) => {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return { date: "", time: "" };

  const pad = (value) => String(value).padStart(2, "0");
  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
};

const formatCustomerName = (customer) =>
  [customer?.firstName, customer?.lastName].filter(Boolean).join(" ");

export default function MeetingForm({
  customer: profileCustomer = null,
  initialMeeting = null,
}) {
  const router = useRouter();
  const [selectedCustomer, setSelectedCustomer] = useState(
    initialMeeting?.customer || profileCustomer,
  );
  const [identifier, setIdentifier] = useState("");
  const initialDate = initialMeeting
    ? getLocalDateParts(initialMeeting.date)
    : { date: "", time: "" };
  const [form, setForm] = useState({
    subject: initialMeeting?.subject || "",
    date: initialDate.date,
    time: initialDate.time,
    notes: initialMeeting?.notes || "",
    status: initialMeeting?.status || "scheduled",
  });
  const { createMeeting, isCreating } = useCreateMeeting();
  const { updateMeeting, isUpdating } = useUpdateMeeting();
  const isEditing = Boolean(initialMeeting);
  const customerIsFixed = Boolean(profileCustomer || initialMeeting);
  const isSaving = isCreating || isUpdating;

  const handleLookup = async () => {
    setSelectedCustomer(null);

    if (!/^\d+$/.test(identifier.trim())) {
      toast.error("Enter a phone number or ID number using digits only.");
      return;
    }

    try {
      const customer = await toastPromise(
        customersApi.lookup(identifier.trim()),
        {
          loading: "Finding customer...",
          success: "Customer found",
          error: "Failed to find customer",
        },
      );
      setSelectedCustomer(customer);
    } catch {
      // The lookup promise reports failures with a toast.
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedCustomer?._id) {
      toast.error("Find and select a valid customer before saving.");
      return;
    }

    const meetingDate = new Date(`${form.date}T${form.time}`);
    if (!form.date || !form.time || Number.isNaN(meetingDate.getTime())) {
      toast.error("Enter a valid meeting date and time.");
      return;
    }

    const meetingData = {
      subject: form.subject.trim(),
      date: meetingDate.toISOString(),
      notes: form.notes.trim(),
    };

    try {
      let response;
      if (isEditing) {
        response = await updateMeeting({
          id: initialMeeting._id,
          meetingData: { ...meetingData, status: form.status },
        });
      } else {
        response = await createMeeting({
          ...meetingData,
          customer: selectedCustomer._id,
        });
      }

      router.push(`/crm/meetings/${response.meeting._id}`);
    } catch {
      // The meeting mutation hook reports failures with a toast.
    }
  };

  return (
    <div className="meetings-page">
      <header className="meeting-page-header">
        <div>
          <h1 className="crm-page-title">
            {isEditing ? "Edit Meeting" : "Schedule a Meeting"}
          </h1>
          <p className="crm-page-subtitle">
            {isEditing
              ? "Update the meeting details and status."
              : "Add a meeting to the customer timeline."}
          </p>
        </div>
      </header>

      <form className="meeting-form-card" onSubmit={handleSubmit}>
        {!customerIsFixed && (
          <section className="meeting-customer-lookup">
            <label htmlFor="customer-identifier">Customer phone or ID number</label>
            <div className="meeting-lookup-controls">
              <input
                id="customer-identifier"
                inputMode="numeric"
                autoComplete="off"
                value={identifier}
                onChange={(event) => {
                  setIdentifier(event.target.value);
                  setSelectedCustomer(null);
                }}
                placeholder="Enter phone or Israeli ID"
              />
              <button
                type="button"
                className="meeting-secondary-button"
                onClick={handleLookup}
                disabled={!identifier.trim()}
              >
                Find Customer
              </button>
            </div>
          </section>
        )}

        <section className="meeting-selected-customer" aria-live="polite">
          <span className="meeting-field-label">
            Customer <span className="meeting-required-indicator">*</span>
          </span>
          {selectedCustomer ? (
            <div>
              <strong>{formatCustomerName(selectedCustomer) || "Customer"}</strong>
              <span>{selectedCustomer.email}</span>
              <span>{selectedCustomer.phone}</span>
            </div>
          ) : (
            <p>
              {customerIsFixed
                ? "Loading customer..."
                : "Find a customer to associate with this meeting."}
            </p>
          )}
        </section>

        <div className="meeting-form-grid">
          <label className="meeting-form-field">
            <span>
              Subject <span className="meeting-required-indicator">*</span>
            </span>
            <input
              required
              maxLength={200}
              value={form.subject}
              onChange={(event) =>
                setForm({ ...form, subject: event.target.value })
              }
              placeholder="Meeting subject"
            />
          </label>

          <label className="meeting-form-field">
            <span>
              Date <span className="meeting-required-indicator">*</span>
            </span>
            <input
              required
              type="date"
              lang="en-GB"
              value={form.date}
              onChange={(event) =>
                setForm({ ...form, date: event.target.value })
              }
            />
          </label>

          <label className="meeting-form-field">
            <span>
              Time <span className="meeting-required-indicator">*</span>
            </span>
            <input
              required
              type="time"
              value={form.time}
              onChange={(event) =>
                setForm({ ...form, time: event.target.value })
              }
            />
          </label>

          {isEditing && (
            <label className="meeting-form-field">
              <span>Status</span>
              <select
                value={form.status}
                onChange={(event) =>
                  setForm({ ...form, status: event.target.value })
                }
              >
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="no_show">No show</option>
              </select>
            </label>
          )}

          <label className="meeting-form-field meeting-notes-field">
            <span>Notes</span>
            <textarea
              rows="4"
              value={form.notes}
              onChange={(event) =>
                setForm({ ...form, notes: event.target.value })
              }
              placeholder="Optional notes"
            />
          </label>
        </div>

        <div className="meeting-form-actions">
          <button
            type="button"
            className="meeting-secondary-button"
            onClick={() =>
              router.push(
                initialMeeting
                  ? `/crm/meetings/${initialMeeting._id}`
                  : "/crm/meetings",
              )
            }
          >
            Cancel
          </button>
          <button
            type="submit"
            className="meeting-primary-button"
            disabled={isSaving || !selectedCustomer?._id}
          >
            {isSaving
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Meeting"}
          </button>
        </div>
      </form>
    </div>
  );
}
