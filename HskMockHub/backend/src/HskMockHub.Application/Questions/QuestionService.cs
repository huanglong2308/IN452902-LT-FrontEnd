using HskMockHub.Application.Common.Exceptions;
using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Application.Common.Models;
using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Enums;

namespace HskMockHub.Application.Questions;

public class QuestionService : IQuestionService
{
    private readonly IHskLevelRepository _hskLevels;
    private readonly IQuestionRepository _questions;
    private readonly IUnitOfWork _unitOfWork;

    public QuestionService(
        IHskLevelRepository hskLevels,
        IQuestionRepository questions,
        IUnitOfWork unitOfWork)
    {
        _hskLevels = hskLevels;
        _questions = questions;
        _unitOfWork = unitOfWork;
    }

    public async Task<IReadOnlyList<HskLevelDto>> GetHskLevelsAsync(CancellationToken cancellationToken = default)
    {
        var levels = await _hskLevels.GetAllAsync(cancellationToken);
        return levels
            .OrderBy(l => l.LevelNumber)
            .Select(l => new HskLevelDto(l.Id, l.LevelNumber, l.Name, l.Description, l.DefaultPassPercent))
            .ToList();
    }

    public async Task<PagedResult<QuestionDto>> GetPagedAsync(
        Guid? hskLevelId,
        QuestionSkill? skill,
        string? search,
        int page = 1,
        int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        var safePage = page < 1 ? 1 : page;
        var safePageSize = pageSize is < 1 or > 50 ? 10 : pageSize;

        var (items, totalCount) = await _questions.GetPagedAsync(
            hskLevelId,
            skill,
            search?.Trim(),
            safePage,
            safePageSize,
            cancellationToken);

        return new PagedResult<QuestionDto>(
            items.Select(MapToDto).ToList(),
            totalCount,
            safePage,
            safePageSize);
    }

    public async Task<QuestionDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var question = await _questions.GetByIdWithOptionsAsync(id, cancellationToken)
            ?? throw AppException.NotFound("Question not found.", "QUESTION_NOT_FOUND");

        return MapToDto(question);
    }

    public async Task<QuestionDto> CreateAsync(CreateQuestionRequest request, Guid createdById, CancellationToken cancellationToken = default)
    {
        var level = await _hskLevels.GetByIdAsync(request.HskLevelId, cancellationToken);
        if (level is null)
            throw AppException.NotFound("HSK level not found.", "HSK_LEVEL_NOT_FOUND");

        var question = new Question(
            request.HskLevelId,
            createdById,
            request.Skill,
            request.HanziPrompt,
            request.Pinyin,
            request.Explanation,
            request.Options.Select(o => (o.Content, o.IsCorrect)));

        await _questions.AddAsync(question, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return MapToDto(question);
    }

    public async Task<QuestionDto> UpdateAsync(Guid id, UpdateQuestionRequest request, CancellationToken cancellationToken = default)
    {
        var question = await _questions.GetByIdWithOptionsAsync(id, cancellationToken)
            ?? throw AppException.NotFound("Question not found.", "QUESTION_NOT_FOUND");

        question.UpdateContent(request.Skill, request.HanziPrompt, request.Pinyin, request.Explanation);
        question.SetOptions(request.Options.Select(o => (o.Content, o.IsCorrect)));

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return MapToDto(question);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var question = await _questions.GetByIdWithOptionsAsync(id, cancellationToken)
            ?? throw AppException.NotFound("Question not found.", "QUESTION_NOT_FOUND");

        question.Deactivate();
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<PracticeQuestionDto>> GetPracticeQuestionsAsync(
        Guid? hskLevelId,
        QuestionSkill? skill,
        int limit = 10,
        bool includePinyin = true,
        CancellationToken cancellationToken = default)
    {
        var safeLimit = limit is < 1 or > 30 ? 10 : limit;
        var items = await _questions.GetPracticeAsync(hskLevelId, skill, safeLimit, cancellationToken);

        return items.Select(q => new PracticeQuestionDto(
            q.Id,
            q.HskLevelId,
            q.Skill.ToString(),
            q.HanziPrompt,
            includePinyin ? q.Pinyin : null,
            q.Explanation,
            MapOptions(q))).ToList();
    }

    private static QuestionDto MapToDto(Question question) => new(
        question.Id,
        question.HskLevelId,
        question.Skill.ToString(),
        question.HanziPrompt,
        question.Pinyin,
        question.Explanation,
        question.IsActive,
        MapOptions(question));

    private static IReadOnlyList<QuestionOptionDto> MapOptions(Question question) =>
        question.Options
            .OrderBy(o => o.DisplayOrder)
            .Select(o => new QuestionOptionDto(o.Id, o.Content, o.IsCorrect, o.DisplayOrder))
            .ToList();
}
