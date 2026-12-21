import type { Request, Response } from "express";
import asyncHandler from "../../utils/asyncHandler.ts";
import { EmployeeService } from "./employee.service.ts";
import AppError from "../../utils/AppError.ts";

const employeeService = new EmployeeService();

const getAll = asyncHandler(async (req: Request, res: Response) => {
  const paginatedEmployees = await employeeService.getAllEmployees(req.query);
  res.status(200).json({
    success: true,
    message: "Employees retrieved successfully",
    data: paginatedEmployees,
  });
});

const getById = asyncHandler(async (req: Request, res: Response) => {
  const employee = await employeeService.getById(req.params.id as string);
  res.status(200).json({
    success: true,
    message: "Employee retrieved",
    data: employee,
  });
});
const create = asyncHandler(async (req: Request, res: Response) => {
  const employee = await employeeService.create(req.body, req.user!.id);
  res.status(201).json({
    success: true,
    message: "Employee created",
    data: employee,
  });
});
const update = asyncHandler(async (req: Request, res: Response) => {
  const employee = await employeeService.update(
    req.params.id as string,
    req.body,
    req.user!.id,
  );
  res.status(200).json({
    success: true,
    message: "Employee updated",
    data: employee,
  });
});
const remove = asyncHandler(async (req: Request, res: Response) => {
  await employeeService.delete(req.params.id as string, req.user!.id);
  res.status(204).json({
    success: true,
    message: "Employee deleted",
  });
});

const importCsv = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError("CSV file is required", 400);
  }

  const result = await employeeService.importCSV(req.file.path, req.user!.id);
  res.status(200).json({
    success: true,
    message: "CSV import completed",
    data: result,
  });
});

const templateCsv = asyncHandler((req: Request, res: Response) => {
  const csv = employeeService.getTemplateCsvContent();
  res.setHeader("Content-Type", "text/csv");
  res.setHeader(
    "Content-Disposition",
    "attachment; filename=employee_template.csv",
  );
  res.send(csv);
});

export {
    getAll,
    getById,
    create,
    update,
    remove,
    importCsv,
    templateCsv
}
