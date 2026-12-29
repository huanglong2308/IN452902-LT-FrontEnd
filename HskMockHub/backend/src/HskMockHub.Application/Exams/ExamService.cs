using HskMockHub.Application.Common.Exceptions;
using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Application.Common.Models;
using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Enums;

namespace HskMockHub.Application.Exams;

public class ExamService : IExamService
{
    private readonly IExamRepository _exams;
    private readonly IExamSessionRepository _sessions;
    private readonly IHskLevelRepository _levels;
    private readonly IQuestionRepository _questions;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IDateTimeProvider _clock;

    public ExamService(
        IExamRepository exams,
        IExamSessionRepository sessions,
        IHskLevelRepository levels,
        IQuestionRepository questions,
        IUnitOfWork unitOfWork,
        IDateTimeProvider clock)
    {
        _exams = exams;
        _sessions = sessions;
        _levels = levels;
        _questions = questions;
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    public async Task<PagedResult<ExamDto>> GetPagedAsync(Guid? hskLevelId, int page = 1, int pageSize = 10, CancellationToken cancellationToken = default)
    {
        var safePage = page < 1 ? 1 : page;
        var safePageSize = pageSize is < 1 or > 50 ? 10 : pageSize;

        var (items, totalCount) = await _exams.GetPagedAsync(hskLevelId, safePage, safePageSize, cancellationToken);
        return new PagedResult<ExamDto>(items.Select(MapExam).ToList(), totalCount, safePage, safePageSize);
    }

    public async Task<ExamDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var exam = await _exams.GetByIdWithQuestionsAsync(id, cancellationToken)
            ?? throw AppException.NotFound("Exam not found.", "EXAM_NOT_FOUND");
        return MapExam(exam);
    }

    public async Task<ExamDto> CreateAsync(CreateExamRequest request, Guid createdById, CancellationToken cancellationToken = default)
    {
        var level = await _levels.GetByIdAsync(request.HskLevelId, cancellationToken);
        if (level is null)
            throw AppException.NotFound("HSK level not found.", "HSK_LEVEL_NOT_FOUND");

        var exam = new Exam(request.Title, request.HskLevelId, createdById, request.DurationMinutes, request.PassScore);

        if (request.Questions is { Count: > 0 })
        {
            var requestedIds = request.Questions.Select(q => q.QuestionId).Distinct().ToList();
            var existingQuestions = await _questions.GetByIdsWithOptionsAsync(requestedIds, cancellationToken);
            var existingSet = existingQuestions.Where(q => q.IsActive).Select(q => q.Id).ToHashSet();

            foreach (var item in request.Questions)
            {
                if (!existingSet.Contains(item.QuestionId))
                    throw AppException.NotFound($"Question '{item.QuestionId}' not found or inactive.", "QUESTION_NOT_FOUND");

                exam.AddQuestion(item.QuestionId, item.Points);
            }
        }

        await _exams.AddAsync(exam, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return MapExam(exam);
    }

    public async Task<ExamDto> UpdateAsync(Guid id, UpdateExamRequest request, CancellationToken cancellationToken = default)
    {
        var exam = await _exams.GetByIdWithQuestionsAsync(id, cancellationToken)
            ?? throw AppException.NotFound("Exam not found.", "EXAM_NOT_FOUND");

        exam.UpdateDetails(request.Title, request.DurationMinutes, request.PassScore);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return MapExam(exam);
    }

    public async Task<ExamDto> AddQuestionAsync(Guid examId, AddExamQuestionRequest request, CancellationToken cancellationToken = default)
    {
        var exam = await _exams.GetByIdWithQuestionsAsync(examId, cancellationToken)
            ?? throw AppException.NotFound("Exam not found.", "EXAM_NOT_FOUND");

        var question = await _questions.GetByIdWithOptionsAsync(request.QuestionId, cancellationToken);
        if (question is null || !question.IsActive)
            throw AppException.NotFound("Question not found or inactive.", "QUESTION_NOT_FOUND");

        exam.AddQuestion(question.Id, request.Points);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return MapExam(exam);
    }

    public async Task<ExamDto> RemoveQuestionAsync(Guid examId, Guid questionId, CancellationToken cancellationToken = default)
    {
        var exam = await _exams.GetByIdWithQuestionsAsync(examId, cancellationToken)
            ?? throw AppException.NotFound("Exam not found.", "EXAM_NOT_FOUND");

        exam.RemoveQuestion(questionId);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return MapExam(exam);
    }

    public async Task<ExamDto> PublishAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var exam = await _exams.GetByIdWithQuestionsAsync(id, cancellationToken)
            ?? throw AppException.NotFound("Exam not found.", "EXAM_NOT_FOUND");

        exam.Publish();
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return MapExam(exam);
    }

    public async Task<IReadOnlyList<ExamSessionDto>> GetSessionsAsync(CancellationToken cancellationToken = default)
    {
        var now = _clock.UtcNow;
        var sessions = await _sessions.GetAllWithExamAsync(cancellationToken);

        return sessions
            .OrderByDescending(s => s.StartTimeUtc)
            .Select(s => new ExamSessionDto(
                s.Id,
                s.ExamId,
                s.Exam?.Title ?? string.Empty,
                s.AccessCode,
                s.StartTimeUtc,
                s.EndTimeUtc,
                s.MaxAttempts,
                s.Exam?.DurationMinutes ?? 0,
                s.IsOpenAt(now)))
            .ToList();
    }

    public async Task<ExamSessionDto> CreateSessionAsync(CreateExamSessionRequest request, CancellationToken cancellationToken = default)
    {
        var exam = await _exams.GetByIdWithQuestionsAsync(request.ExamId, cancellationToken)
            ?? throw AppException.NotFound("Exam not found.", "EXAM_NOT_FOUND");

        if (exam.Status == ExamStatus.Draft)
            throw AppException.Conflict("Exam must be published before opening an exam session.", "QT03");

        var normalizedCode = request.AccessCode.Trim().ToUpperInvariant();
        if (await _sessions.AccessCodeExistsAsync(normalizedCode, cancellationToken))
            throw AppException.Conflict("An exam session with this access code already exists.", "QT05");

        var session = new ExamSession(exam.Id, normalizedCode, request.StartTimeUtc.ToUniversalTime(), request.EndTimeUtc.ToUniversalTime(), request.MaxAttempts);
        await _sessions.AddAsync(session, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return new ExamSessionDto(
            session.Id,
            session.ExamId,
            exam.Title,
            session.AccessCode,
            session.StartTimeUtc,
            session.EndTimeUtc,
            session.MaxAttempts,
            exam.DurationMinutes,
            session.IsOpenAt(_clock.UtcNow));
    }

    private static ExamDto MapExam(Exam exam) => new(
        exam.Id,
        exam.Title,
        exam.HskLevelId,
        exam.DurationMinutes,
        exam.PassScore,
        exam.TotalScore,
        exam.Status.ToString(),
        exam.Questions
            .OrderBy(q => q.OrderIndex)
            .Select(q => new ExamQuestionDto(q.QuestionId, q.OrderIndex, q.Points))
            .ToList());
}
