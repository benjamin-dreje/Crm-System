import { fetchWithAuth } from "./apiFetch";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const readResponse = async (res, fallbackMessage) => {
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      "The meetings API returned a non-JSON response. Make sure the backend is running with the meetings routes enabled.",
    );
  }

  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error("The meetings API returned invalid JSON.");
  }

  if (!res.ok) throw new Error(data.message || data.error || fallbackMessage);
  return data;
};

export const meetingsApi = {
  getAll: async ({ mineOnly = false } = {}) => {
    const query = mineOnly ? "?mine=true" : "";
    const res = await fetchWithAuth(`${BASE_URL}/meetings${query}`, {
      credentials: "include",
    });
    return readResponse(res, "Failed to fetch meetings");
  },

  getById: async (id) => {
    const res = await fetchWithAuth(`${BASE_URL}/meetings/${id}`, {
      credentials: "include",
    });
    return readResponse(res, "Failed to fetch meeting");
  },

  getByCustomerId: async (customerId) => {
    const res = await fetchWithAuth(`${BASE_URL}/customers/${customerId}/meetings`, {
      credentials: "include",
    });
    return readResponse(res, "Failed to fetch customer meetings");
  },

  create: async (meetingData) => {
    const res = await fetchWithAuth(`${BASE_URL}/meetings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(meetingData),
      credentials: "include",
    });
    return readResponse(res, "Failed to create meeting");
  },

  update: async ({ id, meetingData }) => {
    const res = await fetchWithAuth(`${BASE_URL}/meetings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(meetingData),
      credentials: "include",
    });
    return readResponse(res, "Failed to update meeting");
  },
};
