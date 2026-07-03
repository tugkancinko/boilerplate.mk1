using Boilerplate.Application.Products;
using Microsoft.Extensions.DependencyInjection;

namespace Boilerplate.Application;

public static class DependencyInjection
{
    /// <summary>
    /// Application katmanı servislerini kaydeder. Yeni servisler buraya eklenir.
    /// </summary>
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IProductService, ProductService>();

        return services;
    }
}
