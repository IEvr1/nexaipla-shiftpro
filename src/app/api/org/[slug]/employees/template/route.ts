import { NextResponse } from "next/server";

export async function GET() {
  const csv =
    "employee_number,first_name,last_name,email\nE001,Jane,Doe,jane@example.com\n";
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="shiftpro-employees-template.csv"',
    },
  });
}