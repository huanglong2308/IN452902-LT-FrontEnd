using HskMockHub.Domain.Exceptions;

namespace HskMockHub.Domain.Entities;

public class ExamQuestion
{
    public Guid ExamId { get; private set; }
    public Guid QuestionId { get; private set; }
    public int OrderIndex { get; private set; }
    public int Points { get; private set; }

    public Question? Question { get; private set; }

    protected ExamQuestion() { }

    public ExamQuestion(Guid examId, Guid questionId, int orderIndex, int points)
    {
        if (points <= 0)
            throw new DomainException("Question points must be greater than zero.", "QT03");

        if (orderIndex < 1)
            throw new DomainException("Order index must be at least 1.", "QT03");

        ExamId = examId;
        QuestionId = questionId;
        OrderIndex = orderIndex;
        Points = points;
    }
}
