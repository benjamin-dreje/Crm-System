import mongoose from "mongoose";
import { Customer } from "../model/customersModel.js";
import { Meeting } from "../model/meetingsModel.js";

// Allowed meeting statuses
const meetingStatuses = ["scheduled", "completed", "cancelled", "no_show"];

// Fields that can be updated
const allowedFields = ["subject", "notes", "date", "status"];

// Fields to populate
const populateFields = [
  { path: "customer", select: "firstName lastName email phone" },
  { path: "createdBy", select: "name email role" },
];

// CREATE MEETING
export const createMeeting = async (req, res) => {
  try {
    // Check user permissions
    if (req.user.role !== "admin" && req.user.role !== "employee") {
      return res.status(403).json({
        message: "Forbidden",
      });
    }

    // Check employee ID
    if (
      req.user.role === "employee" &&
      !/^[a-f\d]{24}$/i.test(req.user.userId)
    ) {
      return res.status(401).json({
        message: "Invalid authenticated user",
      });
    }

    // Check request body
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        message: "Meeting details are required",
      });
    }

    // Get data from request
    const customer = req.body.customer;
    const subject = req.body.subject;
    const notes = req.body.notes ?? "";
    const date = req.body.date;
    const status = req.body.status ?? "scheduled";

    // User cannot choose createdBy
    if (Object.hasOwn(req.body, "createdBy")) {
      return res.status(400).json({
        message: "createdBy is assigned automatically",
      });
    }

    // Check customer ID
    if (
      typeof customer !== "string" ||
      !mongoose.Types.ObjectId.isValid(customer)
    ) {
      return res.status(400).json({
        message: "Invalid customer ID",
      });
    }

    // Check subject
    if (typeof subject !== "string" || !subject.trim()) {
      return res.status(400).json({
        message: "Subject is required",
      });
    }

    // Check notes
    if (typeof notes !== "string") {
      return res.status(400).json({
        message: "Notes must be a string",
      });
    }

    // Check date
    const meetingDate = new Date(date);

    if (
      (typeof date !== "string" && !(date instanceof Date)) ||
      isNaN(meetingDate.getTime())
    ) {
      return res.status(400).json({
        message: "Invalid meeting date",
      });
    }

    // Check status
    if (!meetingStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid meeting status",
      });
    }

    // Check if customer exists
    const customerExists = await Customer.findById(customer);

    if (!customerExists) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    // Check authenticated user ID
    if (!mongoose.Types.ObjectId.isValid(req.user.userId)) {
      return res.status(401).json({
        message: "Invalid authenticated user",
      });
    }

    // Create meeting
    const meeting = new Meeting({
      customer,
      subject: subject.trim(),
      notes: notes.trim(),
      date: meetingDate,
      status,
      createdBy: req.user.userId,
    });

    await meeting.save();

    await meeting.populate(populateFields);

    return res.status(201).json({
      message: "Meeting created successfully",
      meeting,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// GET ALL MEETINGS
export const getMeetings = async (req, res) => {
  try {
    // Check user permissions
    if (req.user.role !== "admin" && req.user.role !== "employee") {
      return res.status(403).json({
        message: "Forbidden",
      });
    }

    // Optionally show only meetings created by the authenticated user.
    const filter = {};
    if (req.query.mine === "true") {
      if (!mongoose.Types.ObjectId.isValid(req.user.userId)) {
        return res.status(401).json({
          message: "Invalid authenticated user",
        });
      }

      filter.createdBy = req.user.userId;
    }

    const meetings = await Meeting.find(filter)
      .populate(populateFields)
      .sort({ date: 1 });

    return res.status(200).json({
      meetings,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// GET MEETING BY ID
export const getMeetingById = async (req, res) => {
  try {
    const id = req.params.id;

    // Check meeting ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid meeting ID",
      });
    }

    // Check user permissions
    if (req.user.role !== "admin" && req.user.role !== "employee") {
      return res.status(403).json({
        message: "Forbidden",
      });
    }

    // Get meeting
    const meeting = await Meeting.findById(id).populate(populateFields);

    if (!meeting) {
      return res.status(404).json({
        message: "Meeting not found",
      });
    }

    return res.status(200).json({
      meeting,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE MEETING
export const updateMeeting = async (req, res) => {
  try {
    const id = req.params.id;

    // Check meeting ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid meeting ID",
      });
    }

    // Check request body
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        message: "Meeting update details are required",
      });
    }

    // Check if there are fields to update
    const fields = Object.keys(req.body);

    if (fields.length === 0) {
      return res.status(400).json({
        message: "No update data provided",
      });
    }

    // Check if all fields are allowed
    for (let i = 0; i < fields.length; i++) {
      if (!allowedFields.includes(fields[i])) {
        return res.status(400).json({
          message: "Invalid update field",
        });
      }
    }

    // Check user permissions
    if (req.user.role !== "admin" && req.user.role !== "employee") {
      return res.status(403).json({
        message: "Forbidden",
      });
    }

    // Find meeting
    const meeting = await Meeting.findById(id);

    if (!meeting) {
      return res.status(404).json({
        message: "Meeting not found",
      });
    }

    // Update subject
    if (req.body.subject !== undefined) {
      if (typeof req.body.subject !== "string" || !req.body.subject.trim()) {
        return res.status(400).json({
          message: "Invalid subject",
        });
      }

      meeting.subject = req.body.subject.trim();
    }

    // Update notes
    if (req.body.notes !== undefined) {
      if (typeof req.body.notes !== "string") {
        return res.status(400).json({
          message: "Notes must be a string",
        });
      }

      meeting.notes = req.body.notes.trim();
    }

    // Update date
    if (req.body.date !== undefined) {
      const newDate = new Date(req.body.date);

      if (
        (typeof req.body.date !== "string" &&
          !(req.body.date instanceof Date)) ||
        isNaN(newDate.getTime())
      ) {
        return res.status(400).json({
          message: "Invalid meeting date",
        });
      }

      meeting.date = newDate;
    }

    // Update status
    if (req.body.status !== undefined) {
      if (!meetingStatuses.includes(req.body.status)) {
        return res.status(400).json({
          message: "Invalid meeting status",
        });
      }

      meeting.status = req.body.status;
    }

    // Save changes
    await meeting.save();

    await meeting.populate(populateFields);

    return res.status(200).json({
      message: "Meeting updated successfully",
      meeting,
    });
  } catch (error) {
    if (
      error instanceof mongoose.Error.ValidationError ||
      error instanceof mongoose.Error.CastError
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: error.message,
    });
  }
};

// GET CUSTOMER MEETINGS
export const getCustomerMeetings = async (req, res) => {
  try {
    const customerId = req.params.customerId;

    // Check customer ID
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        message: "Invalid customer ID",
      });
    }

    // Check user permissions
    if (req.user.role !== "admin" && req.user.role !== "employee") {
      return res.status(403).json({
        message: "Forbidden",
      });
    }

    // Check if customer exists
    const customerExists = await Customer.findById(customerId);

    if (!customerExists) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    // Get all meetings for this customer
    const meetings = await Meeting.find({
      customer: customerId,
    })
      .populate(populateFields)
      .sort({ date: 1 });

    return res.status(200).json({
      meetings,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};
