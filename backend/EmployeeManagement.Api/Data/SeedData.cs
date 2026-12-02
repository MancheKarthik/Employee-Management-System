using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Data;

/// <summary>
/// Sample development data. EF Core puts these rows into a migration,
/// so they are inserted when you run "dotnet ef database update".
/// Seed values must be fixed (no DateTime.Now), otherwise every new migration would see a change.
/// </summary>
public static class SeedData
{
    public static void Seed(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Department>().HasData(
            new Department { Id = 1, DepartmentName = "Engineering", Description = "Builds and maintains the company's software products.", CreatedAt = Utc(2024, 1, 1) },
            new Department { Id = 2, DepartmentName = "Human Resources", Description = "Handles hiring, onboarding and employee relations.", CreatedAt = Utc(2024, 1, 1) },
            new Department { Id = 3, DepartmentName = "Finance", Description = "Manages budgets, payroll and financial reporting.", CreatedAt = Utc(2024, 1, 1) },
            new Department { Id = 4, DepartmentName = "Marketing", Description = "Promotes the brand and generates customer demand.", CreatedAt = Utc(2024, 1, 1) },
            new Department { Id = 5, DepartmentName = "Sales", Description = "Builds customer relationships and drives revenue.", CreatedAt = Utc(2024, 1, 1) }
        );

        modelBuilder.Entity<Employee>().HasData(
            new Employee { Id = 1, FirstName = "Aarav", LastName = "Sharma", Email = "aarav.sharma@example.com", Phone = "+91 98765 43210", Gender = "Male", DateOfBirth = new DateOnly(1990, 4, 12), JobTitle = "Engineering Manager", Salary = 2400000m, HireDate = new DateOnly(2018, 6, 1), DepartmentId = 1, Address = "12 MG Road, Bengaluru", IsActive = true, CreatedAt = Utc(2024, 1, 2) },
            new Employee { Id = 2, FirstName = "Priya", LastName = "Nair", Email = "priya.nair@example.com", Phone = "+91 98450 11223", Gender = "Female", DateOfBirth = new DateOnly(1995, 9, 23), JobTitle = "Senior Software Engineer", Salary = 1800000m, HireDate = new DateOnly(2020, 2, 17), DepartmentId = 1, Address = "45 Indiranagar, Bengaluru", IsActive = true, CreatedAt = Utc(2024, 1, 3) },
            new Employee { Id = 3, FirstName = "Rahul", LastName = "Verma", Email = "rahul.verma@example.com", Phone = "+91 99001 22334", Gender = "Male", DateOfBirth = new DateOnly(1999, 1, 30), JobTitle = "Software Engineer", Salary = 900000m, HireDate = new DateOnly(2022, 7, 11), DepartmentId = 1, Address = "8 Koramangala, Bengaluru", IsActive = true, CreatedAt = Utc(2024, 1, 4) },
            new Employee { Id = 4, FirstName = "Sneha", LastName = "Iyer", Email = "sneha.iyer@example.com", Phone = "+91 98200 33445", Gender = "Female", DateOfBirth = new DateOnly(1992, 11, 5), JobTitle = "HR Manager", Salary = 1500000m, HireDate = new DateOnly(2019, 3, 4), DepartmentId = 2, Address = "22 Anna Nagar, Chennai", IsActive = true, CreatedAt = Utc(2024, 1, 5) },
            new Employee { Id = 5, FirstName = "Karan", LastName = "Mehta", Email = "karan.mehta@example.com", Phone = "+91 97300 44556", Gender = "Male", DateOfBirth = new DateOnly(1997, 6, 18), JobTitle = "Talent Acquisition Specialist", Salary = 700000m, HireDate = new DateOnly(2021, 9, 20), DepartmentId = 2, Address = "5 Bandra West, Mumbai", IsActive = false, CreatedAt = Utc(2024, 1, 6) },
            new Employee { Id = 6, FirstName = "Ananya", LastName = "Reddy", Email = "ananya.reddy@example.com", Phone = "+91 96660 55667", Gender = "Female", DateOfBirth = new DateOnly(1988, 2, 14), JobTitle = "Finance Manager", Salary = 2100000m, HireDate = new DateOnly(2017, 1, 9), DepartmentId = 3, Address = "17 Banjara Hills, Hyderabad", IsActive = true, CreatedAt = Utc(2024, 1, 7) },
            new Employee { Id = 7, FirstName = "Vikram", LastName = "Singh", Email = "vikram.singh@example.com", Phone = "+91 95550 66778", Gender = "Male", DateOfBirth = new DateOnly(1994, 8, 2), JobTitle = "Accountant", Salary = 650000m, HireDate = new DateOnly(2020, 11, 2), DepartmentId = 3, Address = "3 Civil Lines, Jaipur", IsActive = false, CreatedAt = Utc(2024, 1, 8) },
            new Employee { Id = 8, FirstName = "Meera", LastName = "Kapoor", Email = "meera.kapoor@example.com", Phone = "+91 94440 77889", Gender = "Female", DateOfBirth = new DateOnly(1996, 12, 27), JobTitle = "Marketing Specialist", Salary = 800000m, HireDate = new DateOnly(2022, 4, 18), DepartmentId = 4, Address = "9 Connaught Place, New Delhi", IsActive = true, CreatedAt = Utc(2024, 1, 9) },
            new Employee { Id = 9, FirstName = "Arjun", LastName = "Patel", Email = "arjun.patel@example.com", Phone = "+91 93330 88990", Gender = "Male", DateOfBirth = new DateOnly(1991, 5, 9), JobTitle = "Sales Manager", Salary = 1700000m, HireDate = new DateOnly(2018, 10, 15), DepartmentId = 5, Address = "14 Navrangpura, Ahmedabad", IsActive = true, CreatedAt = Utc(2024, 1, 10) },
            new Employee { Id = 10, FirstName = "Divya", LastName = "Menon", Email = "divya.menon@example.com", Phone = "+91 92220 99001", Gender = "Female", DateOfBirth = new DateOnly(1998, 3, 21), JobTitle = "Sales Executive", Salary = 550000m, HireDate = new DateOnly(2023, 1, 16), DepartmentId = 5, Address = "27 Kakkanad, Kochi", IsActive = true, CreatedAt = Utc(2024, 1, 11) }
        );
    }

    private static DateTime Utc(int year, int month, int day) =>
        new(year, month, day, 9, 0, 0, DateTimeKind.Utc);
}
