namespace EmployeeManagement.Api.Exceptions;

/// <summary>
/// Thrown when a requested record does not exist. Converted to HTTP 404 Not Found.
/// </summary>
public class NotFoundException(string message) : Exception(message);

/// <summary>
/// Thrown when a request conflicts with existing data (duplicate email, department still in use).
/// Converted to HTTP 409 Conflict.
/// </summary>
public class ConflictException(string message) : Exception(message);

/// <summary>
/// Thrown when a request is well-formed but breaks a business rule (e.g. unknown department).
/// Converted to HTTP 400 Bad Request.
/// </summary>
public class BadRequestException(string message) : Exception(message);

/// <summary>
/// Thrown when the caller is not logged in, or the email/password is wrong.
/// Converted to HTTP 401 Unauthorized.
/// </summary>
public class UnauthorizedException(string message) : Exception(message);

/// <summary>
/// Thrown when the caller is logged in but is not allowed to do this.
/// Converted to HTTP 403 Forbidden.
/// </summary>
public class ForbiddenException(string message) : Exception(message);
