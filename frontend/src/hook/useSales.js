import { useQuery } from "@tanstack/react-query";
import { salesApi } from "../api/salesApi";

export function useSales({ enabled = true } = {}) {
  // שליפת כל המכירות מהדאטה-בייס
  const salesQuery = useQuery({
    queryKey: ["sales"],
    queryFn: salesApi.getAll,
    enabled,
    refetchInterval: enabled ? 1000 * 60 : false,
  });

  return {
    sales: salesQuery.data,
    isLoadingSales: salesQuery.isLoading,
    isErrorSales: salesQuery.isError,
    error: salesQuery.error,
  };
}
