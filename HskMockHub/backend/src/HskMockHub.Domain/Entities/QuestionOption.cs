using HskMockHub.Domain.Exceptions;

namespace HskMockHub.Domain.Entities;

public class QuestionOption : BaseEntity
{
    public Guid QuestionId { get; private set; }
    public string Content { get; private set; } = string.Empty;
    public bool IsCorrect { get; private set; }
    public int DisplayOrder { get; private set; }

    protected QuestionOption() { }

    public QuestionOption(Guid questionId, string content, bool isCorrect, int displayOrder)
    {
        if (string.IsNullOrWhiteSpace(content))
            throw new DomainException("Option content is required.", "QT02");

        QuestionId = questionId;
        Content = content.Trim();
        IsCorrect = isCorrect;
        DisplayOrder = displayOrder;
    }
}
