namespace EmployeeManagement.Api.Services;

/// <summary>
/// Turns a password into a BCrypt hash and checks a password against a stored hash.
/// The original password is never saved.
/// </summary>
public static class PasswordHasher
{
    // Work factor 12 means hashing is slow enough to make guessing passwords expensive.
    private const int WorkFactor = 12;

    // Used when the email does not exist, so "wrong email" takes about as long as "wrong password".
    private static readonly string DummyHash = BCrypt.Net.BCrypt.HashPassword(Guid.NewGuid().ToString("N"), WorkFactor);

    public static string Hash(string password) => BCrypt.Net.BCrypt.HashPassword(password, WorkFactor);

    public static bool Verify(string password, string passwordHash) => BCrypt.Net.BCrypt.Verify(password, passwordHash);

    public static void VerifyDummy(string password) => BCrypt.Net.BCrypt.Verify(password, DummyHash);
}
