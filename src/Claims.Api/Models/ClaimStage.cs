namespace Claims.Api.Models;

/// <summary>Stages a claim moves through (T1).</summary>
public enum ClaimStage
{
    Submitted,
    Checking,
    Investigating,
    AwaitingDecision,
    AwaitingDriverInfo,
    Approved,
    Rejected,
    Challenged,
    Paid,
    Closed,
}

/// <summary>The allowed moves between stages. Anything not listed is refused.</summary>
public static class ClaimStageTransitions
{
    private static readonly Dictionary<ClaimStage, ClaimStage[]> Allowed = new()
    {
        [ClaimStage.Submitted] = [ClaimStage.Checking],
        [ClaimStage.Checking] = [ClaimStage.Investigating, ClaimStage.AwaitingDecision],
        [ClaimStage.Investigating] = [ClaimStage.AwaitingDecision],
        [ClaimStage.AwaitingDecision] = [ClaimStage.Approved, ClaimStage.Rejected, ClaimStage.AwaitingDriverInfo],
        [ClaimStage.AwaitingDriverInfo] = [ClaimStage.Checking, ClaimStage.AwaitingDecision, ClaimStage.Closed],
        [ClaimStage.Approved] = [ClaimStage.Paid],
        [ClaimStage.Rejected] = [ClaimStage.Challenged, ClaimStage.Closed],
        [ClaimStage.Challenged] = [ClaimStage.Approved, ClaimStage.Rejected],
        [ClaimStage.Paid] = [ClaimStage.Closed],
        [ClaimStage.Closed] = [],
    };

    public static bool CanMove(ClaimStage from, ClaimStage to) =>
        Allowed.TryGetValue(from, out var targets) && targets.Contains(to);

    public static IReadOnlyList<ClaimStage> NextStages(ClaimStage from) =>
        Allowed.TryGetValue(from, out var targets) ? targets : [];
}
