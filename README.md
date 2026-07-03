# Boilerplate — React + .NET + PostgreSQL

Servis katmanlı mimariye sahip, Microsoft Entra ID ile kimlik doğrulaması yapan, Swagger'lı ve responsive bir başlangıç projesi.

## Teknolojiler

| Katman | Teknoloji |
|---|---|
| Frontend | React 18, Vite, TypeScript, MUI (Material UI), MSAL |
| Backend | .NET 10 ASP.NET Core Web API, EF Core 10 |
| Veritabanı | PostgreSQL (Npgsql) |
| Auth | Microsoft Entra ID (OAuth2 Authorization Code + PKCE) |
| API Dokümantasyonu | Swagger UI (Entra ID login entegrasyonlu) |

## Proje Yapısı

```
Boilerplate/
├── Boilerplate.sln
├── docker-compose.yml              # Lokal PostgreSQL
├── src/
│   ├── Boilerplate.Domain/         # Entity'ler (bağımlılıksız çekirdek)
│   ├── Boilerplate.Application/    # Servisler, DTO'lar, Result pattern, iş mantığı
│   ├── Boilerplate.Infrastructure/ # DbContext, EF konfigürasyonları, migration'lar
│   └── Boilerplate.Api/            # İnce controller'lar, Swagger, auth
└── web/                            # React SPA
```

**Mimari prensip:** Controller'lar minimum kod içerir; yalnızca ilgili servisi çağırıp `Result`'ı HTTP cevabına çevirirler. Tüm iş mantığı `Application` katmanındaki servislerdedir.

## Kurulum

### Gereksinimler

- .NET 10 SDK
- Node.js 18+ ve npm
- Docker (PostgreSQL için) veya lokal PostgreSQL 16

### 1. Veritabanı

```bash
docker compose up -d
```

Bağlantı bilgileri `src/Boilerplate.Api/appsettings.json` içindeki `ConnectionStrings:Default` alanındadır (varsayılan: `boilerplate` / `boilerplate` @ `localhost:5432`).

### 2. API

```bash
dotnet build
dotnet run --project src/Boilerplate.Api
```

- Development modunda migration'lar otomatik uygulanır ve örnek veri eklenir.
- Swagger UI: http://localhost:5000/swagger
- Health check (auth gerektirmez): http://localhost:5000/health

### 3. Web (React)

```bash
cd web
npm install
copy .env.example .env   # değerleri doldurun
npm run dev
```

Uygulama http://localhost:5173 adresinde açılır.

## Azure App Registration (Entra ID)

Auth'un çalışması için Azure portalda **iki** app registration gerekir:

### A. API kaydı

1. Azure Portal → Microsoft Entra ID → App registrations → **New registration**
2. İsim: `Boilerplate-Api`, hesap türü: *Accounts in this organizational directory only* → Register
3. **Expose an API** → *Add a scope*:
   - Application ID URI: `api://<api-client-id>` (varsayılanı kabul edin)
   - Scope name: `access_as_user`
   - Admin consent display name/description: `API erişimi`
   - State: Enabled → Add scope
4. Kaydedin: **Application (client) ID** → `appsettings.json` içindeki `AzureAd:ClientId`

### B. SPA kaydı

1. **New registration** → İsim: `Boilerplate-Web`
2. **Authentication** → *Add a platform* → **Single-page application**:
   - Redirect URI: `http://localhost:5173` (Swagger için ayrıca `http://localhost:5000/swagger/oauth2-redirect.html` ekleyin)
3. **API permissions** → *Add a permission* → *My APIs* → `Boilerplate-Api` → `access_as_user` seçin → *Grant admin consent*
4. Kaydedin: **Application (client) ID** → hem `web/.env` içindeki `VITE_ENTRA_CLIENT_ID` hem `appsettings.json` içindeki `AzureAd:SwaggerClientId`

### C. Konfigürasyon değerleri

**`src/Boilerplate.Api/appsettings.json`:**

```json
"AzureAd": {
  "Instance": "https://login.microsoftonline.com/",
  "TenantId": "<tenant-id>",
  "ClientId": "<api-client-id>",
  "SwaggerClientId": "<spa-client-id>",
  "Scopes": "access_as_user"
}
```

**`web/.env`:**

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_ENTRA_CLIENT_ID=<spa-client-id>
VITE_ENTRA_TENANT_ID=<tenant-id>
VITE_ENTRA_API_SCOPE=api://<api-client-id>/access_as_user
```

## Yeni Modül Ekleme Rehberi

Örnek `Product` modülünü şablon alın. Yeni bir `Order` modülü için:

1. **Domain**: `src/Boilerplate.Domain/Entities/Order.cs` — entity'yi `BaseEntity`'den türetin.
2. **Infrastructure**:
   - `Persistence/Configurations/OrderConfiguration.cs` — tablo/kolon ayarları (otomatik uygulanır).
   - `AppDbContext` ve `IAppDbContext`'e `DbSet<Order> Orders` ekleyin.
   - Migration üretin: `dotnet ef migrations add AddOrder -p src/Boilerplate.Infrastructure -s src/Boilerplate.Api`
3. **Application**: `Products` klasörünü kopyalayarak `Orders/` altında DTO + `IOrderService` + `OrderService` oluşturun; `DependencyInjection.cs`'e `AddScoped<IOrderService, OrderService>()` ekleyin.
4. **Api**: `OrdersController` — `ApiControllerBase`'den türetin, her aksiyon tek satır servis çağrısı.
5. **Web**: `web/src/features/products` klasörünü kopyalayıp uyarlayın; `App.tsx`'e route, `AppLayout.tsx`'e menü öğesi ekleyin.

## Notlar

- **Responsive tasarım**: MUI breakpoint'leri ile mobil/tablet/masaüstü uyumlu; makine panellerinde kullanım için dokunmatik dostu büyük hedef alanları tanımlı (`web/src/shared/theme.ts`).
- **Kiosk kullanımı**: MSAL redirect flow kullanılır (popup engelleyicilerden etkilenmez).
- **Hata yönetimi**: Servisler `Result<T>` döner; beklenmeyen hatalar `GlobalExceptionHandler` ile RFC 9110 uyumlu `ProblemDetails` olarak döner.
- **CORS**: İzinli origin'ler `appsettings.json → Cors:AllowedOrigins` içinde tanımlıdır.
