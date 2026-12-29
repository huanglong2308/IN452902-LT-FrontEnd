using HskMockHub.Domain.Entities;

namespace HskMockHub.Application.Common.Interfaces;

public interface IExamRepository
{
    Task<Exam?> GetByIdWithQuestionsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<(IReadOnlyList<Exam> Items, int TotalCount)> GetPagedAsync(
        Guid? hskLevelId,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default);
    Task AddAsync(Exam exam, CancellationToken cancellationToken = default);
}
