using System.Security.Cryptography;
using HskMockHub.Application.Common.Exceptions;
using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Enums;

namespace HskMockHub.Application.Attempts;

public class AttemptService : IAttemptService
{
    private readonly IExamSessionRepository _sessions;
    private readonly IExamRepository _exams;
    private readonly IQuestionRepository _questions;
    private readonly IAttemptRepository _attempts;
    private readonly IUserRepository _users;
    private readonly IHskLevelRepository _hskLevels;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IQrCodeGenerator _qrCodeGenerator;
    private readonly IDateTimeProvider _clock;

    public AttemptService(
        IExamSessionRepository sessions,
        IExamRepository exams,
        IQuestionRepository questions,
        IAttemptRepository attempts,
        IUserRepository users,
        IHskLevelRepository hskLevels,
        IUnitOfWork unitOfWork,
        IQrCodeGenerator qrCodeGenerator,
        IDateTimeProvider clock)
    {
        _sessions = sessions;
        _exams = exams;
        _questions = questions;
        _attempts = attempts;
        _users = users;
        _hskLevels = hskLevels;
        _unitOfWork = unitOfWork;
        _qrCodeGenerator = qrCodeGenerator;
        _clock = clock;
    }

    public async Task<AttemptSessionViewDto> JoinAsync(JoinAttemptRequest request, Guid studentId, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.AccessCode))
            throw AppException.BadRequest("Access code is required.", "QT05");

        var normalizedCode = request.AccessCode.Trim().ToUpperInvariant();
        var session = await _sessions.GetByAccessCodeWithExamAsync(normalizedCode, cancellationToken)
            ?? throw AppException.NotFound("Exam session not found for this access code.", "QT05");

        var now = _clock.UtcNow;
        session.EnsureCanJoin(normalizedCode, now);

        var exam = await _exams.GetByIdWithQuestionsAsync(session.ExamId, cancellationToken)
            ?? throw AppException.NotFound("Exam not found.", "EXAM_NOT_FOUND");

        if (exam.Status == ExamStatus.Draft)
            throw AppException.Conflict("This exam is not published yet.", "QT03");

        var attemptCount = await _attempts.CountBySessionAndStudentAsync(session.Id, studentId, cancellationToken);
        if (attemptCount >= session.MaxAttempts)
            throw AppException.Conflict($"Maximum attempts ({session.MaxAttempts}) reached for this exam session.", "QT06");

        // QT04: Lock exam once a student starts taking it so questions cannot be altered.
        if (exam.Status == ExamStatus.Published)
            exam.Lock();

        var attempt = new Attempt(session.Id, studentId, now, exam.DurationMinutes, session.EndTimeUtc);
        await _attempts.AddAsync(attempt, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return await BuildAttemptViewAsync(attempt, session, exam, cancellationToken);
    }

    public async Task<AttemptSessionViewDto> GetActiveViewAsync(Guid attemptId, Guid studentId, CancellationToken cancellationToken = default)
    {
        var attempt = await _attempts.GetByIdWithAnswersAsync(attemptId, cancellationToken)
            ?? throw AppException.NotFound("Attempt not found.", "ATTEMPT_NOT_FOUND");

        if (attempt.StudentId != studentId)
            throw AppException.Forbidden("You can only view your own attempt.", "FORBIDDEN");

        var session = await _sessions.GetByIdWithExamAsync(attempt.ExamSessionId, cancellationToken)
            ?? throw AppException.NotFound("Exam session not found.", "SESSION_NOT_FOUND");

        var exam = await _exams.GetByIdWithQuestionsAsync(session.ExamId, cancellationToken)
            ?? throw AppException.NotFound("Exam not found.", "EXAM_NOT_FOUND");

        return await BuildAttemptViewAsync(attempt, session, exam, cancellationToken);
    }

    public async Task SaveAnswerAsync(Guid attemptId, SaveAnswerRequest request, Guid studentId, CancellationToken cancellationToken = default)
    {
        var attempt = await _attempts.GetByIdWithAnswersAsync(attemptId, cancellationToken)
            ?? throw AppException.NotFound("Attempt not found.", "ATTEMPT_NOT_FOUND");

        if (attempt.StudentId != studentId)
            throw AppException.Forbidden("You can only modify your own attempt.", "FORBIDDEN");

        var session = await _sessions.GetByIdWithExamAsync(attempt.ExamSessionId, cancellationToken)
            ?? throw AppException.NotFound("Exam session not found.", "SESSION_NOT_FOUND");

        var exam = await _exams.GetByIdWithQuestionsAsync(session.ExamId, cancellationToken)
            ?? throw AppException.NotFound("Exam not found.", "EXAM_NOT_FOUND");

        if (!exam.Questions.Any(q => q.QuestionId == request.QuestionId))
            throw AppException.BadRequest("Question does not belong to this exam.", "QT08");

        var question = await _questions.GetByIdWithOptionsAsync(request.QuestionId, cancellationToken)
            ?? throw AppException.NotFound("Question not found.", "QUESTION_NOT_FOUND");

        if (!question.Options.Any(o => o.Id == request.SelectedOptionId))
            throw AppException.BadRequest("Selected option does not belong to this question.", "QT08");

        var newAnswer = attempt.SaveAnswer(request.QuestionId, request.SelectedOptionId, _clock.UtcNow, session.EndTimeUtc);
        if (newAnswer is not null)
            await _attempts.AddAnswerAsync(newAnswer, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    public async Task<AttemptDetailResultDto> SubmitAsync(Guid attemptId, Guid studentId, CancellationToken cancellationToken = default)
    {
        var attempt = await _attempts.GetByIdWithAnswersAsync(attemptId, cancellationToken)
            ?? throw AppException.NotFound("Attempt not found.", "ATTEMPT_NOT_FOUND");

        if (attempt.StudentId != studentId)
            throw AppException.Forbidden("You can only submit your own attempt.", "FORBIDDEN");

        var session = await _sessions.GetByIdWithExamAsync(attempt.ExamSessionId, cancellationToken)
            ?? throw AppException.NotFound("Exam session not found.", "SESSION_NOT_FOUND");

        var exam = await _exams.GetByIdWithQuestionsAsync(session.ExamId, cancellationToken)
            ?? throw AppException.NotFound("Exam not found.", "EXAM_NOT_FOUND");

        var questionIds = exam.Questions.Select(q => q.QuestionId).ToList();
        var questions = await _questions.GetByIdsWithOptionsAsync(questionIds, cancellationToken);
        var correctOptionByQuestionId = questions.ToDictionary(
            q => q.Id,
            q => q.Options.First(o => o.IsCorrect).Id);

        attempt.Submit(_clock.UtcNow, session.EndTimeUtc);
        var verificationToken = GenerateVerificationToken();
        attempt.Grade(exam.Questions, correctOptionByQuestionId, exam.PassScore, verificationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return BuildDetailResult(attempt, exam, questions);
    }

    public async Task<IReadOnlyList<AttemptSummaryDto>> GetMyAttemptsAsync(Guid studentId, CancellationToken cancellationToken = default)
    {
        var attempts = await _attempts.GetByStudentAsync(studentId, cancellationToken);
        var sessions = await _sessions.GetAllWithExamAsync(cancellationToken);
        var sessionMap = sessions.ToDictionary(s => s.Id);

        return attempts
            .OrderByDescending(a => a.StartedAtUtc)
            .Select(a =>
            {
                sessionMap.TryGetValue(a.ExamSessionId, out var session);
                return new AttemptSummaryDto(
                    a.Id,
                    a.ExamSessionId,
                    session?.Exam?.Title ?? "HSK Mock Exam",
                    a.Status.ToString(),
                    a.Score,
                    a.TotalScore,
                    a.IsPassed,
                    a.StartedAtUtc,
                    a.SubmittedAtUtc,
                    a.VerificationToken);
            })
            .ToList();
    }

    public async Task<AttemptDetailResultDto> GetResultAsync(Guid attemptId, Guid requesterId, bool isPrivileged, CancellationToken cancellationToken = default)
    {
        var attempt = await _attempts.GetByIdWithAnswersAsync(attemptId, cancellationToken)
            ?? throw AppException.NotFound("Attempt not found.", "ATTEMPT_NOT_FOUND");

        if (!isPrivileged && attempt.StudentId != requesterId)
            throw AppException.Forbidden("You do not have permission to view this result.", "FORBIDDEN");

        if (attempt.Status != AttemptStatus.Graded)
            throw AppException.Conflict("This attempt has not been submitted and graded yet.", "QT08");

        var session = await _sessions.GetByIdWithExamAsync(attempt.ExamSessionId, cancellationToken)
            ?? throw AppException.NotFound("Exam session not found.", "SESSION_NOT_FOUND");

        var exam = await _exams.GetByIdWithQuestionsAsync(session.ExamId, cancellationToken)
            ?? throw AppException.NotFound("Exam not found.", "EXAM_NOT_FOUND");

        var questions = await _questions.GetByIdsWithOptionsAsync(exam.Questions.Select(q => q.QuestionId), cancellationToken);
        return BuildDetailResult(attempt, exam, questions);
    }

    public async Task<byte[]> GetResultQrPngAsync(Guid attemptId, Guid requesterId, bool isPrivileged, string publicBaseUrl, CancellationToken cancellationToken = default)
    {
        var attempt = await _attempts.GetByIdWithAnswersAsync(attemptId, cancellationToken)
            ?? throw AppException.NotFound("Attempt not found.", "ATTEMPT_NOT_FOUND");

        if (!isPrivileged && attempt.StudentId != requesterId)
            throw AppException.Forbidden("You do not have permission to access this QR code.", "FORBIDDEN");

        if (attempt.Status != AttemptStatus.Graded || string.IsNullOrWhiteSpace(attempt.VerificationToken))
            throw AppException.Conflict("QR verification is only available after the attempt is graded.", "QT08");

        var trimmedBase = publicBaseUrl.TrimEnd('/');
        var verifyUrl = $"{trimmedBase}/api/results/verify/{attempt.VerificationToken}";
        return _qrCodeGenerator.GeneratePng(verifyUrl);
    }

    public async Task<PublicResultVerificationDto> VerifyByTokenAsync(string token, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(token))
            throw AppException.NotFound("Verification token not found.", "RESULT_NOT_FOUND");

        var attempt = await _attempts.GetByVerificationTokenAsync(token.Trim(), cancellationToken)
            ?? throw AppException.NotFound("Result verification token is invalid or does not exist.", "RESULT_NOT_FOUND");

        var session = await _sessions.GetByIdWithExamAsync(attempt.ExamSessionId, cancellationToken)
            ?? throw AppException.NotFound("Exam session not found.", "SESSION_NOT_FOUND");

        var exam = await _exams.GetByIdWithQuestionsAsync(session.ExamId, cancellationToken)
            ?? throw AppException.NotFound("Exam not found.", "EXAM_NOT_FOUND");

        var student = await _users.GetByIdAsync(attempt.StudentId, cancellationToken);
        var level = await _hskLevels.GetByIdAsync(exam.HskLevelId, cancellationToken);

        return new PublicResultVerificationDto(
            MaskName(student?.FullName ?? "Student"),
            exam.Title,
            level?.Name ?? "HSK",
            attempt.Score,
            attempt.TotalScore,
            attempt.IsPassed,
            attempt.SubmittedAtUtc ?? attempt.StartedAtUtc,
            attempt.VerificationToken!);
    }

    private async Task<AttemptSessionViewDto> BuildAttemptViewAsync(Attempt attempt, ExamSession session, Exam exam, CancellationToken cancellationToken)
    {
        var questionIds = exam.Questions.Select(q => q.QuestionId).ToList();
        var questions = await _questions.GetByIdsWithOptionsAsync(questionIds, cancellationToken);
        var questionMap = questions.ToDictionary(q => q.Id);
        var answerMap = attempt.Answers.ToDictionary(a => a.QuestionId, a => a.SelectedOptionId);

        var items = exam.Questions
            .OrderBy(q => q.OrderIndex)
            .Where(eq => questionMap.ContainsKey(eq.QuestionId))
            .Select(eq =>
            {
                var q = questionMap[eq.QuestionId];
                answerMap.TryGetValue(eq.QuestionId, out var selected);
                return new AttemptQuestionDto(
                    q.Id,
                    eq.OrderIndex,
                    eq.Points,
                    q.Skill.ToString(),
                    q.HanziPrompt,
                    q.Pinyin,
                    q.Options
                        .OrderBy(o => o.DisplayOrder)
                        .Select(o => new AttemptOptionDto(o.Id, o.Content, o.DisplayOrder))
                        .ToList(),
                    selected == Guid.Empty ? null : selected);
            })
            .ToList();

        return new AttemptSessionViewDto(
            attempt.Id,
            session.Id,
            exam.Title,
            attempt.StartedAtUtc,
            attempt.DeadlineAtUtc,
            session.EndTimeUtc,
            attempt.Status.ToString(),
            items);
    }

    private static AttemptDetailResultDto BuildDetailResult(Attempt attempt, Exam exam, IReadOnlyList<Question> questions)
    {
        var questionMap = questions.ToDictionary(q => q.Id);
        var answerMap = attempt.Answers.ToDictionary(a => a.QuestionId);

        var items = exam.Questions
            .OrderBy(q => q.OrderIndex)
            .Where(eq => questionMap.ContainsKey(eq.QuestionId))
            .Select(eq =>
            {
                var q = questionMap[eq.QuestionId];
                var correctOptionId = q.Options.First(o => o.IsCorrect).Id;
                answerMap.TryGetValue(eq.QuestionId, out var answer);
                return new AttemptReviewItemDto(
                    q.Id,
                    q.HanziPrompt,
                    q.Pinyin,
                    q.Explanation,
                    answer?.SelectedOptionId,
                    correctOptionId,
                    answer?.IsCorrect ?? false);
            })
            .ToList();

        return new AttemptDetailResultDto(
            attempt.Id,
            exam.Title,
            attempt.Status.ToString(),
            attempt.Score,
            attempt.TotalScore,
            attempt.IsPassed,
            attempt.StartedAtUtc,
            attempt.SubmittedAtUtc,
            attempt.VerificationToken,
            items);
    }

    private static string GenerateVerificationToken()
    {
        var bytes = RandomNumberGenerator.GetBytes(16);
        return Convert.ToHexString(bytes).ToLowerInvariant();
    }

    private static string MaskName(string fullName)
    {
        var parts = fullName.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length <= 1)
            return fullName.Length <= 2 ? "***" : $"{fullName[0]}***{fullName[^1]}";

        return string.Join(' ', parts.Select((part, index) =>
            index == parts.Length - 1 ? part : $"{part[0]}."));
    }
}
