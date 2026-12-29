namespace HskMockHub.Domain.Exceptions;

public class DomainException : Exception
{
    public string RuleCode { get; }
    public bool IsConflict { get; }

    public DomainException(string message, string ruleCode = "DOMAIN_RULE", bool isConflict = false)
        : base(message)
    {
        RuleCode = ruleCode;
        IsConflict = isConflict;
    }
}
