namespace HskMockHub.Application.Exams;

public sealed record ExamQuestionInput(Guid QuestionId, int Points = 10);

public sealed record ExamQuestionDto(Guid QuestionId, int OrderIndex, int Points);

public sealed record ExamDto(
    Guid Id,
    string Title,
    Guid HskLevelId,
    int DurationMinutes,
    int PassScore,
    int TotalScore,
    string Status,
    IReadOnlyList<ExamQuestionDto> Questions);

public sealed record CreateExamRequest(
    string Title,
    Guid HskLevelId,
    int DurationMinutes,
    int PassScore,
    IReadOnlyList<ExamQuestionInput>? Questions);

public sealed record AddExamQuestionRequest(Guid QuestionId, int Points = 10);

public sealed record UpdateExamRequest(string Title, int DurationMinutes, int PassScore);

public sealed record CreateExamSessionRequest(
    Guid ExamId,
    string AccessCode,
    DateTime StartTimeUtc,
    DateTime EndTimeUtc,
    int MaxAttempts = 1);

public sealed record ExamSessionDto(
    Guid Id,
    Guid ExamId,
    string ExamTitle,
    string AccessCode,
    DateTime StartTimeUtc,
    DateTime EndTimeUtc,
    int MaxAttempts,
    int DurationMinutes,
    bool IsOpenNow);
