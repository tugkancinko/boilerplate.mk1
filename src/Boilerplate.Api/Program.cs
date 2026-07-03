using Boilerplate.Api.Middleware;
using Boilerplate.Api.Swagger;
using Boilerplate.Application;
using Boilerplate.Infrastructure;
using Boilerplate.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Identity.Web;

var builder = WebApplication.CreateBuilder(args);

// Katman kayıtları
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);

// Auth: Microsoft Entra ID (JWT Bearer)
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddMicrosoftIdentityWebApi(builder.Configuration.GetSection("AzureAd"));

builder.Services.AddAuthorization();

builder.Services.AddControllers();

// Global exception -> ProblemDetails
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

// Swagger (Entra ID OAuth2 PKCE entegrasyonlu)
builder.Services.AddSwaggerWithEntraId(builder.Configuration);

// CORS: React SPA
const string CorsPolicy = "spa";
builder.Services.AddCors(options =>
{
    options.AddPolicy(CorsPolicy, policy =>
    {
        var origins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
            ?? ["http://localhost:5173"];

        policy.WithOrigins(origins)
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    // Development'ta migration + seed otomatik uygulanır.
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    await DbSeeder.MigrateAndSeedAsync(db, logger);

    app.UseSwaggerWithEntraId(builder.Configuration);
}

app.UseHttpsRedirection();

app.UseCors(CorsPolicy);

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.MapGet("/health", () => Results.Ok(new { status = "healthy" }))
    .AllowAnonymous();

app.Run();
