using HskMockHub.Application.Common.Models;
using HskMockHub.Domain.Enums;

namespace HskMockHub.Application.Questions;

public interface IQuestionService
{
    Task<IReadOnlyList<HskLevelDto>> GetHskLevelsAsync(CancellationToken cancellationToken = default);
    Task<PagedResult<QuestionDto>> GetPagedAsync(
        Guid? hskLevelId,
        QuestionSkill? skill,
        string? search,
        int page = 1,
        int pageSize = 10,
        CancellationToken cancellationToken = default);
    Task<QuestionDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<QuestionDto> CreateAsync(CreateQuestionRequest request, Guid createdById, CancellationToken cancellationToken = default);
    Task<QuestionDto> UpdateAsync(Guid id, UpdateQuestionRequest request, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<PracticeQuestionDto>> GetPracticeQuestionsAsync(
        Guid? hskLevelId,
        QuestionSkill? skill,
        int limit = 10,
        bool includePinyin = true,
        CancellationToken cancellationToken = default);
}
