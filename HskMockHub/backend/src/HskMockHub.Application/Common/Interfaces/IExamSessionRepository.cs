using HskMockHub.Domain.Entities;

namespace HskMockHub.Application.Common.Interfaces;

public interface IExamSessionRepository
{
    Task<ExamSession?> GetByIdWithExamAsync(Guid id, CancellationToken cancellationToken = default);
    Task<ExamSession?> GetByAccessCodeWithExamAsync(string accessCode, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<ExamSession>> GetAllWithExamAsync(CancellationToken cancellationToken = default);
    Task<bool> AccessCodeExistsAsync(string accessCode, CancellationToken cancellationToken = default);
    Task AddAsync(ExamSession session, CancellationToken cancellationToken = default);
}
