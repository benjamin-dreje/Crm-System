const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

let refreshPromise;

const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = fetch(`${BASE_URL}/users/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then((response) => response.ok)
      .finally(() => {
        refreshPromise = undefined;
      });
  }

  return refreshPromise;
};

export async function fetchWithAuth(url, options = {}) {
  const requestOptions = {
    ...options,
    credentials: options.credentials ?? "include",
  };
  const response = await fetch(url, requestOptions);

  if (response.status !== 401) {
    return response;
  }

  const refreshed = await refreshAccessToken();
  if (!refreshed) {
    return response;
  }

  return fetch(url, requestOptions);
}
