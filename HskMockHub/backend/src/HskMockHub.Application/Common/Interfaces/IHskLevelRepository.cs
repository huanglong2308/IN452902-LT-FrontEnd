using HskMockHub.Domain.Entities;

namespace HskMockHub.Application.Common.Interfaces;

public interface IHskLevelRepository
{
    Task<IReadOnlyList<HskLevel>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<HskLevel?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
}
