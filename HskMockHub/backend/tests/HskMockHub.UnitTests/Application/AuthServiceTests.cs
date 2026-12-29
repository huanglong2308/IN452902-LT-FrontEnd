using HskMockHub.Application.Auth;
using HskMockHub.Application.Common.Exceptions;
using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Enums;
using Moq;

namespace HskMockHub.UnitTests.Application;

public class AuthServiceTests
{
    private readonly Mock<IUserRepository> _users = new();
    private readonly Mock<IRefreshTokenRepository> _refreshTokens = new();
    private readonly Mock<IUnitOfWork> _unitOfWork = new();
    private readonly Mock<IPasswordHasher> _hasher = new();
    private readonly Mock<IJwtTokenGenerator> _jwt = new();
    private readonly Mock<IDateTimeProvider> _clock = new();
    private readonly DateTime _now = new(2026, 12, 28, 10, 0, 0, DateTimeKind.Utc);
    private readonly AuthService _sut;

    public AuthServiceTests()
    {
        _clock.Setup(c => c.UtcNow).Returns(_now);
        _jwt.Setup(j => j.GenerateAccessToken(It.IsAny<User>()))
            .Returns(new GeneratedAccessToken("access-token", _now.AddMinutes(15)));
        _jwt.Setup(j => j.GenerateRefreshToken())
            .Returns(new GeneratedRefreshToken("raw-refresh", "hashed-refresh", _now.AddDays(7)));
        _jwt.Setup(j => j.HashRefreshToken(It.IsAny<string>()))
            .Returns<string>(raw => $"hashed:{raw}");

        _sut = new AuthService(
            _users.Object,
            _refreshTokens.Object,
            _unitOfWork.Object,
            _hasher.Object,
            _jwt.Object,
            _clock.Object);
    }

    [Fact]
    public async Task RegisterAsync_WithDuplicateEmail_ThrowsQT01Conflict()
    {
        // Arrange
        _users.Setup(u => u.EmailExistsAsync("student@hsk.local", It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);

        // Act
        var ex = await Assert.ThrowsAsync<AppException>(() =>
            _sut.RegisterAsync(new RegisterRequest("Nguyen Van A", "STUDENT@HSK.LOCAL", "StrongPass123")));

        // Assert
        Assert.Equal(409, ex.StatusCode);
        Assert.Equal("QT01", ex.ErrorCode);
        _users.Verify(u => u.AddAsync(It.IsAny<User>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task RegisterAsync_WithValidInput_HashesPasswordAndReturnsTokens()
    {
        // Arrange
        _users.Setup(u => u.EmailExistsAsync("student@hsk.local", It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);
        _hasher.Setup(h => h.Hash("StrongPass123")).Returns("argon2id-hash");

        // Act
        var result = await _sut.RegisterAsync(new RegisterRequest("Nguyen Van A", "Student@HSK.local", "StrongPass123"));

        // Assert
        Assert.Equal("access-token", result.AccessToken);
        Assert.Equal("raw-refresh", result.RefreshToken);
        Assert.Equal("student@hsk.local", result.User.Email);
        Assert.Equal(nameof(UserRole.Student), result.User.Role);
        _users.Verify(u => u.AddAsync(It.Is<User>(x => x.PasswordHash == "argon2id-hash"), It.IsAny<CancellationToken>()), Times.Once);
        _refreshTokens.Verify(r => r.AddAsync(It.IsAny<RefreshToken>(), It.IsAny<CancellationToken>()), Times.Once);
        _unitOfWork.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task LoginAsync_WithWrongPassword_Throws401()
    {
        // Arrange
        var user = new User("Student A", "a@hsk.local", "hashed-pw", UserRole.Student);
        _users.Setup(u => u.GetByEmailAsync("a@hsk.local", It.IsAny<CancellationToken>()))
            .ReturnsAsync(user);
        _hasher.Setup(h => h.Verify("wrong-pw", "hashed-pw")).Returns(false);

        // Act
        var ex = await Assert.ThrowsAsync<AppException>(() =>
            _sut.LoginAsync(new LoginRequest("a@hsk.local", "wrong-pw")));

        // Assert
        Assert.Equal(401, ex.StatusCode);
    }

    [Fact]
    public async Task LoginAsync_WithDeactivatedUser_Throws403()
    {
        // Arrange
        var user = new User("Student A", "a@hsk.local", "hashed-pw", UserRole.Student);
        user.Deactivate();
        _users.Setup(u => u.GetByEmailAsync("a@hsk.local", It.IsAny<CancellationToken>()))
            .ReturnsAsync(user);
        _hasher.Setup(h => h.Verify("StrongPass123", "hashed-pw")).Returns(true);

        // Act
        var ex = await Assert.ThrowsAsync<AppException>(() =>
            _sut.LoginAsync(new LoginRequest("a@hsk.local", "StrongPass123")));

        // Assert
        Assert.Equal(403, ex.StatusCode);
    }

    [Fact]
    public async Task RefreshAsync_WithValidToken_RevokesOldAndIssuesNewTokens()
    {
        // Arrange
        var user = new User("Student A", "a@hsk.local", "hashed-pw", UserRole.Student);
        var existingToken = new RefreshToken(user.Id, "hashed:old-raw", _now.AddDays(3));
        typeof(RefreshToken).GetProperty(nameof(RefreshToken.User))!.SetValue(existingToken, user);

        _refreshTokens.Setup(r => r.GetByHashWithUserAsync("hashed:old-raw", It.IsAny<CancellationToken>()))
            .ReturnsAsync(existingToken);

        // Act
        var result = await _sut.RefreshAsync(new RefreshTokenRequest("old-raw"));

        // Assert
        Assert.Equal(_now, existingToken.RevokedAtUtc);
        Assert.Equal("access-token", result.AccessToken);
        Assert.Equal("raw-refresh", result.RefreshToken);
        _refreshTokens.Verify(r => r.AddAsync(It.IsAny<RefreshToken>(), It.IsAny<CancellationToken>()), Times.Once);
        _unitOfWork.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task RefreshAsync_WithExpiredToken_Throws401()
    {
        // Arrange
        var user = new User("Student A", "a@hsk.local", "hashed-pw", UserRole.Student);
        var expiredToken = new RefreshToken(user.Id, "hashed:expired-raw", _now.AddMinutes(-5));
        typeof(RefreshToken).GetProperty(nameof(RefreshToken.User))!.SetValue(expiredToken, user);

        _refreshTokens.Setup(r => r.GetByHashWithUserAsync("hashed:expired-raw", It.IsAny<CancellationToken>()))
            .ReturnsAsync(expiredToken);

        // Act
        var ex = await Assert.ThrowsAsync<AppException>(() =>
            _sut.RefreshAsync(new RefreshTokenRequest("expired-raw")));

        // Assert
        Assert.Equal(401, ex.StatusCode);
    }

    [Fact]
    public async Task LogoutAsync_WithActiveToken_RevokesTokenAndSaves()
    {
        // Arrange
        var existingToken = new RefreshToken(Guid.NewGuid(), "hashed:active-raw", _now.AddDays(1));
        _refreshTokens.Setup(r => r.GetByHashWithUserAsync("hashed:active-raw", It.IsAny<CancellationToken>()))
            .ReturnsAsync(existingToken);

        // Act
        await _sut.LogoutAsync(new LogoutRequest("active-raw"));

        // Assert
        Assert.Equal(_now, existingToken.RevokedAtUtc);
        _unitOfWork.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }
}
