using HskMockHub.Domain.Entities;

namespace HskMockHub.Application.Common.Interfaces;

public interface IAttemptRepository
{
    Task<Attempt?> GetByIdWithAnswersAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Attempt?> GetByVerificationTokenAsync(string token, CancellationToken cancellationToken = default);
    Task<int> CountBySessionAndStudentAsync(Guid sessionId, Guid studentId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Attempt>> GetByStudentAsync(Guid studentId, CancellationToken cancellationToken = default);
    Task AddAsync(Attempt attempt, CancellationToken cancellationToken = default);
    Task AddAnswerAsync(AttemptAnswer answer, CancellationToken cancellationToken = default);
}
