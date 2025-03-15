using JWTAuthenticationManager.Models;

namespace RakPayAPI.Interface
{
    public interface IDashboardRepository
    {

        public Task<dynamic> GetDashboardData(string userRole, string userName, string client, string pg, string pgAccount, string btnRefresh);
        public Task<dynamic> GetPayoutBalanceForDashboard(string client);
        public Task<dynamic> LoadChartData(string pg, string client);
        public Task<dynamic> LoadSuccessChartData(string client);
        public Task<dynamic> GetPayinReport(string pg, string pgaccount);
        public Task<dynamic> GetRushReport(string reporttype);
        public Task<dynamic> GetCalCulateSuccessReport();
        public Task<dynamic> GetSuccssCalCulateReportByPg(string pg, string client, string tim, string date);


        Task<dynamic> GetDashboardTransaction(string userRole, string userName, string client, string pg, string pgAccount, string btnRefresh);
        Task<dynamic> GetDashboardPayout(string userRole, string userName, string client, string pg, string pgAccount, string btnRefresh);
        Task<dynamic> GetDashboardTransactionDetail(string userRole, string userName, string client, string pg, string pgAccount, string btnRefresh);
    }
}
