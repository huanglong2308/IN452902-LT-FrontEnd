namespace HskMockHub.Application.Attempts;

public sealed record JoinAttemptRequest(string AccessCode);

public sealed record SaveAnswerRequest(Guid QuestionId, Guid SelectedOptionId);

public sealed record AttemptOptionDto(Guid Id, string Content, int DisplayOrder);

public sealed record AttemptQuestionDto(
    Guid QuestionId,
    int OrderIndex,
    int Points,
    string Skill,
    string HanziPrompt,
    string Pinyin,
    IReadOnlyList<AttemptOptionDto> Options,
    Guid? SelectedOptionId);

public sealed record AttemptSessionViewDto(
    Guid AttemptId,
    Guid ExamSessionId,
    string ExamTitle,
    DateTime StartedAtUtc,
    DateTime DeadlineAtUtc,
    DateTime SessionEndTimeUtc,
    string Status,
    IReadOnlyList<AttemptQuestionDto> Questions);

public sealed record AttemptSummaryDto(
    Guid AttemptId,
    Guid ExamSessionId,
    string ExamTitle,
    string Status,
    int Score,
    int TotalScore,
    bool IsPassed,
    DateTime StartedAtUtc,
    DateTime? SubmittedAtUtc,
    string? VerificationToken);

public sealed record AttemptReviewItemDto(
    Guid QuestionId,
    string HanziPrompt,
    string Pinyin,
    string Explanation,
    Guid? SelectedOptionId,
    Guid CorrectOptionId,
    bool IsCorrect);

public sealed record AttemptDetailResultDto(
    Guid AttemptId,
    string ExamTitle,
    string Status,
    int Score,
    int TotalScore,
    bool IsPassed,
    DateTime StartedAtUtc,
    DateTime? SubmittedAtUtc,
    string? VerificationToken,
    IReadOnlyList<AttemptReviewItemDto> Items);

public sealed record PublicResultVerificationDto(
    string MaskedStudentName,
    string ExamTitle,
    string HskLevelName,
    int Score,
    int TotalScore,
    bool IsPassed,
    DateTime SubmittedAtUtc,
    string VerificationToken);
