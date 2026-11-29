import { relations } from "drizzle-orm";
import { users } from "./auth";
import { agencies } from "./agencies";
import { clients } from "./clients";
import { workerCvs } from "./workers";
import { bookingRequests } from "./bookings";
import { 
  recruitmentContracts, 
  dynamicTrainingStatuses, 
  orderTrackingEvents,
  contractDocuments,
  contractStatusHistory,
  contractCrmNotes
} from "./contracts";
import { systemAuditLogs } from "./audit";
import { notifications } from "./notifications";

// ==========================================
// DRIZZLE RELATIONS DEFINITIONS
// ==========================================

export const usersRelations = relations(users, ({ one, many }) => ({
  agency: one(agencies, {
    fields: [users.agencyId],
    references: [agencies.id],
  }),
  uploadedCvs: many(workerCvs, { relationName: "uploadedCvs" }),
  reviewedCvs: many(workerCvs, { relationName: "reviewedCvs" }),
  assignedBookings: many(bookingRequests),
  assignedContracts: many(recruitmentContracts),
  notifications: many(notifications),
  auditLogs: many(systemAuditLogs)
}));

export const agenciesRelations = relations(agencies, ({ many }) => ({
  users: many(users),
  cvs: many(workerCvs),
  trainingStatuses: many(dynamicTrainingStatuses)
}));

export const clientsRelations = relations(clients, ({ one, many }) => ({
  user: one(users, {
    fields: [clients.userId],
    references: [users.id],
  }),
  bookings: many(bookingRequests),
  contracts: many(recruitmentContracts)
}));

export const workerCvsRelations = relations(workerCvs, ({ one, many }) => ({
  agency: one(agencies, {
    fields: [workerCvs.agencyId],
    references: [agencies.id],
  }),
  uploadedBy: one(users, {
    fields: [workerCvs.uploadedByUserId],
    references: [users.id],
    relationName: "uploadedCvs"
  }),
  reviewedBy: one(users, {
    fields: [workerCvs.reviewedByUserId],
    references: [users.id],
    relationName: "reviewedCvs"
  }),
  bookings: many(bookingRequests),
  contract: one(recruitmentContracts) // العاملة لا ترتبط إلا بعقد واحد نشط
}));

export const bookingRequestsRelations = relations(bookingRequests, ({ one }) => ({
  client: one(clients, {
    fields: [bookingRequests.clientId],
    references: [clients.id],
  }),
  worker: one(workerCvs, {
    fields: [bookingRequests.workerCvId],
    references: [workerCvs.id],
  }),
  assignedEmployee: one(users, {
    fields: [bookingRequests.assignedEmployeeId],
    references: [users.id],
  }),
  contract: one(recruitmentContracts)
}));

export const dynamicTrainingStatusesRelations = relations(dynamicTrainingStatuses, ({ one, many }) => ({
  agency: one(agencies, {
    fields: [dynamicTrainingStatuses.agencyId],
    references: [agencies.id],
  }),
  contracts: many(recruitmentContracts)
}));

export const recruitmentContractsRelations = relations(recruitmentContracts, ({ one, many }) => ({
  client: one(clients, {
    fields: [recruitmentContracts.clientId],
    references: [clients.id],
  }),
  worker: one(workerCvs, {
    fields: [recruitmentContracts.workerCvId],
    references: [workerCvs.id],
  }),
  assignedEmployee: one(users, {
    fields: [recruitmentContracts.assignedEmployeeId],
    references: [users.id],
  }),
  trainingStatus: one(dynamicTrainingStatuses, {
    fields: [recruitmentContracts.trainingStatusId],
    references: [dynamicTrainingStatuses.id],
  }),
  bookingRequest: one(bookingRequests, {
    fields: [recruitmentContracts.bookingRequestId],
    references: [bookingRequests.id],
  }),
  trackingEvents: many(orderTrackingEvents),
  documents: many(contractDocuments),
  statusHistory: many(contractStatusHistory),
  crmNotes: many(contractCrmNotes)
}));

export const orderTrackingEventsRelations = relations(orderTrackingEvents, ({ one }) => ({
  contract: one(recruitmentContracts, {
    fields: [orderTrackingEvents.contractId],
    references: [recruitmentContracts.id],
  }),
  updatedBy: one(users, {
    fields: [orderTrackingEvents.updatedByUserId],
    references: [users.id],
  })
}));

export const contractDocumentsRelations = relations(contractDocuments, ({ one }) => ({
  contract: one(recruitmentContracts, {
    fields: [contractDocuments.contractId],
    references: [recruitmentContracts.id],
  }),
  uploadedBy: one(users, {
    fields: [contractDocuments.uploadedByUserId],
    references: [users.id],
  })
}));

export const contractStatusHistoryRelations = relations(contractStatusHistory, ({ one }) => ({
  contract: one(recruitmentContracts, {
    fields: [contractStatusHistory.contractId],
    references: [recruitmentContracts.id],
  }),
  changedBy: one(users, {
    fields: [contractStatusHistory.changedByUserId],
    references: [users.id],
  })
}));

export const contractCrmNotesRelations = relations(contractCrmNotes, ({ one }) => ({
  contract: one(recruitmentContracts, {
    fields: [contractCrmNotes.contractId],
    references: [recruitmentContracts.id],
  }),
  author: one(users, {
    fields: [contractCrmNotes.authorUserId],
    references: [users.id],
  })
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  })
}));
