namespace Claims.Api.Models;

public sealed class Claim
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    /// <summary>The number given to the driver and used to follow the claim through every part.</summary>
    public required string ClaimNumber { get; init; }

    public required string DriverId { get; init; }
    public required string PolicyNumber { get; init; }
    public required string Registration { get; init; }
    public required DateOnly AccidentDate { get; init; }
    public required string Description { get; init; }

    public ClaimStage Stage { get; private set; } = ClaimStage.Submitted;

    /// <summary>Optimistic concurrency token, bumped on every saved change.</summary>
    public int Version { get; private set; }

    public required DateTimeOffset CreatedAt { get; init; }
    public DateTimeOffset UpdatedAt { get; private set; }

    public List<Photo> Photos { get; init; } = [];
    public List<CheckResult> Checks { get; init; } = [];
    public InvestigationReport? Investigation { get; set; }
    public Decision? Decision { get; set; }
    public Payment? Payment { get; set; }

    /// <summary>Moves the claim to the next stage if the move is allowed (T1).</summary>
    public bool TryMoveTo(ClaimStage next, DateTimeOffset now)
    {
        if (!ClaimStageTransitions.CanMove(Stage, next))
        {
            return false;
        }

        Stage = next;
        Touch(now);
        return true;
    }

    public void Touch(DateTimeOffset now)
    {
        Version++;
        UpdatedAt = now;
    }
}
