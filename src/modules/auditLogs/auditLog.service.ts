import { prisma } from "../../config/prisma.ts";
import { pagination } from "../../utils/pagination.ts";

export class AuditLogService {
  async getAll(query: { page?: string; pageSize?: string }) {
    const { skip, page, pageSize } = pagination(query.page, query.pageSize);
    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, email: true, id: true, role: true } },
        },
      }),
      prisma.auditLog.count(),
    ]);

    return {
      logs,
      page,
      limit: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    };
  }
}
