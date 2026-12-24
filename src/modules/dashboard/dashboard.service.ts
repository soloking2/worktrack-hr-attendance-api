import dayjs from "dayjs";
import { prisma } from "../../config/prisma.ts";

export class DashboardService {
  async getSummary() {
    const totalEmployees = await prisma.employee.count({
      where: { status: "ACTIVE" },
    });
    const totalDepartments = await prisma.department.count();

    //This month's stats
    const startOfMonth = dayjs().startOf("month").toDate();
    const endOfMonth = dayjs().endOf("month").toDate();

    const monthlyRecords = await prisma.attendanceRecord.findMany({
      where: { date: { gte: startOfMonth, lte: endOfMonth } },
    });

    const totalPresent = monthlyRecords.filter(
      (r) => r.status === "PRESENT" || r.status === "LATE",
    ).length;
    const totalLate = monthlyRecords.filter((r) => r.status === "LATE").length;
    const totalAbsent = monthlyRecords.filter((r) => r.status === "ABSENT").length;

    //Calculating the average working minutes
    const avgWorkingMinutes =
      monthlyRecords.length > 0
        ? Math.round(
            monthlyRecords.reduce((sum, r) => sum + r.workingMinutes, 0) /
              monthlyRecords.length,
          )
        : 0;
    return {
      totalEmployees,
      totalDepartments,
      monthlySummary: {
        month: dayjs().format("YYYY-MM"),
        totalRecords: monthlyRecords.length,
        totalPresent,
        totalAbsent,
        totalLate,
        avgWorkingMinutes,
        avgWorkingHours: (avgWorkingMinutes / 60).toFixed(1), //Divide minutes by 60 to get average working hour,
      },
    };
  }

  async getToday() {
    const today = dayjs().startOf("day").toDate();
    const records = await prisma.attendanceRecord.findMany({
      where: { date: today },
      include: {
        employee: {
          select: { employeeCode: true, firstName: true, lastName: true },
        },
      },
    });

    const totalActiveEmployee = await prisma.employee.count({
      where: { status: "ACTIVE" },
    });
    const checkIn = records.filter((r) => r.checkIn).length;
    const checkOut = records.filter((r) => r.checkOut).length;
    const present = records.filter(
      (r) => r.status === "PRESENT" || r.status === "LATE",
    ).length;
    const late = records.filter((r) => r.status === "LATE").length;
    const absent = records.filter((r) => r.status === "ABSENT").length;

    return {
      date: dayjs().format("YYYY-MM-DD"),
      totalActiveEmployee,
      checkIn,
      checkOut,
      present,
      late,
      absent,
      notYetCheckedIn: totalActiveEmployee - checkIn,
      recentActivity: records.slice(0, 10),
    };
  }

  async getWeekly() {
    const startOfWeek = dayjs().startOf("week").toDate();
    const endOfWeek = dayjs().endOf("week").toDate()
    const records = await prisma.attendanceRecord.findMany({
      where: { date: {
        gte: startOfWeek,
        lte: endOfWeek
      } },
      include: {
        employee: {
          select: { employeeCode: true, firstName: true, lastName: true },
        },
      },
    });

    const totalActiveEmployee = await prisma.employee.count({
      where: { status: "ACTIVE" },
    });
    const checkIn = records.filter((r) => r.checkIn).length;
    const checkOut = records.filter((r) => r.checkOut).length;
    const present = records.filter(
      (r) => r.status === "PRESENT" || r.status === "LATE",
    ).length;
    const late = records.filter((r) => r.status === "LATE");
    const absent = records.filter((r) => r.status === "ABSENT");

    return {
      date: dayjs().format("YYYY-MM-DD"),
      totalActiveEmployee,
      checkIn,
      checkOut,
      present,
      late,
      absent,
    };
  }
}
