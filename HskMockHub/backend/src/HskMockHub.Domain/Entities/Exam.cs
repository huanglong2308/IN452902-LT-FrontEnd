using HskMockHub.Domain.Enums;
using HskMockHub.Domain.Exceptions;

namespace HskMockHub.Domain.Entities;

public class Exam : BaseEntity
{
    private readonly List<ExamQuestion> _questions = new();

    public string Title { get; private set; } = string.Empty;
    public Guid HskLevelId { get; private set; }
    public Guid CreatedById { get; private set; }
    public int DurationMinutes { get; private set; }
    public int PassScore { get; private set; }
    public ExamStatus Status { get; private set; } = ExamStatus.Draft;

    public IReadOnlyCollection<ExamQuestion> Questions => _questions.AsReadOnly();
    public int TotalScore => _questions.Sum(q => q.Points);

    protected Exam() { }

    public Exam(string title, Guid hskLevelId, Guid createdById, int durationMinutes, int passScore)
    {
        if (hskLevelId == Guid.Empty)
            throw new DomainException("HSK level is required.", "QT03");

        if (createdById == Guid.Empty)
            throw new DomainException("Creator user is required.", "QT03");

        UpdateDetails(title, durationMinutes, passScore);
        HskLevelId = hskLevelId;
        CreatedById = createdById;
        Status = ExamStatus.Draft;
    }

    public void UpdateDetails(string title, int durationMinutes, int passScore)
    {
        EnsureNotLocked();

        if (string.IsNullOrWhiteSpace(title))
            throw new DomainException("Exam title is required.", "QT03");

        if (durationMinutes <= 0)
            throw new DomainException("Exam duration must be greater than zero minutes.", "QT03");

        if (passScore < 0)
            throw new DomainException("Pass score cannot be negative.", "QT03");

        Title = title.Trim();
        DurationMinutes = durationMinutes;
        PassScore = passScore;
    }

    public void AddQuestion(Guid questionId, int points = 1)
    {
        EnsureNotLocked();

        if (questionId == Guid.Empty)
            throw new DomainException("Question ID is required.", "QT03");

        if (_questions.Any(q => q.QuestionId == questionId))
            throw new DomainException("This question is already in the exam.", "QT03", isConflict: true);

        _questions.Add(new ExamQuestion(Id, questionId, _questions.Count + 1, points));
    }

    public void RemoveQuestion(Guid questionId)
    {
        EnsureNotLocked();

        var existing = _questions.FirstOrDefault(q => q.QuestionId == questionId)
            ?? throw new DomainException("Question not found in this exam.", "QT03");

        _questions.Remove(existing);
    }

    public void Publish()
    {
        EnsureNotLocked();

        if (_questions.Count == 0)
            throw new DomainException("An exam must contain at least 1 question before publishing.", "QT03");

        if (PassScore > TotalScore)
            throw new DomainException("Pass score cannot exceed the total score of the exam.", "QT03");

        Status = ExamStatus.Published;
    }

    public void Lock()
    {
        if (Status == ExamStatus.Draft)
            throw new DomainException("Cannot lock an exam that has not been published.", "QT04", isConflict: true);

        Status = ExamStatus.Locked;
    }

    private void EnsureNotLocked()
    {
        if (Status == ExamStatus.Locked)
            throw new DomainException("Cannot modify questions or details of a locked exam.", "QT04", isConflict: true);
    }
}
