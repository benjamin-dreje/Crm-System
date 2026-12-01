import mongoose from "mongoose";
import { Customer } from "../model/customersModel.js";
import { Meeting } from "../model/meetingsModel.js";

const meetingStatuses = ["scheduled", "completed", "cancelled", "no_show"];
const allowedUpdateFields = new Set(["subject", "notes", "date", "status"]);
const meetingPopulation = [
  { path: "customer", select: "firstName lastName email phone" },
  { path: "createdBy", select: "name email role" },
];

const isValidObjectId = (value) =>
  typeof value === "string" && /^[a-f\d]{24}$/i.test(value);

const getMeetingScope = (req, res) => {
  if (req.user?.role === "admin") return {};
  if (
    req.user?.role === "employee" &&
    isValidObjectId(req.user.userId)
  ) {
    return { createdBy: req.user.userId };
  }

  if (req.user?.role === "employee") {
    res.status(401).json({ message: "Invalid authenticated user" });
    return null;
  }
  res.status(403).json({ message: "Forbidden: Unsupported user role" });
  return null;
};

const parseDate = (value) => {
  if (typeof value !== "string" && !(value instanceof Date)) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const createMeeting = async (req, res) => {
  try {
    const scope = getMeetingScope(req, res);
    if (!scope) return;
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "Meeting details are required" });
    }
    const { customer, subject, notes = "", date, status = "scheduled" } =
      req.body;

    if (Object.hasOwn(req.body, "createdBy")) {
      return res.status(400).json({ message: "createdBy is assigned automatically" });
    }

    if (!isValidObjectId(customer)) {
      return res.status(400).json({ message: "A valid customer ID is required" });
    }
    if (typeof subject !== "string" || !subject.trim()) {
      return res.status(400).json({ message: "Subject is required" });
    }
    if (typeof notes !== "string") {
      return res.status(400).json({ message: "Notes must be a string" });
    }
    const meetingDate = parseDate(date);
    if (!meetingDate) {
      return res.status(400).json({ message: "A valid meeting date is required" });
    }
    if (!meetingStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid meeting status" });
    }

    const customerExists = await Customer.exists({ _id: customer });
    if (!customerExists) {
      return res.status(404).json({ message: "Customer not found" });
    }
    if (!mongoose.Types.ObjectId.isValid(req.user.userId)) {
      return res.status(401).json({ message: "Invalid authenticated user" });
    }

    const meeting = await Meeting.create({
      customer,
      subject: subject.trim(),
      notes: notes.trim(),
      date: meetingDate,
      status,
      createdBy: req.user.userId,
    });
    await meeting.populate(meetingPopulation);

    return res.status(201).json({ message: "Meeting created successfully", meeting });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMeetings = async (req, res) => {
  try {
    const scope = getMeetingScope(req, res);
    if (!scope) return;

    const meetings = await Meeting.find(scope)
      .populate(meetingPopulation)
      .sort({ date: 1 });

    return res.status(200).json({ meetings });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMeetingById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid meeting ID" });
    }

    const meeting = await Meeting.findById(id).populate(meetingPopulation);
    if (!meeting) {
      return res.status(404).json({ message: "Meeting not found" });
    }

    const scope = getMeetingScope(req, res);
    if (!scope) return;
    if (
      scope.createdBy &&
      meeting.createdBy?._id.toString() !== req.user.userId
    ) {
      return res.status(403).json({ message: "Forbidden: Meeting access denied" });
    }

    return res.status(200).json({ meeting });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid meeting ID" });
    }
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "Meeting update details are required" });
    }

    const updateFields = Object.keys(req.body);
    if (
      updateFields.length === 0 ||
      updateFields.some((field) => !allowedUpdateFields.has(field))
    ) {
      return res.status(400).json({ message: "Only subject, notes, date, and status may be updated" });
    }

    const scope = getMeetingScope(req, res);
    if (!scope) return;
    const meeting = await Meeting.findById(id);
    if (!meeting) {
      return res.status(404).json({ message: "Meeting not found" });
    }
    if (
      scope.createdBy &&
      meeting.createdBy.toString() !== req.user.userId
    ) {
      return res.status(403).json({ message: "Forbidden: Meeting update denied" });
    }

    if (
      Object.hasOwn(req.body, "subject") &&
      (typeof req.body.subject !== "string" || !req.body.subject.trim())
    ) {
      return res.status(400).json({ message: "Subject cannot be empty" });
    }
    if (Object.hasOwn(req.body, "notes") && typeof req.body.notes !== "string") {
      return res.status(400).json({ message: "Notes must be a string" });
    }
    if (Object.hasOwn(req.body, "date")) {
      const meetingDate = parseDate(req.body.date);
      if (!meetingDate) {
        return res.status(400).json({ message: "A valid meeting date is required" });
      }
      meeting.date = meetingDate;
    }
    if (
      Object.hasOwn(req.body, "status") &&
      !meetingStatuses.includes(req.body.status)
    ) {
      return res.status(400).json({ message: "Invalid meeting status" });
    }

    if (Object.hasOwn(req.body, "subject")) {
      meeting.subject = req.body.subject.trim();
    }
    if (Object.hasOwn(req.body, "notes")) {
      meeting.notes = req.body.notes.trim();
    }
    if (Object.hasOwn(req.body, "status")) {
      meeting.status = req.body.status;
    }

    await meeting.save();
    await meeting.populate(meetingPopulation);

    return res.status(200).json({ message: "Meeting updated successfully", meeting });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: error.message });
  }
};

export const getCustomerMeetings = async (req, res) => {
  try {
    const { customerId } = req.params;
    if (!isValidObjectId(customerId)) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }

    const customerExists = await Customer.exists({ _id: customerId });
    if (!customerExists) {
      return res.status(404).json({ message: "Customer not found" });
    }
    const scope = getMeetingScope(req, res);
    if (!scope) return;

    const meetings = await Meeting.find({ customer: customerId, ...scope })
      .populate(meetingPopulation)
      .sort({ date: 1 });

    return res.status(200).json({ meetings });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
