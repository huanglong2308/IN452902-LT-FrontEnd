using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Enums;
using HskMockHub.Domain.Exceptions;

namespace HskMockHub.UnitTests.Domain;

public class QuestionTests
{
    private readonly Guid _levelId = Guid.NewGuid();
    private readonly Guid _teacherId = Guid.NewGuid();

    [Fact]
    public void CreateQuestion_WithValidOptions_SetsPromptAndOptions()
    {
        // Arrange
        var options = new[]
        {
            ("Xin chào", true),
            ("Tạm biệt", false),
            ("Cảm ơn", false)
        };

        // Act
        var question = new Question(
            _levelId,
            _teacherId,
            QuestionSkill.Vocabulary,
            "你好",
            "nǐ hǎo",
            "你好 means hello in Chinese.",
            options);

        // Assert
        Assert.Equal("你好", question.HanziPrompt);
        Assert.Equal(3, question.Options.Count);
        Assert.Single(question.Options, o => o.IsCorrect);
    }

    [Fact]
    public void CreateQuestion_WithLessThanTwoOptions_ThrowsQT02()
    {
        // Arrange
        var options = new[] { ("Xin chào", true) };

        // Act
        var ex = Assert.Throws<DomainException>(() => new Question(
            _levelId, _teacherId, QuestionSkill.Vocabulary, "你好", "nǐ hǎo", "", options));

        // Assert
        Assert.Equal("QT02", ex.RuleCode);
    }

    [Fact]
    public void CreateQuestion_WithZeroOrMultipleCorrectOptions_ThrowsQT02()
    {
        // Arrange
        var twoCorrect = new[] { ("A", true), ("B", true) };
        var zeroCorrect = new[] { ("A", false), ("B", false) };

        // Act & Assert
        Assert.Equal("QT02", Assert.Throws<DomainException>(() =>
            new Question(_levelId, _teacherId, QuestionSkill.Grammar, "他___学生。", "tā ___ xuéshēng.", "", twoCorrect)).RuleCode);

        Assert.Equal("QT02", Assert.Throws<DomainException>(() =>
            new Question(_levelId, _teacherId, QuestionSkill.Grammar, "他___学生。", "tā ___ xuéshēng.", "", zeroCorrect)).RuleCode);
    }
}
