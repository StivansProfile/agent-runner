namespace Claims.Api.Models;

public enum UserRole
{
    Driver,
    Handler,
    Admin,
}

/// <summary>Who or what carried out an action.</summary>
public enum ActorType
{
    Driver,
    Handler,
    Admin,
    System,
    Investigator,
}

public enum CheckType
{
    PolicyCover,
    MotHistory,
    DamageDescription,
    DuplicateDetection,
}

/// <summary>Each check ends as passed, needs a look, or could not be completed.</summary>
public enum CheckOutcome
{
    Pending,
    Passed,
    NeedsLook,
    CouldNotComplete,
}

public enum DecisionOutcome
{
    Approve,
    Reject,
    RequestInfo,
}

public enum PaymentStatus
{
    Pending,
    Succeeded,
    Failed,
}
