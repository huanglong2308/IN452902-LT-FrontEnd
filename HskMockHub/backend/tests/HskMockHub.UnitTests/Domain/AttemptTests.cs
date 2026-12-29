using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Enums;
using HskMockHub.Domain.Exceptions;

namespace HskMockHub.UnitTests.Domain;

public class AttemptTests
{
    private readonly DateTime _start = new(2026, 12, 28, 8, 0, 0, DateTimeKind.Utc);
    private readonly DateTime _sessionEnd = new(2026, 12, 28, 9, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void Constructor_CapsDeadlineAtSessionEndTime()
    {
        // Arrange & Act (started at 08:40 with 30m duration -> capped at 09:00)
        var attempt = new Attempt(Guid.NewGuid(), Guid.NewGuid(), _start.AddMinutes(40), 30, _sessionEnd);

        // Assert
        Assert.Equal(_sessionEnd, attempt.DeadlineAtUtc);
    }

    [Fact]
    public void Submit_AfterDeadline_ThrowsQT07Conflict()
    {
        // Arrange
        var attempt = new Attempt(Guid.NewGuid(), Guid.NewGuid(), _start, 30, _sessionEnd);

        // Act
        var ex = Assert.Throws<DomainException>(() => attempt.Submit(_start.AddMinutes(31), _sessionEnd));

        // Assert
        Assert.Equal("QT07", ex.RuleCode);
        Assert.True(ex.IsConflict);
        Assert.Equal(AttemptStatus.InProgress, attempt.Status);
    }

    [Fact]
    public void SaveAnswer_AfterSubmit_ThrowsQT08Conflict()
    {
        // Arrange
        var attempt = new Attempt(Guid.NewGuid(), Guid.NewGuid(), _start, 30, _sessionEnd);
        attempt.Submit(_start.AddMinutes(10), _sessionEnd);

        // Act
        var ex = Assert.Throws<DomainException>(() =>
            attempt.SaveAnswer(Guid.NewGuid(), Guid.NewGuid(), _start.AddMinutes(11), _sessionEnd));

        // Assert
        Assert.Equal("QT08", ex.RuleCode);
        Assert.True(ex.IsConflict);
    }

    [Fact]
    public void Grade_BeforeSubmit_ThrowsQT08Conflict()
    {
        // Arrange
        var attempt = new Attempt(Guid.NewGuid(), Guid.NewGuid(), _start, 30, _sessionEnd);

        // Act
        var ex = Assert.Throws<DomainException>(() =>
            attempt.Grade([], new Dictionary<Guid, Guid>(), 0, "token-123"));

        // Assert
        Assert.Equal("QT08", ex.RuleCode);
        Assert.True(ex.IsConflict);
    }

    [Fact]
    public void SubmitAndGrade_CalculatesScorePassStatusAndToken()
    {
        // Arrange
        var examId = Guid.NewGuid();
        var q1Id = Guid.NewGuid();
        var q2Id = Guid.NewGuid();
        var q1Correct = Guid.NewGuid();
        var q2Correct = Guid.NewGuid();
        var q2Wrong = Guid.NewGuid();

        var examQuestions = new[]
        {
            new ExamQuestion(examId, q1Id, 1, 10),
            new ExamQuestion(examId, q2Id, 2, 10)
        };
        var answerKey = new Dictionary<Guid, Guid>
        {
            [q1Id] = q1Correct,
            [q2Id] = q2Correct
        };

        var attempt = new Attempt(Guid.NewGuid(), Guid.NewGuid(), _start, 30, _sessionEnd);
        attempt.SaveAnswer(q1Id, q1Correct, _start.AddMinutes(2), _sessionEnd);
        attempt.SaveAnswer(q2Id, q2Wrong, _start.AddMinutes(4), _sessionEnd);
        attempt.Submit(_start.AddMinutes(5), _sessionEnd);

        // Act
        attempt.Grade(examQuestions, answerKey, passScore: 10, verificationToken: "verify-xyz");

        // Assert
        Assert.Equal(AttemptStatus.Graded, attempt.Status);
        Assert.Equal(10, attempt.Score);
        Assert.Equal(20, attempt.TotalScore);
        Assert.True(attempt.IsPassed);
        Assert.Equal("verify-xyz", attempt.VerificationToken);
    }
}
