import type { EmployeeStatus } from "../../generated/prisma/enums.ts";

export interface IEmployeeQuery {
  departmentId?: string;
  status?: EmployeeStatus;
  page?: string;
  pageSize?: string;
}

export interface IUpdateEmployee {
  employeeCode?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  departmentId?: string;
  jobTitle?: string;
  status?: EmployeeStatus;
}

export interface ImportEmployee {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email?: string;
  hireDate: string
  departmentName: string;
  jobTitle?: string;
  phone?: string;
}
