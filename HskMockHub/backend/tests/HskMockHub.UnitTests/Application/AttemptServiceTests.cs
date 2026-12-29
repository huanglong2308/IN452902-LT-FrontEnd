using HskMockHub.Application.Attempts;
using HskMockHub.Application.Common.Exceptions;
using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Enums;
using Moq;

namespace HskMockHub.UnitTests.Application;

public class AttemptServiceTests
{
    private readonly Mock<IExamSessionRepository> _sessions = new();
    private readonly Mock<IExamRepository> _exams = new();
    private readonly Mock<IQuestionRepository> _questions = new();
    private readonly Mock<IAttemptRepository> _attempts = new();
    private readonly Mock<IUserRepository> _users = new();
    private readonly Mock<IHskLevelRepository> _levels = new();
    private readonly Mock<IUnitOfWork> _unitOfWork = new();
    private readonly Mock<IQrCodeGenerator> _qr = new();
    private readonly Mock<IDateTimeProvider> _clock = new();
    private readonly DateTime _now = new(2026, 12, 28, 9, 0, 0, DateTimeKind.Utc);
    private readonly AttemptService _sut;

    public AttemptServiceTests()
    {
        _clock.Setup(c => c.UtcNow).Returns(_now);
        _qr.Setup(q => q.GeneratePng(It.IsAny<string>(), It.IsAny<int>())).Returns([1, 2, 3]);
        _sut = new AttemptService(
            _sessions.Object,
            _exams.Object,
            _questions.Object,
            _attempts.Object,
            _users.Object,
            _levels.Object,
            _unitOfWork.Object,
            _qr.Object,
            _clock.Object);
    }

    [Fact]
    public async Task JoinAsync_WhenMaxAttemptsReached_ThrowsQT06Conflict()
    {
        // Arrange
        var studentId = Guid.NewGuid();
        var exam = new Exam("HSK 1 Mock", Guid.NewGuid(), Guid.NewGuid(), 30, 10);
        exam.AddQuestion(Guid.NewGuid(), 10);
        exam.Publish();

        var session = new ExamSession(exam.Id, "HSK1-OPEN", _now.AddMinutes(-10), _now.AddMinutes(50), maxAttempts: 1);

        _sessions.Setup(s => s.GetByAccessCodeWithExamAsync("HSK1-OPEN", It.IsAny<CancellationToken>()))
            .ReturnsAsync(session);
        _exams.Setup(e => e.GetByIdWithQuestionsAsync(exam.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(exam);
        _attempts.Setup(a => a.CountBySessionAndStudentAsync(session.Id, studentId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(1);

        // Act
        var ex = await Assert.ThrowsAsync<AppException>(() =>
            _sut.JoinAsync(new JoinAttemptRequest("HSK1-OPEN"), studentId));

        // Assert
        Assert.Equal(409, ex.StatusCode);
        Assert.Equal("QT06", ex.ErrorCode);
    }

    [Fact]
    public async Task JoinAsync_WithValidSession_LocksPublishedExamAndCreatesAttempt()
    {
        // Arrange
        var studentId = Guid.NewGuid();
        var levelId = Guid.NewGuid();
        var question = new Question(levelId, Guid.NewGuid(), QuestionSkill.Vocabulary, "你好", "nǐ hǎo", "Hello",
            [("Xin chào", true), ("Tạm biệt", false)]);
        var exam = new Exam("HSK 1 Mock", levelId, Guid.NewGuid(), 30, 10);
        exam.AddQuestion(question.Id, 10);
        exam.Publish();

        var session = new ExamSession(exam.Id, "HSK1-OPEN", _now.AddMinutes(-10), _now.AddMinutes(50), maxAttempts: 1);

        _sessions.Setup(s => s.GetByAccessCodeWithExamAsync("HSK1-OPEN", It.IsAny<CancellationToken>()))
            .ReturnsAsync(session);
        _exams.Setup(e => e.GetByIdWithQuestionsAsync(exam.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(exam);
        _attempts.Setup(a => a.CountBySessionAndStudentAsync(session.Id, studentId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(0);
        _questions.Setup(q => q.GetByIdsWithOptionsAsync(It.IsAny<IEnumerable<Guid>>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync([question]);

        // Act
        var view = await _sut.JoinAsync(new JoinAttemptRequest("hsk1-open"), studentId);

        // Assert
        Assert.Equal(ExamStatus.Locked, exam.Status);
        Assert.Single(view.Questions);
        _attempts.Verify(a => a.AddAsync(It.IsAny<Attempt>(), It.IsAny<CancellationToken>()), Times.Once);
        _unitOfWork.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task VerifyByTokenAsync_MasksStudentName()
    {
        // Arrange
        var student = new User("Bùi Huỳnh Nhãn", "nhan@hsk.local", "hash", UserRole.Student);
        var level = new HskLevel(1, "HSK 1");
        var exam = new Exam("HSK 1 Mock", level.Id, Guid.NewGuid(), 30, 10);
        var q = new Question(level.Id, Guid.NewGuid(), QuestionSkill.Vocabulary, "好", "hǎo", "Good",
            [("Tốt", true), ("Xấu", false)]);
        exam.AddQuestion(q.Id, 10);
        exam.Publish();

        var session = new ExamSession(exam.Id, "HSK1-OPEN", _now.AddHours(-1), _now.AddHours(1));
        var attempt = new Attempt(session.Id, student.Id, _now.AddMinutes(-15), 30, session.EndTimeUtc);
        attempt.Submit(_now.AddMinutes(-5), session.EndTimeUtc);
        attempt.Grade(exam.Questions, new Dictionary<Guid, Guid> { [q.Id] = q.Options.First(o => o.IsCorrect).Id }, 0, "tok-abc");

        _attempts.Setup(a => a.GetByVerificationTokenAsync("tok-abc", It.IsAny<CancellationToken>()))
            .ReturnsAsync(attempt);
        _sessions.Setup(s => s.GetByIdWithExamAsync(session.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(session);
        _exams.Setup(e => e.GetByIdWithQuestionsAsync(exam.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(exam);
        _users.Setup(u => u.GetByIdAsync(student.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(student);
        _levels.Setup(l => l.GetByIdAsync(level.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(level);

        // Act
        var result = await _sut.VerifyByTokenAsync("tok-abc");

        // Assert
        Assert.Equal("B. H. Nhãn", result.MaskedStudentName);
        Assert.Equal("HSK 1", result.HskLevelName);
        Assert.Equal("tok-abc", result.VerificationToken);
    }
}
