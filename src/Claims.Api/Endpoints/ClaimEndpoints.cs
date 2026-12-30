using Claims.Api.Contracts;
using Claims.Api.Infrastructure;
using Claims.Api.Models;
using Claims.Api.Options;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace Claims.Api.Endpoints;

public static class ClaimEndpoints
{
    public static IEndpointRouteBuilder MapClaimEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/claims").WithTags("Claims");

        group.MapPost("/", SubmitClaim).WithName(nameof(SubmitClaim));
        group.MapGet("/", ListMyClaims);
        group.MapGet("/{claimNumber}", GetClaim).WithName(nameof(GetClaim));
        group.MapGet("/{claimNumber}/history", GetHistory);
        group.MapPost("/{claimNumber}/photos", UploadPhotos).DisableAntiforgery();
        group.MapPost("/{claimNumber}/replies", ReplyToRequest);
        group.MapPost("/{claimNumber}/decision", Decide);
        group.MapPost("/{claimNumber}/challenge", Challenge);
        group.MapPost("/{claimNumber}/payment", Pay);

        return app;
    }

    // Driver ------------------------------------------------------------------

    private static CreatedAtRoute<SubmitClaimResponse> SubmitClaim(
        SubmitClaimRequest request, IClaimStore store, IAuditLog audit, ICurrentUser user, TimeProvider clock)
    {
        var now = clock.GetUtcNow();
        var claim = new Claim
        {
            ClaimNumber = ClaimNumberGenerator.Next(now),
            DriverId = user.Id,
            PolicyNumber = request.PolicyNumber.Trim(),
            Registration = request.Registration.Replace(" ", "", StringComparison.Ordinal).ToUpperInvariant(),
            AccidentDate = request.AccidentDate!.Value,
            Description = request.Description.Trim(),
            CreatedAt = now,
        };
        claim.Touch(now);

        store.Add(claim);
        audit.Append(claim.Id, "ClaimSubmitted", ActorType.Driver, user.Id);
        // TODO: enqueue the background checks here; the reply must not wait for them.

        return TypedResults.CreatedAtRoute(
            new SubmitClaimResponse(claim.ClaimNumber, claim.Stage),
            nameof(GetClaim),
            new { claimNumber = claim.ClaimNumber });
    }

    private static Ok<ClaimSummary[]> ListMyClaims(IClaimStore store, ICurrentUser user) =>
        TypedResults.Ok(store.List(c => CanSee(user, c)).Select(c => c.ToSummary()).ToArray());

    private static Results<Ok<ClaimDetails>, NotFound> GetClaim(string claimNumber, IClaimStore store, ICurrentUser user) =>
        FindVisible(claimNumber, store, user) is { } claim
            ? TypedResults.Ok(claim.ToDetails())
            : TypedResults.NotFound();

    private static Results<Ok<AuditEntryResponse[]>, NotFound> GetHistory(
        string claimNumber, IClaimStore store, IAuditLog audit, ICurrentUser user) =>
        FindVisible(claimNumber, store, user) is { } claim
            ? TypedResults.Ok(audit.ForClaim(claim.Id).Select(e => e.ToResponse()).ToArray())
            : TypedResults.NotFound();

    private static Results<Ok<ClaimDetails>, NotFound, ValidationProblem> UploadPhotos(
        string claimNumber,
        IFormFileCollection files,
        IClaimStore store,
        IAuditLog audit,
        ICurrentUser user,
        IOptions<UploadOptions> options,
        TimeProvider clock)
    {
        if (FindVisible(claimNumber, store, user) is not { } claim)
        {
            return TypedResults.NotFound();
        }

        var limits = options.Value;
        var errors = ValidateUploads(files, limits);
        if (errors.Count > 0)
        {
            return TypedResults.ValidationProblem(errors);
        }

        var now = clock.GetUtcNow();
        foreach (var file in files)
        {
            // TODO: stream file.OpenReadStream() to private photo storage; only the key is kept on the claim.
            var photo = new Photo(Guid.CreateVersion7(), $"claims/{claim.Id}/{Guid.NewGuid():N}", Path.GetFileName(file.FileName), file.ContentType, file.Length, now);
            store.Update(claim, c =>
            {
                c.Photos.Add(photo);
                c.Touch(now);
                return true;
            });
            audit.Append(claim.Id, "PhotoUploaded", ActorType.Driver, user.Id, photo.Id.ToString());
        }

        return TypedResults.Ok(claim.ToDetails());
    }

    private static Results<Ok<ClaimDetails>, NotFound, Conflict<ProblemDetails>> ReplyToRequest(
        string claimNumber, DriverReplyRequest request, IClaimStore store, IAuditLog audit, ICurrentUser user, TimeProvider clock)
    {
        if (FindVisible(claimNumber, store, user) is not { } claim)
        {
            return TypedResults.NotFound();
        }

        var moved = store.Update(claim, c => c.TryMoveTo(ClaimStage.Checking, clock.GetUtcNow()));
        if (!moved)
        {
            return StageConflict(claim, "reply");
        }

        audit.Append(claim.Id, "DriverReplied", ActorType.Driver, user.Id, request.Message);
        return TypedResults.Ok(claim.ToDetails());
    }

    private static Results<Ok<ClaimDetails>, NotFound, Conflict<ProblemDetails>> Challenge(
        string claimNumber, ChallengeRequest request, IClaimStore store, IAuditLog audit, ICurrentUser user, TimeProvider clock)
    {
        if (FindVisible(claimNumber, store, user) is not { } claim)
        {
            return TypedResults.NotFound();
        }

        var moved = store.Update(claim, c => c.TryMoveTo(ClaimStage.Challenged, clock.GetUtcNow()));
        if (!moved)
        {
            return StageConflict(claim, "challenge");
        }

        audit.Append(claim.Id, "DecisionChallenged", ActorType.Driver, user.Id, request.Reason);
        return TypedResults.Ok(claim.ToDetails());
    }

    // Handler -----------------------------------------------------------------

    private static Results<Ok<ClaimDetails>, NotFound, Conflict<ProblemDetails>> Decide(
        string claimNumber, DecisionRequest request, IClaimStore store, IAuditLog audit, ICurrentUser user, TimeProvider clock)
    {
        // TODO: require the Handler role once sign-in exists.
        if (store.Find(claimNumber) is not { } claim)
        {
            return TypedResults.NotFound();
        }

        var outcome = request.Outcome!.Value;
        var target = outcome switch
        {
            DecisionOutcome.Approve => ClaimStage.Approved,
            DecisionOutcome.Reject => ClaimStage.Rejected,
            _ => ClaimStage.AwaitingDriverInfo,
        };

        var now = clock.GetUtcNow();
        var moved = store.Update(claim, c =>
        {
            if (!c.TryMoveTo(target, now))
            {
                return false;
            }

            c.Decision = new Decision(outcome, request.Reason.Trim(), user.Id, request.DisagreesWithInvestigator, request.PayoutAmount, now);
            return true;
        });

        if (!moved)
        {
            return StageConflict(claim, "decide");
        }

        audit.Append(claim.Id, $"Decision{outcome}", ActorType.Handler, user.Id, request.Reason);
        return TypedResults.Ok(claim.ToDetails());
    }

    /// <summary>
    /// Pays an approved claim. The Idempotency-Key header makes a repeated request
    /// return the first payment instead of paying again (T4).
    /// </summary>
    private static Results<Ok<PaymentResponse>, NotFound, Conflict<ProblemDetails>, ValidationProblem> Pay(
        string claimNumber,
        [FromHeader(Name = "Idempotency-Key")] string? idempotencyKey,
        IClaimStore store,
        IAuditLog audit,
        ICurrentUser user,
        TimeProvider clock)
    {
        if (string.IsNullOrWhiteSpace(idempotencyKey) || idempotencyKey.Length > 128)
        {
            return TypedResults.ValidationProblem(new Dictionary<string, string[]>
            {
                ["Idempotency-Key"] = ["An Idempotency-Key header of 1-128 characters is required."],
            });
        }

        if (store.Find(claimNumber) is not { } claim)
        {
            return TypedResults.NotFound();
        }

        var now = clock.GetUtcNow();
        var (payment, isNew, error) = store.Update(claim, c =>
        {
            if (c.Payment is { } existing)
            {
                return existing.IdempotencyKey == idempotencyKey
                    ? (existing, false, (string?)null)
                    : (null, false, "This claim has already been paid.");
            }

            if (c.Decision?.PayoutAmount is not { } amount || !c.TryMoveTo(ClaimStage.Paid, now))
            {
                return (null, false, $"Only an approved claim can be paid. The claim is {c.Stage}.");
            }

            // TODO: call the (fake) payment service with the idempotency key.
            c.Payment = new Payment(Guid.CreateVersion7(), idempotencyKey, amount, PaymentStatus.Succeeded, now);
            return (c.Payment, true, null);
        });

        if (payment is null)
        {
            return TypedResults.Conflict(new ProblemDetails { Title = "Cannot pay claim", Detail = error, Status = StatusCodes.Status409Conflict });
        }

        if (isNew)
        {
            audit.Append(claim.Id, "ClaimPaid", ActorType.System, user.Id, payment.Id.ToString());
        }

        return TypedResults.Ok(payment.ToResponse(claim.ClaimNumber));
    }

    // Helpers -----------------------------------------------------------------

    /// <summary>Drivers only see their own claims; staff see all. A hidden claim looks the same as a missing one.</summary>
    private static bool CanSee(ICurrentUser user, Claim claim) =>
        user.Role is not UserRole.Driver || claim.DriverId == user.Id;

    private static Claim? FindVisible(string claimNumber, IClaimStore store, ICurrentUser user) =>
        store.Find(claimNumber) is { } claim && CanSee(user, claim) ? claim : null;

    private static Conflict<ProblemDetails> StageConflict(Claim claim, string action) =>
        TypedResults.Conflict(new ProblemDetails
        {
            Title = "Not allowed at this stage",
            Detail = $"Cannot {action} a claim that is {claim.Stage}. Allowed next stages: {string.Join(", ", ClaimStageTransitions.NextStages(claim.Stage))}.",
            Status = StatusCodes.Status409Conflict,
        });

    private static Dictionary<string, string[]> ValidateUploads(IFormFileCollection files, UploadOptions limits)
    {
        var errors = new Dictionary<string, string[]>();

        if (files.Count == 0)
        {
            errors["files"] = ["At least one photo is required."];
        }
        else if (files.Count > limits.MaxFilesPerRequest)
        {
            errors["files"] = [$"At most {limits.MaxFilesPerRequest} photos per upload."];
        }

        foreach (var file in files)
        {
            var problems = new List<string>();
            if (!limits.AllowedContentTypes.Contains(file.ContentType, StringComparer.OrdinalIgnoreCase))
            {
                problems.Add($"Type {file.ContentType} is not allowed. Allowed: {string.Join(", ", limits.AllowedContentTypes)}.");
            }

            if (file.Length == 0 || file.Length > limits.MaxFileSizeBytes)
            {
                problems.Add($"Size must be between 1 byte and {limits.MaxFileSizeBytes} bytes.");
            }

            if (problems.Count > 0)
            {
                errors[file.FileName] = [.. problems];
            }
        }

        return errors;
    }
}
