using Microsoft.OpenApi.Models;

namespace Boilerplate.Api.Swagger;

/// <summary>
/// Entra ID OAuth2 (Authorization Code + PKCE) entegrasyonlu Swagger kurulumu.
/// Swagger UI üzerinden login olup korumalı endpoint'ler test edilebilir.
/// </summary>
public static class SwaggerSetup
{
    public static IServiceCollection AddSwaggerWithEntraId(this IServiceCollection services, IConfiguration configuration)
    {
        var tenantId = configuration["AzureAd:TenantId"];
        var scopes = GetScopes(configuration);

        services.AddEndpointsApiExplorer();
        services.AddSwaggerGen(options =>
        {
            options.SwaggerDoc("v1", new OpenApiInfo
            {
                Title = "Boilerplate API",
                Version = "v1",
                Description = "React + .NET + PostgreSQL boilerplate API"
            });

            options.AddSecurityDefinition("oauth2", new OpenApiSecurityScheme
            {
                Type = SecuritySchemeType.OAuth2,
                Flows = new OpenApiOAuthFlows
                {
                    AuthorizationCode = new OpenApiOAuthFlow
                    {
                        AuthorizationUrl = new Uri($"https://login.microsoftonline.com/{tenantId}/oauth2/v2.0/authorize"),
                        TokenUrl = new Uri($"https://login.microsoftonline.com/{tenantId}/oauth2/v2.0/token"),
                        Scopes = scopes.ToDictionary(s => s, s => "API erişimi")
                    }
                }
            });

            options.AddSecurityRequirement(new OpenApiSecurityRequirement
            {
                {
                    new OpenApiSecurityScheme
                    {
                        Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "oauth2" }
                    },
                    scopes
                }
            });
        });

        return services;
    }

    public static IApplicationBuilder UseSwaggerWithEntraId(this WebApplication app, IConfiguration configuration)
    {
        app.UseSwagger();
        app.UseSwaggerUI(options =>
        {
            options.SwaggerEndpoint("/swagger/v1/swagger.json", "Boilerplate API v1");
            options.OAuthClientId(configuration["AzureAd:SwaggerClientId"]);
            options.OAuthUsePkce();
            options.OAuthScopes(GetScopes(configuration));
        });

        return app;
    }

    private static string[] GetScopes(IConfiguration configuration)
    {
        // appsettings'te "AzureAd:Scopes" -> "api://<api-client-id>/access_as_user" gibi tam scope URI'ları
        var audience = configuration["AzureAd:ClientId"];
        var scopes = configuration["AzureAd:Scopes"] ?? "access_as_user";

        return scopes
            .Split(' ', StringSplitOptions.RemoveEmptyEntries)
            .Select(s => s.Contains("://") ? s : $"api://{audience}/{s}")
            .ToArray();
    }
}
