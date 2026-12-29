# Stage 1: Build
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY HskMockHub.sln ./
COPY src/HskMockHub.Domain/HskMockHub.Domain.csproj src/HskMockHub.Domain/
COPY src/HskMockHub.Application/HskMockHub.Application.csproj src/HskMockHub.Application/
COPY src/HskMockHub.Infrastructure/HskMockHub.Infrastructure.csproj src/HskMockHub.Infrastructure/
COPY src/HskMockHub.Api/HskMockHub.Api.csproj src/HskMockHub.Api/
COPY tests/HskMockHub.UnitTests/HskMockHub.UnitTests.csproj tests/HskMockHub.UnitTests/
RUN dotnet restore HskMockHub.sln

COPY src/ src/
RUN dotnet publish src/HskMockHub.Api/HskMockHub.Api.csproj -c Release -o /app/publish --no-restore

# Stage 2: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "HskMockHub.Api.dll"]
