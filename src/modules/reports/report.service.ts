import { prisma } from "../../config/prisma.ts";
import dayjs from "dayjs";

export class ReportService {
  async getDailyReport(date: string) {
    const targetDate = dayjs(date).startOf("day").toDate();

    const records = await prisma.attendanceRecord.findMany({
      where: {
        date: targetDate,
      },
      include: {
        employee: {
          include: {
            department: {
              select: {
                name: true,
              },
            },
          },
        },
        shift: {
          select: { name: true },
        },
      },
      orderBy: {
        employee: {
          firstName: "asc",
        },
      },
    });

    const present = records.filter((r) => r.status === "PRESENT").length;
    const late = records.filter((r) => r.status === "LATE").length;
    const absent = records.filter((r) => r.status === "ABSENT").length;
    const half_day = records.filter((r) => r.status === "HALF_DAY").length;
    const onLeave = records.filter((r) => r.status === "ON_LEAVE").length;

    const summary = {
      date,
      totalRecords: records.length,
      present,
      late,
      absent,
      half_day,
      onLeave,
    };

    return {
      summary,
      records,
    };
  }

  async getMonthlyReport(month: string) {
    const startDate = dayjs(month + "-01")
      .startOf("month")
      .toDate();
    const endDate = dayjs(month + "-01")
      .endOf("month")
      .toDate();

    const records = await prisma.attendanceRecord.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        employee: {
          include: {
            department: {
              select: {
                name: true,
              },
            },
          },
        },
        shift: {
          select: { name: true },
        },
      },
      orderBy: [
        {
          employee: {
            firstName: "asc",
          },
        },
        {
          date: "asc",
        },
      ],
    });

    const employeeMap = new Map<string, any>();

    for (const record of records) {
      const key = record.employeeId;
      if (!employeeMap.has(key)) {
        employeeMap.set(key, {
          employee: {
            id: record.employee.id,
            employeeCode: record.employee.employeeCode,
            name: `${record.employee.firstName} ${record.employee.lastName}`,
            department: record.employee.department.name,
          },
          totalDays: 0,
          presentDays: 0,
          lateDays: 0,
          absentDays: 0,
          totalWorkingMinutes: 0,
          totalOverTimeMinutes: 0,
          totalLateMinutes: 0,
        });
      }
      const emp = employeeMap.get(key);
      emp.totalDays++;
      if (record.status === "PRESENT") emp.presentDays++;
      if (record.status === "LATE") {
        emp.lateDays++;
        emp.presentDays++;
      }
      if (record.status === "ABSENT") emp.absentDays++;
      emp.totalWorkingMinutes += record.workingMinutes;
      emp.totalOverTimeMinutes += record.overtimeMinutes;
      emp.totalLateMinutes += record.lateMinutes;
    }
    return {
      month,
      employees: Array.from(employeeMap.values()),
    };
  }

  async getDepartmentReport(
    departmentId: string,
    fromDate: string,
    toDate: string,
  ) {
    const records = await prisma.attendanceRecord.findMany({
      where: {
        date: {
          gte: dayjs(fromDate).startOf("day").toDate(),
          lte: dayjs(toDate).endOf("day").toDate(),
        },
        employee: {
          departmentId,
        },
      },
      include: {
        employee: {
          select: {
            employeeCode: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: [
        {
          employee: { firstName: "asc" },
        },
        {
          date: "asc",
        },
      ],
    });

    return {
        departmentId,
        fromDate,
        toDate,
        totalRecord: records.length,
        records
    }
  }
}
