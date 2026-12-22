import dayjs from "dayjs";

//
export function parseTimeToDate(date: Date | string, time: string): Date {
  const day = dayjs(date);
  const [hours, minutes] = time.split(":").map(Number);
  return day
    .hour(hours as number)
    .minute(minutes as number)
    .second(0)
    .millisecond(0)
    .toDate();
}

export function calculateWorkingMinutes(checkIn: Date, checkOut: Date): number {
  const checkInTime = dayjs(checkIn);
  const checkOutTime = dayjs(checkOut);
  return Math.max(0, checkOutTime.diff(checkInTime, "minute"));
}

export function calculateLateMinutes(
  checkIn: Date,
  shiftStart: Date,
  graceMinutes: number,
): number {
  const allowedTime = dayjs(shiftStart).add(graceMinutes, "minutes");
  const diff = dayjs(checkIn).diff(allowedTime, "minutes");

  return Math.max(0, diff);
}

export function calculateOvertimeMinutes(
  workingMinutes: number,
  expectedHours: number,
) {
  const expectedMinutes = expectedHours * 60;
  return Math.max(0, workingMinutes - expectedMinutes);
}

export function getAttendanceStatus(
  lateMinutes: number,
  workingMinutes: number,
  expectedHours: number,
): "ABSENT" | "HALF_DAY" | "LATE" | "PRESENT" {
  const expectedMinutes = expectedHours * 60;
  if (workingMinutes === 0) return "ABSENT";
  if (workingMinutes < expectedMinutes / 2) return "HALF_DAY";
  if (lateMinutes > 0) return "LATE";
  return "PRESENT";
}
