using HskMockHub.Application.Questions;
using HskMockHub.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HskMockHub.Api.Controllers;

[ApiController]
[Route("api/practice")]
public class PracticeController(IQuestionService questionService) : ControllerBase
{
    [HttpGet("questions")]
    [AllowAnonymous]
    public async Task<ActionResult<IReadOnlyList<PracticeQuestionDto>>> GetPracticeQuestions(
        [FromQuery] Guid? hskLevelId,
        [FromQuery] QuestionSkill? skill,
        [FromQuery] int limit = 10,
        [FromQuery] bool includePinyin = true,
        CancellationToken cancellationToken = default)
    {
        var items = await questionService.GetPracticeQuestionsAsync(hskLevelId, skill, limit, includePinyin, cancellationToken);
        return Ok(items);
    }
}
