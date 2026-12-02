using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace EmployeeManagement.Api.Data;

/// <summary>
/// The EF Core database context. Each DbSet becomes a table in SQL Server.
/// </summary>
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Employee> Employees => Set<Employee>();

    public DbSet<Department> Departments => Set<Department>();

    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // SQL Server's datetime2 has no time zone, so values come back as "Unspecified".
        // We always save UTC, so mark them as UTC when reading; the JSON then ends with "Z"
        // and the browser converts the time to the user's local time zone correctly.
        var utcConverter = new ValueConverter<DateTime, DateTime>(
            value => value,
            value => DateTime.SpecifyKind(value, DateTimeKind.Utc));

        modelBuilder.Entity<Department>(entity =>
        {
            entity.Property(d => d.DepartmentName).IsRequired().HasMaxLength(100);
            entity.Property(d => d.Description).HasMaxLength(500);
            entity.Property(d => d.CreatedAt).HasConversion(utcConverter);

            // Two departments cannot share the same name.
            entity.HasIndex(d => d.DepartmentName).IsUnique();
        });

        modelBuilder.Entity<Employee>(entity =>
        {
            entity.Property(e => e.FirstName).IsRequired().HasMaxLength(50);
            entity.Property(e => e.LastName).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Phone).IsRequired().HasMaxLength(20);
            entity.Property(e => e.Gender).IsRequired().HasMaxLength(10);
            entity.Property(e => e.JobTitle).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Salary).HasPrecision(18, 2);
            entity.Property(e => e.Address).HasMaxLength(250);
            entity.Property(e => e.CreatedAt).HasConversion(utcConverter);

            // The database itself guarantees no two employees share an email.
            entity.HasIndex(e => e.Email).IsUnique();

            // One department -> many employees.
            // Restrict: SQL Server refuses to delete a department that still has employees.
            entity.HasOne(e => e.Department)
                  .WithMany(d => d.Employees)
                  .HasForeignKey(e => e.DepartmentId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.Property(u => u.Email).IsRequired().HasMaxLength(100);
            // A BCrypt hash is 60 characters. 100 leaves a little room if the hash format changes.
            entity.Property(u => u.PasswordHash).IsRequired().HasMaxLength(100);
            entity.Property(u => u.Role).HasConversion<string>().HasMaxLength(20).IsRequired();
            entity.Property(u => u.CreatedAt).HasConversion(utcConverter);
            entity.Property(u => u.UpdatedAt).HasConversion(utcConverter);

            entity.HasIndex(u => u.Email).IsUnique();

            // SQL Server treats NULL as a value in a unique index, so without this filter
            // only one admin (EmployeeId = null) could exist. The filter allows many nulls,
            // while still allowing only one login per employee.
            entity.HasIndex(u => u.EmployeeId)
                  .IsUnique()
                  .HasFilter("[EmployeeId] IS NOT NULL");

            // Restrict: the database refuses to delete an employee who still has a login.
            // EmployeeService deletes the login first, so the HR record and the account stay in sync.
            entity.HasOne(u => u.Employee)
                  .WithOne(e => e.User)
                  .HasForeignKey<User>(u => u.EmployeeId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        SeedData.Seed(modelBuilder);
    }
}
