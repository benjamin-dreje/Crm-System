import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { meetingsApi } from "../api/meetingsApi";
import { toastPromise } from "../utils/toast";

export function useMeetings({ mineOnly = false } = {}) {
  const query = useQuery({
    queryKey: ["meetings", mineOnly ? "mine" : "all"],
    queryFn: () => meetingsApi.getAll({ mineOnly }),
  });

  return {
    meetings: query.data?.meetings || [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useMeeting(id) {
  const query = useQuery({
    queryKey: ["meeting", id],
    queryFn: () => meetingsApi.getById(id),
    enabled: !!id,
  });

  return {
    meeting: query.data?.meeting,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useCustomerMeetings(customerId) {
  const query = useQuery({
    queryKey: ["customerMeetings", customerId],
    queryFn: () => meetingsApi.getByCustomerId(customerId),
    enabled: !!customerId,
  });

  return {
    meetings: query.data?.meetings || [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useCreateMeeting() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: meetingsApi.create,
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["meetings"] }),
        queryClient.invalidateQueries({ queryKey: ["customerMeetings"] }),
      ]);
      if (variables.customer) {
        await queryClient.invalidateQueries({
          queryKey: ["customerMeetings", variables.customer],
        });
      }
    },
  });

  const createMeeting = (meetingData) =>
    toastPromise(mutation.mutateAsync(meetingData), {
      loading: "Creating meeting...",
      success: "Meeting created successfully",
      error: "Failed to create meeting",
    });

  return {
    createMeeting,
    isCreating: mutation.isPending,
    error: mutation.error,
  };
}

export function useUpdateMeeting() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: meetingsApi.update,
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["meetings"] }),
        queryClient.invalidateQueries({
          queryKey: ["meeting", variables.id],
        }),
        queryClient.invalidateQueries({ queryKey: ["customerMeetings"] }),
      ]);
    },
  });

  const updateMeeting = (meetingData) =>
    toastPromise(mutation.mutateAsync(meetingData), {
      loading: "Updating meeting...",
      success: "Meeting updated successfully",
      error: "Failed to update meeting",
    });

  return {
    updateMeeting,
    isUpdating: mutation.isPending,
    error: mutation.error,
  };
}
