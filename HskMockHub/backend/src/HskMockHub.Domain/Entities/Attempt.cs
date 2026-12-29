using HskMockHub.Domain.Enums;
using HskMockHub.Domain.Exceptions;

namespace HskMockHub.Domain.Entities;

public class Attempt : BaseEntity
{
    private readonly List<AttemptAnswer> _answers = new();

    public Guid ExamSessionId { get; private set; }
    public Guid StudentId { get; private set; }
    public DateTime StartedAtUtc { get; private set; }
    public DateTime DeadlineAtUtc { get; private set; }
    public DateTime? SubmittedAtUtc { get; private set; }
    public AttemptStatus Status { get; private set; } = AttemptStatus.InProgress;
    public int Score { get; private set; }
    public int TotalScore { get; private set; }
    public bool IsPassed { get; private set; }
    public string? VerificationToken { get; private set; }

    public IReadOnlyCollection<AttemptAnswer> Answers => _answers.AsReadOnly();

    protected Attempt() { }

    public Attempt(Guid examSessionId, Guid studentId, DateTime startedAtUtc, int durationMinutes, DateTime sessionEndTimeUtc)
    {
        if (examSessionId == Guid.Empty || studentId == Guid.Empty)
            throw new DomainException("Exam session ID and student ID are required.", "QT06");

        if (durationMinutes <= 0)
            throw new DomainException("Duration must be greater than zero.", "QT07");

        ExamSessionId = examSessionId;
        StudentId = studentId;
        StartedAtUtc = startedAtUtc;

        var computedDeadline = startedAtUtc.AddMinutes(durationMinutes);
        DeadlineAtUtc = computedDeadline < sessionEndTimeUtc ? computedDeadline : sessionEndTimeUtc;
        Status = AttemptStatus.InProgress;
    }

    public AttemptAnswer? SaveAnswer(Guid questionId, Guid selectedOptionId, DateTime utcNow, DateTime sessionEndTimeUtc)
    {
        if (Status != AttemptStatus.InProgress)
            throw new DomainException("Cannot modify answers after the attempt has been submitted.", "QT08", isConflict: true);

        if (utcNow > DeadlineAtUtc || utcNow > sessionEndTimeUtc)
            throw new DomainException("Time is up; answers can no longer be modified.", "QT07", isConflict: true);

        var existing = _answers.FirstOrDefault(a => a.QuestionId == questionId);
        if (existing is null)
        {
            var created = new AttemptAnswer(Id, questionId, selectedOptionId);
            _answers.Add(created);
            return created;
        }

        existing.UpdateSelection(selectedOptionId);
        return null;
    }

    public void Submit(DateTime utcNow, DateTime sessionEndTimeUtc)
    {
        if (Status != AttemptStatus.InProgress)
            throw new DomainException("Only an in-progress attempt can be submitted.", "QT08", isConflict: true);

        if (utcNow > DeadlineAtUtc || utcNow > sessionEndTimeUtc)
            throw new DomainException("Late submission is rejected because the deadline has passed.", "QT07", isConflict: true);

        SubmittedAtUtc = utcNow;
        Status = AttemptStatus.Submitted;
    }

    public void Grade(IEnumerable<ExamQuestion> examQuestions, IReadOnlyDictionary<Guid, Guid> correctOptionByQuestionId, int passScore, string verificationToken)
    {
        if (Status != AttemptStatus.Submitted)
            throw new DomainException("Only a submitted attempt can be graded.", "QT08", isConflict: true);

        if (string.IsNullOrWhiteSpace(verificationToken))
            throw new DomainException("Verification token is required when grading an attempt.", "QT08");

        var questionList = examQuestions.ToList();
        var earned = 0;

        foreach (var examQuestion in questionList)
        {
            var answer = _answers.FirstOrDefault(a => a.QuestionId == examQuestion.QuestionId);
            if (answer is null)
                continue;

            var isCorrect = correctOptionByQuestionId.TryGetValue(examQuestion.QuestionId, out var correctOptionId)
                && answer.SelectedOptionId == correctOptionId;

            answer.MarkResult(isCorrect);
            if (isCorrect)
                earned += examQuestion.Points;
        }

        TotalScore = questionList.Sum(q => q.Points);
        Score = earned;
        IsPassed = earned >= passScore;
        VerificationToken = verificationToken;
        Status = AttemptStatus.Graded;
    }
}
