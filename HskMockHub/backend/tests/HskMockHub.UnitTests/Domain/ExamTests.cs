using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Enums;
using HskMockHub.Domain.Exceptions;

namespace HskMockHub.UnitTests.Domain;

public class ExamTests
{
    private readonly Guid _levelId = Guid.NewGuid();
    private readonly Guid _teacherId = Guid.NewGuid();

    [Fact]
    public void Publish_WithoutQuestions_ThrowsQT03()
    {
        // Arrange
        var exam = new Exam("HSK 1 Mock #1", _levelId, _teacherId, durationMinutes: 30, passScore: 1);

        // Act
        var ex = Assert.Throws<DomainException>(() => exam.Publish());

        // Assert
        Assert.Equal("QT03", ex.RuleCode);
    }

    [Fact]
    public void Publish_WithAtLeastOneQuestion_SetsStatusToPublished()
    {
        // Arrange
        var exam = new Exam("HSK 1 Mock #1", _levelId, _teacherId, durationMinutes: 30, passScore: 10);
        exam.AddQuestion(Guid.NewGuid(), points: 10);

        // Act
        exam.Publish();

        // Assert
        Assert.Equal(ExamStatus.Published, exam.Status);
        Assert.Equal(10, exam.TotalScore);
    }

    [Fact]
    public void ModifyLockedExam_ThrowsQT04Conflict()
    {
        // Arrange
        var questionId = Guid.NewGuid();
        var exam = new Exam("HSK 1 Mock #1", _levelId, _teacherId, durationMinutes: 30, passScore: 5);
        exam.AddQuestion(questionId, points: 10);
        exam.Publish();
        exam.Lock();

        // Act & Assert
        var addEx = Assert.Throws<DomainException>(() => exam.AddQuestion(Guid.NewGuid(), 5));
        Assert.Equal("QT04", addEx.RuleCode);
        Assert.True(addEx.IsConflict);

        var removeEx = Assert.Throws<DomainException>(() => exam.RemoveQuestion(questionId));
        Assert.Equal("QT04", removeEx.RuleCode);
        Assert.True(removeEx.IsConflict);

        var updateEx = Assert.Throws<DomainException>(() => exam.UpdateDetails("Renamed", 45, 5));
        Assert.Equal("QT04", updateEx.RuleCode);
        Assert.True(updateEx.IsConflict);
    }
}
