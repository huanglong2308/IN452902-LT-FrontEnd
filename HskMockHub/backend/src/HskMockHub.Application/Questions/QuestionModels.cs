using HskMockHub.Domain.Enums;

namespace HskMockHub.Application.Questions;

public sealed record HskLevelDto(Guid Id, int LevelNumber, string Name, string Description, int DefaultPassPercent);

public sealed record QuestionOptionInput(string Content, bool IsCorrect);

public sealed record QuestionOptionDto(Guid Id, string Content, bool IsCorrect, int DisplayOrder);

public sealed record QuestionDto(
    Guid Id,
    Guid HskLevelId,
    string Skill,
    string HanziPrompt,
    string Pinyin,
    string Explanation,
    bool IsActive,
    IReadOnlyList<QuestionOptionDto> Options);

public sealed record CreateQuestionRequest(
    Guid HskLevelId,
    QuestionSkill Skill,
    string HanziPrompt,
    string Pinyin,
    string Explanation,
    IReadOnlyList<QuestionOptionInput> Options);

public sealed record UpdateQuestionRequest(
    QuestionSkill Skill,
    string HanziPrompt,
    string Pinyin,
    string Explanation,
    IReadOnlyList<QuestionOptionInput> Options);

public sealed record PracticeQuestionDto(
    Guid Id,
    Guid HskLevelId,
    string Skill,
    string HanziPrompt,
    string? Pinyin,
    string Explanation,
    IReadOnlyList<QuestionOptionDto> Options);
