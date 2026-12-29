using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Application.Questions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HskMockHub.Api.Controllers;

[ApiController]
[Route("api/hsk-levels")]
public class HskLevelsController(IQuestionService questionService, ICacheService cache) : ControllerBase
{
    private const string CacheKey = "hsk_levels:all";

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IReadOnlyList<HskLevelDto>>> GetAll(CancellationToken cancellationToken)
    {
        var cached = await cache.GetAsync<IReadOnlyList<HskLevelDto>>(CacheKey, cancellationToken);
        if (cached is not null)
        {
            Response.Headers["X-Cache"] = "HIT";
            return Ok(cached);
        }

        var levels = await questionService.GetHskLevelsAsync(cancellationToken);
        await cache.SetAsync(CacheKey, levels, TimeSpan.FromMinutes(30), cancellationToken);
        Response.Headers["X-Cache"] = "MISS";
        return Ok(levels);
    }
}
