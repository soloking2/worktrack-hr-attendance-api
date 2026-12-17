import {  Role, EmployeeStatus, AttendanceStatus } from "../src/generated/prisma/client.ts";
import {prisma} from "../src/config/prisma.ts"
import bcrypt from "bcrypt";
import dayjs from "dayjs";


async function main() {
  console.log("🌱 Seeding database...");

  // ─── Users ──────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash("password123", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@worktrack.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@worktrack.com",
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  const hrUser = await prisma.user.upsert({
    where: { email: "hr@worktrack.com" },
    update: {},
    create: {
      name: "HR User",
      email: "hr@worktrack.com",
      password: hashedPassword,
      role: Role.HR,
    },
  });

  const managerUser = await prisma.user.upsert({
    where: { email: "manager@worktrack.com" },
    update: {},
    create: {
      name: "Manager User",
      email: "manager@worktrack.com",
      password: hashedPassword,
      role: Role.MANAGER,
    },
  });

  console.log("✅ Users seeded");

  // ─── Departments ────────────────────────────────────────
  const engineering = await prisma.department.upsert({
    where: { name: "Engineering" },
    update: {},
    create: { name: "Engineering", description: "Software development team" },
  });

  const humanResources = await prisma.department.upsert({
    where: { name: "Human Resources" },
    update: {},
    create: { name: "Human Resources", description: "People management" },
  });

  const operations = await prisma.department.upsert({
    where: { name: "Operations" },
    update: {},
    create: { name: "Operations", description: "Daily operations and logistics" },
  });

  console.log("✅ Departments seeded");

  // ─── Shifts ─────────────────────────────────────────────
  const morningShift = await prisma.shift.create({
    data: {
      name: "Morning Shift",
      startTime: "09:00",
      endTime: "17:00",
      graceMinutes: 15,
      expectedHour: 8,
      overtimeAfterMinutes: 480,
      isNightShift: false,
    },
  });

  const eveningShift = await prisma.shift.create({
    data: {
      name: "Evening Shift",
      startTime: "14:00",
      endTime: "22:00",
      graceMinutes: 15,
      expectedHour: 8,
      overtimeAfterMinutes: 480,
      isNightShift: false,
    },
  });

  const nightShift = await prisma.shift.create({
    data: {
      name: "Night Shift",
      startTime: "22:00",
      endTime: "06:00",
      graceMinutes: 15,
      expectedHour: 8,
      overtimeAfterMinutes: 480,
      isNightShift: true,
    },
  });

  console.log("✅ Shifts seeded");

  // ─── Employees ──────────────────────────────────────────
  const employeesData = [
    { code: "EMP001", firstName: "Ahmed", lastName: "Hassan", dept: engineering.id, job: "Senior Developer" },
    { code: "EMP002", firstName: "Sara", lastName: "Ali", dept: engineering.id, job: "Frontend Developer" },
    { code: "EMP003", firstName: "Omar", lastName: "Khalil", dept: engineering.id, job: "Backend Developer" },
    { code: "EMP004", firstName: "Fatma", lastName: "Youssef", dept: humanResources.id, job: "HR Specialist" },
    { code: "EMP005", firstName: "Mohamed", lastName: "Ibrahim", dept: humanResources.id, job: "Recruiter" },
    { code: "EMP006", firstName: "Nour", lastName: "Mahmoud", dept: operations.id, job: "Operations Manager" },
    { code: "EMP007", firstName: "Yasser", lastName: "Kamal", dept: operations.id, job: "Logistics Coordinator" },
    { code: "EMP008", firstName: "Hana", lastName: "Fathy", dept: engineering.id, job: "QA Engineer" },
    { code: "EMP009", firstName: "Khaled", lastName: "Samir", dept: operations.id, job: "Warehouse Supervisor" },
    { code: "EMP010", firstName: "Layla", lastName: "Nabil", dept: humanResources.id, job: "Training Coordinator" },
  ];

  const employees = [];
  for (const emp of employeesData) {
    
    const employee = await prisma.employee.upsert({
      where: {employeeCode: emp.code},
      update: {},
      create: {
        employeeCode: emp.code,
        firstName: emp.firstName,
        lastName: emp.lastName,
        email: `${emp.firstName.toLowerCase()}.${emp.lastName.toLowerCase()}@company.com`,
        departmentId: emp.dept,
        jobTitle: emp.job,
        status: EmployeeStatus.ACTIVE,
        hireDate: dayjs().subtract(Math.floor(Math.random() * 365) + 30, "day").toDate(),
      },
    });
    employees.push(employee);
  }

  console.log("✅ Employees seeded");

  // ─── Employee Shift Assignments ─────────────────────────
  // First 4 employees → Morning, next 3 → Evening, last 3 → Night
  const shiftAssignments = [
    ...employees.slice(0, 4).map((e) => ({ employeeId: e.id, shiftId: morningShift.id })),
    ...employees.slice(4, 7).map((e) => ({ employeeId: e.id, shiftId: eveningShift.id })),
    ...employees.slice(7, 10).map((e) => ({ employeeId: e.id, shiftId: nightShift.id })),
  ];

  for (const assignment of shiftAssignments) {
    await prisma.employeeShift.create({
      data: {
        employeeId: assignment.employeeId,
        shiftId: assignment.shiftId,
        startDate: dayjs().subtract(30, "day").toDate(),
        isActive: true,
      },
    });
  }

  console.log("✅ Employee shifts assigned");

  // ─── Sample Attendance Records ──────────────────────────
  const today = dayjs().startOf("day");
  const yesterday = today.subtract(1, "day");

  // Create attendance for yesterday for first 5 employees
  for (let i = 0; i < 5; i++) {
    const emp = employees[i];
    const shift = i < 4 ? morningShift : eveningShift;
    const [startHour] = shift.startTime.split(":").map(Number);

    const checkIn = yesterday.hour(startHour).minute(i * 3).toDate(); // slightly varied
    const checkOut = yesterday.hour(startHour + 8).minute(15).toDate();
    const workingMins = dayjs(checkOut).diff(dayjs(checkIn), "minute");
    const lateMinutes = i * 3 > shift.graceMinutes ? i * 3 - shift.graceMinutes : 0;
    const status = lateMinutes > 0 ? AttendanceStatus.LATE : AttendanceStatus.PRESENT;

    await prisma.attendanceLog.create({
      data: { employeeId: emp.id, type: "CHECK_IN", timeStamp: checkIn, source: "SYSTEM" },
    });

    await prisma.attendanceLog.create({
      data: { employeeId: emp.id, type: "CHECK_OUT", timeStamp: checkOut, source: "SYSTEM" },
    });

    await prisma.attendanceRecord.upsert({
      where: {employeeId_date: {
        employeeId: emp.id,
        date: yesterday.toDate()
      }},
      update: {},
      create: {
        employeeId: emp.id,
        shiftId: shift.id,
        date: yesterday.toDate(),
        checkIn,
        checkOut,
        status,
        workingMinutes: workingMins,
        lateMinutes,
        overtimeMinutes: workingMins > shift.expectedHour * 60 ? workingMins - shift.expectedHour * 60 : 0,
        processedAt: new Date(),
      },
    });
  }

  // Mark remaining employees as absent yesterday
  for (let i = 5; i < employees.length; i++) {
    await prisma.attendanceRecord.upsert({
      where: {employeeId_date: {
        employeeId: employees[i].id,
        date: yesterday.toDate()
      }},
      update: {},
      create: {
        employeeId: employees[i].id,
        date: yesterday.toDate(),
        status: AttendanceStatus.ABSENT,
        processedAt: new Date(),
      },
    });
  }

  console.log("✅ Attendance records seeded");

  // ─── Audit Log ──────────────────────────────────────────
  await prisma.auditLog.create({
    data: {
      user: {
        connect: {id: adminUser.id}
      }, 
      action: "SEED",
      entity: "System",
      details: { message: "Database seeded successfully" },
    },
  });

  console.log("✅ Audit log seeded");
  console.log("\n🎉 Seeding complete!");
  console.log("\n📧 Login credentials:");
  console.log("  Admin:   admin@worktrack.com / password123");
  console.log("  HR:      hr@worktrack.com / password123");
  console.log("  Manager: manager@worktrack.com / password123");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
