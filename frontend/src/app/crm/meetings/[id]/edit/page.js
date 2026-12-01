"use client";

import { useParams } from "next/navigation";
import Loading from "../../../component/loading/loading";
import { useMeeting } from "../../../../../hook/useMeetings";
import MeetingForm from "../../MeetingForm";
import "../../meetings.css";

export default function EditMeetingPage() {
  const { id } = useParams();
  const { meeting, isLoading, isError, error } = useMeeting(id);

  if (isLoading) return <Loading />;
  if (isError) {
    return (
      <div className="meetings-page">
        <p className="meeting-state meeting-state-error" role="alert">
          {error?.message || "Failed to load meeting."}
        </p>
      </div>
    );
  }
  if (!meeting) {
    return (
      <div className="meetings-page">
        <p className="meeting-state">Meeting not found.</p>
      </div>
    );
  }

  return <MeetingForm initialMeeting={meeting} />;
}
