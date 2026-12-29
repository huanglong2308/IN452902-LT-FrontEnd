using HskMockHub.Api.Extensions;
using HskMockHub.Application.Common.Models;
using HskMockHub.Application.Exams;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HskMockHub.Api.Controllers;

[ApiController]
[Route("api/exams")]
[Authorize(Roles = "Teacher,Admin")]
public class ExamsController(IExamService examService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<ExamDto>>> GetPaged(
        [FromQuery] Guid? hskLevelId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        var result = await examService.GetPagedAsync(hskLevelId, page, pageSize, cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ExamDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var exam = await examService.GetByIdAsync(id, cancellationToken);
        return Ok(exam);
    }

    [HttpPost]
    public async Task<ActionResult<ExamDto>> Create([FromBody] CreateExamRequest request, CancellationToken cancellationToken)
    {
        var created = await examService.CreateAsync(request, User.GetUserId(), cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ExamDto>> Update(Guid id, [FromBody] UpdateExamRequest request, CancellationToken cancellationToken)
    {
        var updated = await examService.UpdateAsync(id, request, cancellationToken);
        return Ok(updated);
    }

    [HttpPost("{id:guid}/questions")]
    public async Task<ActionResult<ExamDto>> AddQuestion(Guid id, [FromBody] AddExamQuestionRequest request, CancellationToken cancellationToken)
    {
        var updated = await examService.AddQuestionAsync(id, request, cancellationToken);
        return Ok(updated);
    }

    [HttpDelete("{id:guid}/questions/{questionId:guid}")]
    public async Task<ActionResult<ExamDto>> RemoveQuestion(Guid id, Guid questionId, CancellationToken cancellationToken)
    {
        var updated = await examService.RemoveQuestionAsync(id, questionId, cancellationToken);
        return Ok(updated);
    }

    [HttpPost("{id:guid}/publish")]
    public async Task<ActionResult<ExamDto>> Publish(Guid id, CancellationToken cancellationToken)
    {
        var updated = await examService.PublishAsync(id, cancellationToken);
        return Ok(updated);
    }
}
