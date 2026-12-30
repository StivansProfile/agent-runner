using Claims.Api.Contracts;
using Claims.Api.Infrastructure;
using Claims.Api.Models;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Claims.Api.Endpoints;

public static class AdminEndpoints
{
    private static readonly ClaimStage[] FinishedStages = [ClaimStage.Paid, ClaimStage.Closed];

    public static IEndpointRouteBuilder MapAdminEndpoints(this IEndpointRouteBuilder app)
    {
        // TODO: require the Admin role once sign-in exists.
        var group = app.MapGroup("/api/admin").WithTags("Admin");

        group.MapGet("/claims/stuck", GetStuckClaims);
        group.MapPost("/claims/{claimNumber}/restart", RestartClaim);

        return app;
    }

    /// <summary>Unfinished claims that have not moved for longer than the given number of minutes.</summary>
    private static Ok<ClaimSummary[]> GetStuckClaims(IClaimStore store, TimeProvider clock, int olderThanMinutes = 60)
    {
        var cutoff = clock.GetUtcNow().AddMinutes(-Math.Clamp(olderThanMinutes, 1, 60 * 24 * 30));
        var stuck = store.List(c => !FinishedStages.Contains(c.Stage) && c.UpdatedAt < cutoff);
        return TypedResults.Ok(stuck.Select(c => c.ToSummary()).ToArray());
    }

    private static Results<Accepted, NotFound> RestartClaim(string claimNumber, IClaimStore store, IAuditLog audit, ICurrentUser user)
    {
        if (store.Find(claimNumber) is not { } claim)
        {
            return TypedResults.NotFound();
        }

        // TODO: re-enqueue the claim's last unfinished step.
        audit.Append(claim.Id, "ClaimRestarted", ActorType.Admin, user.Id);
        return TypedResults.Accepted((string?)null);
    }
}
