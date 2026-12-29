using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Enums;

namespace HskMockHub.Application.Common.Interfaces;

public interface IQuestionRepository
{
    Task<Question?> GetByIdWithOptionsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Question>> GetByIdsWithOptionsAsync(IEnumerable<Guid> ids, CancellationToken cancellationToken = default);
    Task<(IReadOnlyList<Question> Items, int TotalCount)> GetPagedAsync(
        Guid? hskLevelId,
        QuestionSkill? skill,
        string? search,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Question>> GetPracticeAsync(
        Guid? hskLevelId,
        QuestionSkill? skill,
        int limit,
        CancellationToken cancellationToken = default);
    Task AddAsync(Question question, CancellationToken cancellationToken = default);
}
