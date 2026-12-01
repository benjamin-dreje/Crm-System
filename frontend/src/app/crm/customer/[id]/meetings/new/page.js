"use client";

import { useParams } from "next/navigation";
import Loading from "../../../../component/loading/loading";
import { useCustomers } from "../../../../../../hook/useCustomers";
import MeetingForm from "../../../../meetings/MeetingForm";
import "../../../../meetings/meetings.css";

export default function CustomerNewMeetingPage() {
  const { id } = useParams();
  const { customer, isLoadingDetail, isErrorDetail } = useCustomers(id);

  if (isLoadingDetail) return <Loading />;
  if (isErrorDetail || !customer) {
    return (
      <div className="meetings-page">
        <p className="meeting-state meeting-state-error" role="alert">
          Customer not found or could not be loaded.
        </p>
      </div>
    );
  }

  return <MeetingForm customer={customer} />;
}
