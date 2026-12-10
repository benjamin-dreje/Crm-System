import toast from "react-hot-toast";

export function toastPromise(promise, messages, options) {
  const { dismissAfter, ...toastOptions } = options || {};
  const toastPromiseResult = toast.promise(promise, {
    loading: messages.loading,
    success: (data) => {
      const serverMessage =
        typeof data?.message === "string" ? data.message.trim() : "";

      if (serverMessage) return serverMessage;
      return typeof messages.success === "function"
        ? messages.success(data)
        : messages.success;
    },
    error: (error) =>
      typeof messages.error === "function"
        ? messages.error(error)
        : error?.message || messages.error || "Something went wrong",
  }, toastOptions);

  if (dismissAfter && toastOptions.id) {
    toastPromiseResult.then(
      () => window.setTimeout(() => toast.remove(toastOptions.id), dismissAfter),
      () => {},
    );
  }

  return toastPromiseResult;
}
