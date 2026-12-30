using System.ComponentModel.DataAnnotations;
using Claims.Api.Models;

namespace Claims.Api.Contracts;

public sealed record SubmitClaimRequest(
    [property: Required, StringLength(32, MinimumLength = 4)] string PolicyNumber,
    [property: Required, RegularExpression(@"^[A-Za-z0-9 ]{2,8}$", ErrorMessage = "Registration must be 2-8 letters or numbers.")] string Registration,
    [property: Required] DateOnly? AccidentDate,
    [property: Required, StringLength(4000, MinimumLength = 10)] string Description) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (AccidentDate is { } date && date > DateOnly.FromDateTime(DateTime.UtcNow))
        {
            yield return new ValidationResult("Accident date cannot be in the future.", [nameof(AccidentDate)]);
        }
    }
}

/// <summary>Returned straight away; the checks run afterwards.</summary>
public sealed record SubmitClaimResponse(string ClaimNumber, ClaimStage Stage);

public sealed record ClaimSummary(
    string ClaimNumber,
    ClaimStage Stage,
    string Registration,
    DateOnly AccidentDate,
    DateTimeOffset CreatedAt,
    DateTimeOffset UpdatedAt);

public sealed record ClaimDetails(
    string ClaimNumber,
    ClaimStage Stage,
    string PolicyNumber,
    string Registration,
    DateOnly AccidentDate,
    string Description,
    IReadOnlyList<PhotoSummary> Photos,
    IReadOnlyList<CheckResult> Checks,
    InvestigationReport? Investigation,
    Decision? Decision,
    DateTimeOffset CreatedAt,
    DateTimeOffset UpdatedAt);

public sealed record PhotoSummary(Guid Id, string FileName, string ContentType, long SizeBytes, DateTimeOffset UploadedAt);

/// <summary>The driver's answer when asked for more information.</summary>
public sealed record DriverReplyRequest(
    [property: Required, StringLength(4000, MinimumLength = 1)] string Message);

public sealed record DecisionRequest(
    [property: Required] DecisionOutcome? Outcome,
    [property: Required, StringLength(2000, MinimumLength = 5)] string Reason,
    [property: Range(typeof(decimal), "0.01", "1000000")] decimal? PayoutAmount,
    bool DisagreesWithInvestigator = false) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Outcome == DecisionOutcome.Approve && PayoutAmount is null)
        {
            yield return new ValidationResult("An approval needs a payout amount.", [nameof(PayoutAmount)]);
        }

        if (Outcome != DecisionOutcome.Approve && PayoutAmount is not null)
        {
            yield return new ValidationResult("Only an approval can carry a payout amount.", [nameof(PayoutAmount)]);
        }
    }
}

public sealed record ChallengeRequest(
    [property: Required, StringLength(4000, MinimumLength = 10)] string Reason);

public sealed record PaymentResponse(Guid PaymentId, string ClaimNumber, decimal Amount, PaymentStatus Status, DateTimeOffset CreatedAt);

public sealed record AuditEntryResponse(long Sequence, string Action, ActorType ActorType, string ActorId, string? Detail, DateTimeOffset At);

public static class ClaimMappings
{
    public static ClaimSummary ToSummary(this Claim c) =>
        new(c.ClaimNumber, c.Stage, c.Registration, c.AccidentDate, c.CreatedAt, c.UpdatedAt);

    public static ClaimDetails ToDetails(this Claim c) =>
        new(
            c.ClaimNumber,
            c.Stage,
            c.PolicyNumber,
            c.Registration,
            c.AccidentDate,
            c.Description,
            [.. c.Photos.Select(p => new PhotoSummary(p.Id, p.FileName, p.ContentType, p.SizeBytes, p.UploadedAt))],
            c.Checks,
            c.Investigation,
            c.Decision,
            c.CreatedAt,
            c.UpdatedAt);

    public static PaymentResponse ToResponse(this Payment p, string claimNumber) =>
        new(p.Id, claimNumber, p.Amount, p.Status, p.CreatedAt);

    public static AuditEntryResponse ToResponse(this AuditEntry e) =>
        new(e.Sequence, e.Action, e.ActorType, e.ActorId, e.Detail, e.At);
}
