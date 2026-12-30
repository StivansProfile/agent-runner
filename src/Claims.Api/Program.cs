using System.Text.Json.Serialization;
using Claims.Api.Endpoints;
using Claims.Api.Infrastructure;
using Claims.Api.Options;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;

var builder = WebApplication.CreateBuilder(args);

// Configuration: appsettings -> user secrets (Development) -> environment variables.
// Bind and validate every section at startup so bad settings fail fast.
builder.Services.AddOptions<UploadOptions>().BindConfiguration(UploadOptions.Section).ValidateDataAnnotations().ValidateOnStart();
builder.Services.AddOptions<OutsideServicesOptions>().BindConfiguration(OutsideServicesOptions.Section).ValidateDataAnnotations().ValidateOnStart();
builder.Services.AddOptions<MotOptions>().BindConfiguration(MotOptions.Section).ValidateDataAnnotations().ValidateOnStart();
builder.Services.AddOptions<AiOptions>().BindConfiguration(AiOptions.Section).ValidateDataAnnotations().ValidateOnStart();
builder.Services.AddOptions<InvestigatorOptions>().BindConfiguration(InvestigatorOptions.Section).ValidateDataAnnotations().ValidateOnStart();

// Request validation (DataAnnotations on request records), errors as RFC 9457 problem details.
builder.Services.AddValidation();
builder.Services.AddProblemDetails();
builder.Services.ConfigureHttpJsonOptions(o => o.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));

builder.Services.AddOpenApi();
builder.Services.AddHealthChecks();

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<IClaimStore, InMemoryClaimStore>();
builder.Services.AddSingleton<IAuditLog, InMemoryAuditLog>();
builder.Services.AddSingleton<ICurrentUser, DevelopmentCurrentUser>();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}
else
{
    app.UseHsts();
    app.UseHttpsRedirection();
}

// Liveness: the process is up. Readiness: dependencies are reachable (add DB/queue checks with the "ready" tag).
app.MapHealthChecks("/health/live", new HealthCheckOptions { Predicate = _ => false });
app.MapHealthChecks("/health/ready", new HealthCheckOptions { Predicate = check => check.Tags.Contains("ready") });

app.MapClaimEndpoints();
app.MapAdminEndpoints();

await app.RunAsync();

/// <summary>Exposed for WebApplicationFactory in integration tests.</summary>
public partial class Program;
