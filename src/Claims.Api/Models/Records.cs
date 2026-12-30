namespace Claims.Api.Models;

/// <summary>Photo metadata. The bytes live in photo storage, never in the database, and are never public.</summary>
public sealed record Photo(
    Guid Id,
    string StorageKey,
    string FileName,
    string ContentType,
    long SizeBytes,
    DateTimeOffset UploadedAt);

public sealed record CheckResult(
    CheckType Type,
    CheckOutcome Outcome,
    string? Details,
    int Attempts,
    DateTimeOffset? CompletedAt);

/// <summary>The AI investigator's report. It informs the handler but never decides.</summary>
public sealed record InvestigationReport(
    Guid RunId,
    IReadOnlyList<Finding> Findings,
    int StepsUsed,
    bool StoppedAtLimit,
    DateTimeOffset CompletedAt);

/// <summary>Every finding links to the evidence behind it.</summary>
public sealed record Finding(string Summary, IReadOnlyList<EvidenceRef> Evidence);

public sealed record EvidenceRef(string Kind, string Reference);

public sealed record Decision(
    DecisionOutcome Outcome,
    string Reason,
    string HandlerId,
    bool DisagreesWithInvestigator,
    decimal? PayoutAmount,
    DateTimeOffset DecidedAt);

/// <summary>A made-up payment. The idempotency key stops a claim being paid twice (T4).</summary>
public sealed record Payment(
    Guid Id,
    string IdempotencyKey,
    decimal Amount,
    PaymentStatus Status,
    DateTimeOffset CreatedAt);

/// <summary>One line of the action history: append-only, never edited.</summary>
public sealed record AuditEntry(
    long Sequence,
    Guid ClaimId,
    string Action,
    ActorType ActorType,
    string ActorId,
    string? Detail,
    DateTimeOffset At);
