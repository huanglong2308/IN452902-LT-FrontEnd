using HskMockHub.Application.Common.Exceptions;
using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Application.Questions;
using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Enums;
using Moq;

namespace HskMockHub.UnitTests.Application;

public class QuestionServiceTests
{
    private readonly Mock<IHskLevelRepository> _levels = new();
    private readonly Mock<IQuestionRepository> _questions = new();
    private readonly Mock<IUnitOfWork> _unitOfWork = new();
    private readonly QuestionService _sut;

    public QuestionServiceTests()
    {
        _sut = new QuestionService(_levels.Object, _questions.Object, _unitOfWork.Object);
    }

    [Fact]
    public async Task CreateAsync_WhenHskLevelDoesNotExist_Throws404()
    {
        // Arrange
        var missingLevelId = Guid.NewGuid();
        _levels.Setup(l => l.GetByIdAsync(missingLevelId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((HskLevel?)null);

        var request = new CreateQuestionRequest(
            missingLevelId,
            QuestionSkill.Vocabulary,
            "谢谢",
            "xiè xie",
            "Thank you",
            [new("Cảm ơn", true), new("Xin lỗi", false)]);

        // Act
        var ex = await Assert.ThrowsAsync<AppException>(() => _sut.CreateAsync(request, Guid.NewGuid()));

        // Assert
        Assert.Equal(404, ex.StatusCode);
        _questions.Verify(q => q.AddAsync(It.IsAny<Question>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task CreateAsync_WithValidRequest_PersistsAndReturnsDto()
    {
        // Arrange
        var level = new HskLevel(1, "HSK 1", "Beginner");
        _levels.Setup(l => l.GetByIdAsync(level.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(level);

        var request = new CreateQuestionRequest(
            level.Id,
            QuestionSkill.Vocabulary,
            "你好",
            "nǐ hǎo",
            "Greeting",
            [new("Xin chào", true), new("Tạm biệt", false)]);

        // Act
        var result = await _sut.CreateAsync(request, Guid.NewGuid());

        // Assert
        Assert.Equal("你好", result.HanziPrompt);
        Assert.Equal("nǐ hǎo", result.Pinyin);
        Assert.Equal(2, result.Options.Count);
        _questions.Verify(q => q.AddAsync(It.IsAny<Question>(), It.IsAny<CancellationToken>()), Times.Once);
        _unitOfWork.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task GetPracticeQuestionsAsync_RespectsIncludePinyinFlag()
    {
        // Arrange
        var levelId = Guid.NewGuid();
        var sample = new Question(
            levelId,
            Guid.NewGuid(),
            QuestionSkill.Vocabulary,
            "再见",
            "zài jiàn",
            "Goodbye",
            [("Tạm biệt", true), ("Xin chào", false)]);

        _questions.Setup(q => q.GetPracticeAsync(levelId, QuestionSkill.Vocabulary, 5, It.IsAny<CancellationToken>()))
            .ReturnsAsync([sample]);

        // Act
        var withPinyin = await _sut.GetPracticeQuestionsAsync(levelId, QuestionSkill.Vocabulary, 5, includePinyin: true);
        var withoutPinyin = await _sut.GetPracticeQuestionsAsync(levelId, QuestionSkill.Vocabulary, 5, includePinyin: false);

        // Assert
        Assert.Equal("zài jiàn", withPinyin[0].Pinyin);
        Assert.Null(withoutPinyin[0].Pinyin);
    }

    [Fact]
    public async Task DeleteAsync_DeactivatesQuestionAndSaves()
    {
        // Arrange
        var sample = new Question(
            Guid.NewGuid(),
            Guid.NewGuid(),
            QuestionSkill.Grammar,
            "我是学生。",
            "wǒ shì xuéshēng.",
            "I am a student.",
            [("Tôi là học sinh.", true), ("Tôi là giáo viên.", false)]);

        _questions.Setup(q => q.GetByIdWithOptionsAsync(sample.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(sample);

        // Act
        await _sut.DeleteAsync(sample.Id);

        // Assert
        Assert.False(sample.IsActive);
        _unitOfWork.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }
}
