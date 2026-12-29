namespace HskMockHub.Infrastructure.Security;

public class JwtOptions
{
    public const string SectionName = "Jwt";

    public string Issuer { get; set; } = "HskMockHub.Api";
    public string Audience { get; set; } = "HskMockHub.Web";
    public string SecretKey { get; set; } = "HskMockHub-Dev-Only-Super-Secret-Key-Change-In-Production-2026!";
    public int AccessTokenMinutes { get; set; } = 30;
    public int RefreshTokenDays { get; set; } = 7;
}
