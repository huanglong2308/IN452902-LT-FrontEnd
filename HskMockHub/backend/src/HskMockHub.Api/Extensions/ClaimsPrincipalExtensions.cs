using System.Security.Claims;
using HskMockHub.Application.Common.Exceptions;

namespace HskMockHub.Api.Extensions;

public static class ClaimsPrincipalExtensions
{
    public static Guid GetUserId(this ClaimsPrincipal user)
    {
        var raw = user.FindFirstValue(ClaimTypes.NameIdentifier) ?? user.FindFirstValue("sub");
        if (!Guid.TryParse(raw, out var id))
            throw AppException.Unauthorized("Invalid user identity claim.", "UNAUTHORIZED");

        return id;
    }

    public static bool IsPrivileged(this ClaimsPrincipal user)
        => user.IsInRole("Admin") || user.IsInRole("Teacher");
}
