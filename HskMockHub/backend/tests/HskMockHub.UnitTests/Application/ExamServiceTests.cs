using HskMockHub.Application.Common.Exceptions;
using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Application.Exams;
using HskMockHub.Domain.Entities;
using Moq;

namespace HskMockHub.UnitTests.Application;

public class ExamServiceTests
{
    private readonly Mock<IExamRepository> _exams = new();
    private readonly Mock<IExamSessionRepository> _sessions = new();
    private readonly Mock<IHskLevelRepository> _levels = new();
    private readonly Mock<IQuestionRepository> _questions = new();
    private readonly Mock<IUnitOfWork> _unitOfWork = new();
    private readonly Mock<IDateTimeProvider> _clock = new();
    private readonly DateTime _now = new(2026, 12, 28, 8, 0, 0, DateTimeKind.Utc);
    private readonly ExamService _sut;

    public ExamServiceTests()
    {
        _clock.Setup(c => c.UtcNow).Returns(_now);
        _sut = new ExamService(
            _exams.Object,
            _sessions.Object,
            _levels.Object,
            _questions.Object,
            _unitOfWork.Object,
            _clock.Object);
    }

    [Fact]
    public async Task CreateSessionAsync_ForDraftExam_ThrowsQT03Conflict()
    {
        // Arrange
        var draftExam = new Exam("Draft HSK 1", Guid.NewGuid(), Guid.NewGuid(), 30, 10);
        _exams.Setup(e => e.GetByIdWithQuestionsAsync(draftExam.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(draftExam);

        // Act
        var ex = await Assert.ThrowsAsync<AppException>(() =>
            _sut.CreateSessionAsync(new CreateExamSessionRequest(draftExam.Id, "HSK1-DRAFT", _now, _now.AddHours(2), 1)));

        // Assert
        Assert.Equal(409, ex.StatusCode);
        Assert.Equal("QT03", ex.ErrorCode);
    }

    [Fact]
    public async Task CreateSessionAsync_WithDuplicateAccessCode_ThrowsQT05Conflict()
    {
        // Arrange
        var exam = new Exam("HSK 1", Guid.NewGuid(), Guid.NewGuid(), 30, 10);
        exam.AddQuestion(Guid.NewGuid(), 10);
        exam.Publish();

        _exams.Setup(e => e.GetByIdWithQuestionsAsync(exam.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(exam);
        _sessions.Setup(s => s.AccessCodeExistsAsync("HSK1-DUP", It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);

        // Act
        var ex = await Assert.ThrowsAsync<AppException>(() =>
            _sut.CreateSessionAsync(new CreateExamSessionRequest(exam.Id, "hsk1-dup", _now, _now.AddHours(2), 1)));

        // Assert
        Assert.Equal(409, ex.StatusCode);
        Assert.Equal("QT05", ex.ErrorCode);
    }
}
