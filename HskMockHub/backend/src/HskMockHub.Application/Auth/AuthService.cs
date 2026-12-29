using HskMockHub.Application.Common.Exceptions;
using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Enums;

namespace HskMockHub.Application.Auth;

public class AuthService : IAuthService
{
    private const int MinPasswordLength = 8;

    private readonly IUserRepository _users;
    private readonly IRefreshTokenRepository _refreshTokens;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtTokenGenerator _jwtTokenGenerator;
    private readonly IDateTimeProvider _clock;

    public AuthService(
        IUserRepository users,
        IRefreshTokenRepository refreshTokens,
        IUnitOfWork unitOfWork,
        IPasswordHasher passwordHasher,
        IJwtTokenGenerator jwtTokenGenerator,
        IDateTimeProvider clock)
    {
        _users = users;
        _refreshTokens = refreshTokens;
        _unitOfWork = unitOfWork;
        _passwordHasher = passwordHasher;
        _jwtTokenGenerator = jwtTokenGenerator;
        _clock = clock;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || !request.Email.Contains('@'))
            throw AppException.BadRequest("A valid email address is required.", "QT01");

        if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < MinPasswordLength)
            throw AppException.BadRequest($"Password must be at least {MinPasswordLength} characters long.", "QT01");

        var normalizedEmail = User.NormalizeEmail(request.Email);
        if (await _users.EmailExistsAsync(normalizedEmail, cancellationToken))
            throw AppException.Conflict("An account with this email already exists.", "QT01");

        var passwordHash = _passwordHasher.Hash(request.Password);
        var user = new User(request.FullName, normalizedEmail, passwordHash, UserRole.Student);

        await _users.AddAsync(user, cancellationToken);
        var response = await IssueTokensAsync(user, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return response;
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            throw AppException.Unauthorized("Invalid email or password.", "AUTH_INVALID_CREDENTIALS");

        var normalizedEmail = User.NormalizeEmail(request.Email);
        var user = await _users.GetByEmailAsync(normalizedEmail, cancellationToken);

        if (user is null || !_passwordHasher.Verify(request.Password, user.PasswordHash))
            throw AppException.Unauthorized("Invalid email or password.", "AUTH_INVALID_CREDENTIALS");

        if (!user.IsActive)
            throw AppException.Forbidden("This account has been deactivated.", "AUTH_ACCOUNT_DISABLED");

        var response = await IssueTokensAsync(user, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return response;
    }

    public async Task<AuthResponse> RefreshAsync(RefreshTokenRequest request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.RefreshToken))
            throw AppException.Unauthorized("Refresh token is required.", "AUTH_INVALID_REFRESH");

        var tokenHash = _jwtTokenGenerator.HashRefreshToken(request.RefreshToken);
        var stored = await _refreshTokens.GetByHashWithUserAsync(tokenHash, cancellationToken);

        if (stored is null || stored.User is null || !stored.IsActiveAt(_clock.UtcNow))
            throw AppException.Unauthorized("Refresh token is invalid or expired.", "AUTH_INVALID_REFRESH");

        if (!stored.User.IsActive)
            throw AppException.Forbidden("This account has been deactivated.", "AUTH_ACCOUNT_DISABLED");

        stored.Revoke(_clock.UtcNow);
        var response = await IssueTokensAsync(stored.User, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return response;
    }

    public async Task LogoutAsync(LogoutRequest request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.RefreshToken))
            return;

        var tokenHash = _jwtTokenGenerator.HashRefreshToken(request.RefreshToken);
        var stored = await _refreshTokens.GetByHashWithUserAsync(tokenHash, cancellationToken);

        if (stored is null || !stored.IsActiveAt(_clock.UtcNow))
            return;

        stored.Revoke(_clock.UtcNow);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private async Task<AuthResponse> IssueTokensAsync(User user, CancellationToken cancellationToken)
    {
        var access = _jwtTokenGenerator.GenerateAccessToken(user);
        var refresh = _jwtTokenGenerator.GenerateRefreshToken();

        var refreshEntity = new RefreshToken(user.Id, refresh.TokenHash, refresh.ExpiresAtUtc);
        await _refreshTokens.AddAsync(refreshEntity, cancellationToken);

        return new AuthResponse(
            access.Token,
            access.ExpiresAtUtc,
            refresh.RawToken,
            refresh.ExpiresAtUtc,
            new UserDto(user.Id, user.FullName, user.Email, user.Role.ToString()));
    }
}
