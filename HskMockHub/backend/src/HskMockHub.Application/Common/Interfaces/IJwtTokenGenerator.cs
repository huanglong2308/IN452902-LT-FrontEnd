using HskMockHub.Domain.Entities;

namespace HskMockHub.Application.Common.Interfaces;

public sealed record GeneratedAccessToken(string Token, DateTime ExpiresAtUtc);
public sealed record GeneratedRefreshToken(string RawToken, string TokenHash, DateTime ExpiresAtUtc);

public interface IJwtTokenGenerator
{
    GeneratedAccessToken GenerateAccessToken(User user);
    GeneratedRefreshToken GenerateRefreshToken();
    string HashRefreshToken(string rawToken);
}
