using Boilerplate.Application.Common;
using Boilerplate.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Boilerplate.Application.Products;

/// <summary>
/// İş mantığının tamamı bu katmanda; controller yalnızca bu servisi çağırır.
/// </summary>
public sealed class ProductService(IAppDbContext db) : IProductService
{
    public async Task<Result<PagedResult<ProductDto>>> GetAllAsync(int page, int pageSize, string? search, CancellationToken ct = default)
    {
        page = Math.Max(page, 1);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = db.Products.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            // LOWER(...) LIKE olarak SQL'e çevrilir; tüm sağlayıcılarda çalışır.
            var term = search.Trim().ToLower();
            query = query.Where(p => p.Name.ToLower().Contains(term));
        }

        var totalCount = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(p => p.CreatedAtUtc)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => ToDto(p))
            .ToListAsync(ct);

        return Result.Success(new PagedResult<ProductDto>(items, totalCount, page, pageSize));
    }

    public async Task<Result<ProductDto>> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var product = await db.Products.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id, ct);

        return product is null
            ? Result.Failure<ProductDto>(Error.NotFound($"Product '{id}' not found."))
            : Result.Success(ToDto(product));
    }

    public async Task<Result<ProductDto>> CreateAsync(CreateProductRequest request, CancellationToken ct = default)
    {
        var nameExists = await db.Products.AnyAsync(p => p.Name == request.Name.Trim(), ct);
        if (nameExists)
        {
            return Result.Failure<ProductDto>(Error.Conflict($"A product named '{request.Name}' already exists."));
        }

        var product = new Product
        {
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
            Price = request.Price,
            StockQuantity = request.StockQuantity
        };

        db.Products.Add(product);
        await db.SaveChangesAsync(ct);

        return Result.Success(ToDto(product));
    }

    public async Task<Result<ProductDto>> UpdateAsync(Guid id, UpdateProductRequest request, CancellationToken ct = default)
    {
        var product = await db.Products.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (product is null)
        {
            return Result.Failure<ProductDto>(Error.NotFound($"Product '{id}' not found."));
        }

        var nameExists = await db.Products.AnyAsync(p => p.Id != id && p.Name == request.Name.Trim(), ct);
        if (nameExists)
        {
            return Result.Failure<ProductDto>(Error.Conflict($"A product named '{request.Name}' already exists."));
        }

        product.Name = request.Name.Trim();
        product.Description = request.Description?.Trim();
        product.Price = request.Price;
        product.StockQuantity = request.StockQuantity;
        product.IsActive = request.IsActive;
        product.UpdatedAtUtc = DateTime.UtcNow;

        await db.SaveChangesAsync(ct);

        return Result.Success(ToDto(product));
    }

    public async Task<Result> DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var product = await db.Products.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (product is null)
        {
            return Result.Failure(Error.NotFound($"Product '{id}' not found."));
        }

        db.Products.Remove(product);
        await db.SaveChangesAsync(ct);

        return Result.Success();
    }

    private static ProductDto ToDto(Product p) =>
        new(p.Id, p.Name, p.Description, p.Price, p.StockQuantity, p.IsActive, p.CreatedAtUtc, p.UpdatedAtUtc);
}
