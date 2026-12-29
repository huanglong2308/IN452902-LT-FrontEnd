using HskMockHub.Domain.Enums;
using HskMockHub.Domain.Exceptions;

namespace HskMockHub.Domain.Entities;

public class User : BaseEntity
{
    public string FullName { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string PasswordHash { get; private set; } = string.Empty;
    public UserRole Role { get; private set; }
    public bool IsActive { get; private set; } = true;

    protected User() { }

    public User(string fullName, string email, string passwordHash, UserRole role)
    {
        if (string.IsNullOrWhiteSpace(fullName))
            throw new DomainException("Full name is required.", "QT01");

        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@'))
            throw new DomainException("A valid email address is required.", "QT01");

        if (string.IsNullOrWhiteSpace(passwordHash))
            throw new DomainException("Password hash is required.", "QT01");

        FullName = fullName.Trim();
        Email = NormalizeEmail(email);
        PasswordHash = passwordHash;
        Role = role;
        IsActive = true;
    }

    public static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();

    public void UpdatePasswordHash(string newPasswordHash)
    {
        if (string.IsNullOrWhiteSpace(newPasswordHash))
            throw new DomainException("Password hash is required.", "QT01");

        PasswordHash = newPasswordHash;
    }

    public void Deactivate() => IsActive = false;

    public void Activate() => IsActive = true;
}
