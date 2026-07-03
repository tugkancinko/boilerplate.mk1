using Boilerplate.Application.Common;

namespace Boilerplate.Application.Products;

public interface IProductService
{
    Task<Result<PagedResult<ProductDto>>> GetAllAsync(int page, int pageSize, string? search, CancellationToken ct = default);

    Task<Result<ProductDto>> GetByIdAsync(Guid id, CancellationToken ct = default);

    Task<Result<ProductDto>> CreateAsync(CreateProductRequest request, CancellationToken ct = default);

    Task<Result<ProductDto>> UpdateAsync(Guid id, UpdateProductRequest request, CancellationToken ct = default);

    Task<Result> DeleteAsync(Guid id, CancellationToken ct = default);
}
