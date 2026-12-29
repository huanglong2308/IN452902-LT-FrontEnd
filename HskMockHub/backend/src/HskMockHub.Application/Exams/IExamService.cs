using HskMockHub.Application.Common.Models;

namespace HskMockHub.Application.Exams;

public interface IExamService
{
    Task<PagedResult<ExamDto>> GetPagedAsync(Guid? hskLevelId, int page = 1, int pageSize = 10, CancellationToken cancellationToken = default);
    Task<ExamDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<ExamDto> CreateAsync(CreateExamRequest request, Guid createdById, CancellationToken cancellationToken = default);
    Task<ExamDto> UpdateAsync(Guid id, UpdateExamRequest request, CancellationToken cancellationToken = default);
    Task<ExamDto> AddQuestionAsync(Guid examId, AddExamQuestionRequest request, CancellationToken cancellationToken = default);
    Task<ExamDto> RemoveQuestionAsync(Guid examId, Guid questionId, CancellationToken cancellationToken = default);
    Task<ExamDto> PublishAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<ExamSessionDto>> GetSessionsAsync(CancellationToken cancellationToken = default);
    Task<ExamSessionDto> CreateSessionAsync(CreateExamSessionRequest request, CancellationToken cancellationToken = default);
}
