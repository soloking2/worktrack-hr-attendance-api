import { prisma } from "../config/prisma.ts";

export interface AuditLog {
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  details?: string;
}

export const createAuditLog = async (data: AuditLog) => {
  await prisma.auditLog.create({
    data: {
      user: {
        connect: { id: data.userId },
      },
      action: data.action,
      entity: data.entity,
      entityId: data.entityId,
      details: JSON.stringify(data.details),
    },
  });
};
