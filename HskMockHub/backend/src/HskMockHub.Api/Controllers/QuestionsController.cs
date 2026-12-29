using HskMockHub.Api.Extensions;
using HskMockHub.Application.Common.Models;
using HskMockHub.Application.Questions;
using HskMockHub.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HskMockHub.Api.Controllers;

[ApiController]
[Route("api/questions")]
[Authorize(Roles = "Teacher,Admin")]
public class QuestionsController(IQuestionService questionService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<QuestionDto>>> GetPaged(
        [FromQuery] Guid? hskLevelId,
        [FromQuery] QuestionSkill? skill,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        var result = await questionService.GetPagedAsync(hskLevelId, skill, search, page, pageSize, cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<QuestionDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var result = await questionService.GetByIdAsync(id, cancellationToken);
        return Ok(result);
    }

    [HttpPost]
    public async Task<ActionResult<QuestionDto>> Create([FromBody] CreateQuestionRequest request, CancellationToken cancellationToken)
    {
        var created = await questionService.CreateAsync(request, User.GetUserId(), cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<QuestionDto>> Update(Guid id, [FromBody] UpdateQuestionRequest request, CancellationToken cancellationToken)
    {
        var updated = await questionService.UpdateAsync(id, request, cancellationToken);
        return Ok(updated);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await questionService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
