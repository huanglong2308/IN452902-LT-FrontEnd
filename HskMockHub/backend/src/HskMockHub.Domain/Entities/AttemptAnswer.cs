using HskMockHub.Domain.Exceptions;

namespace HskMockHub.Domain.Entities;

public class AttemptAnswer : BaseEntity
{
    public Guid AttemptId { get; private set; }
    public Guid QuestionId { get; private set; }
    public Guid SelectedOptionId { get; private set; }
    public bool IsCorrect { get; private set; }

    protected AttemptAnswer() { }

    public AttemptAnswer(Guid attemptId, Guid questionId, Guid selectedOptionId)
    {
        if (questionId == Guid.Empty || selectedOptionId == Guid.Empty)
            throw new DomainException("Question ID and selected option ID are required.", "QT08");

        AttemptId = attemptId;
        QuestionId = questionId;
        SelectedOptionId = selectedOptionId;
    }

    internal void UpdateSelection(Guid selectedOptionId)
    {
        if (selectedOptionId == Guid.Empty)
            throw new DomainException("Selected option ID is required.", "QT08");

        SelectedOptionId = selectedOptionId;
    }

    internal void MarkResult(bool isCorrect) => IsCorrect = isCorrect;
}
