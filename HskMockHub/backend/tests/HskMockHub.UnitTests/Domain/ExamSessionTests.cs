using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Exceptions;

namespace HskMockHub.UnitTests.Domain;

public class ExamSessionTests
{
    private readonly DateTime _start = new(2026, 12, 28, 8, 0, 0, DateTimeKind.Utc);
    private readonly DateTime _end = new(2026, 12, 28, 10, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void EnsureCanJoin_WithValidCodeInsideWindow_Succeeds()
    {
        // Arrange
        var session = new ExamSession(Guid.NewGuid(), "hsk1-abc", _start, _end, maxAttempts: 1);

        // Act & Assert (case-insensitive check)
        session.EnsureCanJoin("HSK1-ABC", _start.AddMinutes(15));
        Assert.True(session.IsOpenAt(_start.AddMinutes(15)));
    }

    [Fact]
    public void EnsureCanJoin_OutsideTimeWindow_ThrowsQT05Conflict()
    {
        // Arrange
        var session = new ExamSession(Guid.NewGuid(), "HSK1-ABC", _start, _end);

        // Act & Assert
        var beforeEx = Assert.Throws<DomainException>(() => session.EnsureCanJoin("HSK1-ABC", _start.AddSeconds(-1)));
        Assert.Equal("QT05", beforeEx.RuleCode);
        Assert.True(beforeEx.IsConflict);

        var afterEx = Assert.Throws<DomainException>(() => session.EnsureCanJoin("HSK1-ABC", _end.AddSeconds(1)));
        Assert.Equal("QT05", afterEx.RuleCode);
        Assert.True(afterEx.IsConflict);
    }

    [Fact]
    public void EnsureCanJoin_WithWrongCode_ThrowsQT05Conflict()
    {
        // Arrange
        var session = new ExamSession(Guid.NewGuid(), "HSK1-ABC", _start, _end);

        // Act
        var ex = Assert.Throws<DomainException>(() => session.EnsureCanJoin("WRONG-CODE", _start.AddMinutes(10)));

        // Assert
        Assert.Equal("QT05", ex.RuleCode);
        Assert.True(ex.IsConflict);
    }
}
