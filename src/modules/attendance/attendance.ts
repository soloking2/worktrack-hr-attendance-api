export interface ICheckInOrCheckOut {
  employeeId: string;
  timestamp?: string;
  source?: string;
}

export interface IManualEditSchema {
    checkIn?: Date | string;
    checkOut?: Date | string;
    status?: "PRESENT" | "ABSENT" | "LATE" | "HALF_DAY" | "ON_LEAVE" ;
    notes?: string;
    workingMinutes?: number;
}