using HskMockHub.Domain.Enums;
using HskMockHub.Domain.Exceptions;

namespace HskMockHub.Domain.Entities;

public class Question : BaseEntity
{
    private readonly List<QuestionOption> _options = new();

    public Guid HskLevelId { get; private set; }
    public Guid CreatedById { get; private set; }
    public QuestionSkill Skill { get; private set; }
    public string HanziPrompt { get; private set; } = string.Empty;
    public string Pinyin { get; private set; } = string.Empty;
    public string Explanation { get; private set; } = string.Empty;
    public bool IsActive { get; private set; } = true;

    public IReadOnlyCollection<QuestionOption> Options => _options.AsReadOnly();

    protected Question() { }

    public Question(
        Guid hskLevelId,
        Guid createdById,
        QuestionSkill skill,
        string hanziPrompt,
        string pinyin,
        string explanation,
        IEnumerable<(string Content, bool IsCorrect)> options)
    {
        if (hskLevelId == Guid.Empty)
            throw new DomainException("HSK level is required.", "QT02");

        if (createdById == Guid.Empty)
            throw new DomainException("Creator user is required.", "QT02");

        HskLevelId = hskLevelId;
        CreatedById = createdById;
        UpdateContent(skill, hanziPrompt, pinyin, explanation);
        SetOptions(options);
    }

    public void UpdateContent(QuestionSkill skill, string hanziPrompt, string pinyin, string explanation)
    {
        if (string.IsNullOrWhiteSpace(hanziPrompt))
            throw new DomainException("Hanzi prompt is required.", "QT02");

        Skill = skill;
        HanziPrompt = hanziPrompt.Trim();
        Pinyin = pinyin?.Trim() ?? string.Empty;
        Explanation = explanation?.Trim() ?? string.Empty;
    }

    public void SetOptions(IEnumerable<(string Content, bool IsCorrect)> options)
    {
        var list = options?.ToList() ?? [];

        if (list.Count < 2)
            throw new DomainException("A multiple-choice question must have at least 2 options.", "QT02");

        var correctCount = list.Count(o => o.IsCorrect);
        if (correctCount != 1)
            throw new DomainException("A multiple-choice question must have exactly 1 correct option.", "QT02");

        _options.Clear();
        for (var i = 0; i < list.Count; i++)
        {
            _options.Add(new QuestionOption(Id, list[i].Content, list[i].IsCorrect, i + 1));
        }
    }

    public void Deactivate() => IsActive = false;
}
