using HskMockHub.Domain.Exceptions;

namespace HskMockHub.Domain.Entities;

public class ExamSession : BaseEntity
{
    public Guid ExamId { get; private set; }
    public string AccessCode { get; private set; } = string.Empty;
    public DateTime StartTimeUtc { get; private set; }
    public DateTime EndTimeUtc { get; private set; }
    public int MaxAttempts { get; private set; }

    public Exam? Exam { get; private set; }

    protected ExamSession() { }

    public ExamSession(Guid examId, string accessCode, DateTime startTimeUtc, DateTime endTimeUtc, int maxAttempts = 1)
    {
        if (examId == Guid.Empty)
            throw new DomainException("Exam ID is required.", "QT05");

        if (string.IsNullOrWhiteSpace(accessCode))
            throw new DomainException("Access code is required.", "QT05");

        if (endTimeUtc <= startTimeUtc)
            throw new DomainException("Session end time must be after start time.", "QT05");

        if (maxAttempts < 1)
            throw new DomainException("Max attempts must be at least 1.", "QT06");

        ExamId = examId;
        AccessCode = accessCode.Trim().ToUpperInvariant();
        StartTimeUtc = startTimeUtc;
        EndTimeUtc = endTimeUtc;
        MaxAttempts = maxAttempts;
    }

    public bool IsOpenAt(DateTime utcNow) => utcNow >= StartTimeUtc && utcNow <= EndTimeUtc;

    public void EnsureCanJoin(string accessCode, DateTime utcNow)
    {
        if (string.IsNullOrWhiteSpace(accessCode) ||
            !string.Equals(AccessCode, accessCode.Trim(), StringComparison.OrdinalIgnoreCase))
        {
            throw new DomainException("Invalid exam session access code.", "QT05", isConflict: true);
        }

        if (!IsOpenAt(utcNow))
        {
            throw new DomainException("Exam session access code is only valid during the scheduled window.", "QT05", isConflict: true);
        }
    }
}
