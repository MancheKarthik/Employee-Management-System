using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace EmployeeManagement.Api.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Departments",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    DepartmentName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Departments", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Employees",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FirstName = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    LastName = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Phone = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Gender = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    DateOfBirth = table.Column<DateOnly>(type: "date", nullable: false),
                    JobTitle = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Salary = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    HireDate = table.Column<DateOnly>(type: "date", nullable: false),
                    DepartmentId = table.Column<int>(type: "int", nullable: false),
                    Address = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Employees", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Employees_Departments_DepartmentId",
                        column: x => x.DepartmentId,
                        principalTable: "Departments",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Departments",
                columns: new[] { "Id", "CreatedAt", "DepartmentName", "Description" },
                values: new object[,]
                {
                    { 1, new DateTime(2024, 1, 1, 9, 0, 0, 0, DateTimeKind.Utc), "Engineering", "Builds and maintains the company's software products." },
                    { 2, new DateTime(2024, 1, 1, 9, 0, 0, 0, DateTimeKind.Utc), "Human Resources", "Handles hiring, onboarding and employee relations." },
                    { 3, new DateTime(2024, 1, 1, 9, 0, 0, 0, DateTimeKind.Utc), "Finance", "Manages budgets, payroll and financial reporting." },
                    { 4, new DateTime(2024, 1, 1, 9, 0, 0, 0, DateTimeKind.Utc), "Marketing", "Promotes the brand and generates customer demand." },
                    { 5, new DateTime(2024, 1, 1, 9, 0, 0, 0, DateTimeKind.Utc), "Sales", "Builds customer relationships and drives revenue." }
                });

            migrationBuilder.InsertData(
                table: "Employees",
                columns: new[] { "Id", "Address", "CreatedAt", "DateOfBirth", "DepartmentId", "Email", "FirstName", "Gender", "HireDate", "IsActive", "JobTitle", "LastName", "Phone", "Salary" },
                values: new object[,]
                {
                    { 1, "12 MG Road, Bengaluru", new DateTime(2024, 1, 2, 9, 0, 0, 0, DateTimeKind.Utc), new DateOnly(1990, 4, 12), 1, "aarav.sharma@example.com", "Aarav", "Male", new DateOnly(2018, 6, 1), true, "Engineering Manager", "Sharma", "+91 98765 43210", 2400000m },
                    { 2, "45 Indiranagar, Bengaluru", new DateTime(2024, 1, 3, 9, 0, 0, 0, DateTimeKind.Utc), new DateOnly(1995, 9, 23), 1, "priya.nair@example.com", "Priya", "Female", new DateOnly(2020, 2, 17), true, "Senior Software Engineer", "Nair", "+91 98450 11223", 1800000m },
                    { 3, "8 Koramangala, Bengaluru", new DateTime(2024, 1, 4, 9, 0, 0, 0, DateTimeKind.Utc), new DateOnly(1999, 1, 30), 1, "rahul.verma@example.com", "Rahul", "Male", new DateOnly(2022, 7, 11), true, "Software Engineer", "Verma", "+91 99001 22334", 900000m },
                    { 4, "22 Anna Nagar, Chennai", new DateTime(2024, 1, 5, 9, 0, 0, 0, DateTimeKind.Utc), new DateOnly(1992, 11, 5), 2, "sneha.iyer@example.com", "Sneha", "Female", new DateOnly(2019, 3, 4), true, "HR Manager", "Iyer", "+91 98200 33445", 1500000m },
                    { 5, "5 Bandra West, Mumbai", new DateTime(2024, 1, 6, 9, 0, 0, 0, DateTimeKind.Utc), new DateOnly(1997, 6, 18), 2, "karan.mehta@example.com", "Karan", "Male", new DateOnly(2021, 9, 20), false, "Talent Acquisition Specialist", "Mehta", "+91 97300 44556", 700000m },
                    { 6, "17 Banjara Hills, Hyderabad", new DateTime(2024, 1, 7, 9, 0, 0, 0, DateTimeKind.Utc), new DateOnly(1988, 2, 14), 3, "ananya.reddy@example.com", "Ananya", "Female", new DateOnly(2017, 1, 9), true, "Finance Manager", "Reddy", "+91 96660 55667", 2100000m },
                    { 7, "3 Civil Lines, Jaipur", new DateTime(2024, 1, 8, 9, 0, 0, 0, DateTimeKind.Utc), new DateOnly(1994, 8, 2), 3, "vikram.singh@example.com", "Vikram", "Male", new DateOnly(2020, 11, 2), false, "Accountant", "Singh", "+91 95550 66778", 650000m },
                    { 8, "9 Connaught Place, New Delhi", new DateTime(2024, 1, 9, 9, 0, 0, 0, DateTimeKind.Utc), new DateOnly(1996, 12, 27), 4, "meera.kapoor@example.com", "Meera", "Female", new DateOnly(2022, 4, 18), true, "Marketing Specialist", "Kapoor", "+91 94440 77889", 800000m },
                    { 9, "14 Navrangpura, Ahmedabad", new DateTime(2024, 1, 10, 9, 0, 0, 0, DateTimeKind.Utc), new DateOnly(1991, 5, 9), 5, "arjun.patel@example.com", "Arjun", "Male", new DateOnly(2018, 10, 15), true, "Sales Manager", "Patel", "+91 93330 88990", 1700000m },
                    { 10, "27 Kakkanad, Kochi", new DateTime(2024, 1, 11, 9, 0, 0, 0, DateTimeKind.Utc), new DateOnly(1998, 3, 21), 5, "divya.menon@example.com", "Divya", "Female", new DateOnly(2023, 1, 16), true, "Sales Executive", "Menon", "+91 92220 99001", 550000m }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Departments_DepartmentName",
                table: "Departments",
                column: "DepartmentName",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Employees_DepartmentId",
                table: "Employees",
                column: "DepartmentId");

            migrationBuilder.CreateIndex(
                name: "IX_Employees_Email",
                table: "Employees",
                column: "Email",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Employees");

            migrationBuilder.DropTable(
                name: "Departments");
        }
    }
}
