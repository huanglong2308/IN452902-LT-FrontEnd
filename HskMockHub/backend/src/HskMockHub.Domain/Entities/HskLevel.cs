using HskMockHub.Domain.Exceptions;

namespace HskMockHub.Domain.Entities;

public class HskLevel : BaseEntity
{
    public int LevelNumber { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public int DefaultPassPercent { get; private set; }

    protected HskLevel() { }

    public HskLevel(int levelNumber, string name, string description = "", int defaultPassPercent = 60)
    {
        if (levelNumber is < 1 or > 6)
            throw new DomainException("HSK level number must be between 1 and 6.");

        if (string.IsNullOrWhiteSpace(name))
            throw new DomainException("HSK level name is required.");

        if (defaultPassPercent is < 1 or > 100)
            throw new DomainException("Default pass percent must be between 1 and 100.");

        LevelNumber = levelNumber;
        Name = name.Trim();
        Description = description.Trim();
        DefaultPassPercent = defaultPassPercent;
    }
}
