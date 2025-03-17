using JWTAuthenticationManager;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.DependencyInjection;
using RakPayAPI.Interface;
using RakPayAPI.Repository;


namespace RakPayAPI.Helper
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddServices(this IServiceCollection services)
        {
            // Register your services here
            services.AddSingleton<JwtTokenHandler>();
            services.AddScoped<DBFunction>();
            services.AddScoped<IUserRepository, UserRepository>();
            services.AddScoped<IDashboardRepository, DashboardRepository>();
            services.AddScoped<ICommonRepository, CommonRepository>();
            services.AddScoped<IOperationRepository, OperationRepository>();
            services.AddScoped<IUnitOfWork, UnitOfWork>();


            return services;
        }
    }

}
