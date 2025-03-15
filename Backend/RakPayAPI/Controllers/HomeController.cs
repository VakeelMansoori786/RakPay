using JWTAuthenticationManager.Models;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using RakPayAPI.Interface;
using RakPayAPI.Repository;
using RakPayAPI.Helper;
using RakPayAPI.Models;

namespace RakPayAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class HomeController : ControllerBase
    {

        private readonly IUnitOfWork _unitOfWork;
        public HomeController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }
        [Route("GetPGAccount")]
        [HttpGet]
        public async Task<IActionResult> GetPGAccount(string pgname = "")
        {
            var result = await _unitOfWork.Common.GetPGAccount(pgname);

            return Ok(result);
        }
        [Route("GetPGAccountList")]
        [HttpGet]
        public async Task<IActionResult> GetPGAccountList()
        {
            var result = await _unitOfWork.Common.GetPGAccountList();

            return Ok(result);
        }
        [Route("GetClientList")]
        [HttpGet]
        public async Task<IActionResult> GetClientList()
        {
            var result = await _unitOfWork.Common.GetClientList();

            return Ok(result);
        }
       
        [Route("GetDashboardData")]
        [HttpGet]
        public async Task<IActionResult> GetDashboardData(string client = "", string pg = "", string pgaccount = "", string buttonId = "")
        {
            string userName = User.FindFirstValue("username");
            string userRole = User.FindFirstValue("userType");
            if (User.FindFirstValue("isRakUser") == "1")
                client = User.FindFirstValue("client");
            var result = await _unitOfWork.Dashboard.GetDashboardData(userRole, userName, client, pg, pgaccount, buttonId);

            return Ok(result);
        }
        [Route("GetPayoutBalanceForDashboard")]
        [HttpGet]
        public async Task<IActionResult> GetPayoutBalanceForDashboard(string client = "")
        {
            if (User.FindFirstValue("isRakUser") == "1")
                client = User.FindFirstValue("client");
            var result = await _unitOfWork.Dashboard.GetPayoutBalanceForDashboard(client);

            return Ok(result);
        }
        [Route("LoadChartData")]
        [HttpGet]
        public async Task<IActionResult> LoadChartData(string pg = "", string client = "")
        {
            if (User.FindFirstValue("isRakUser") == "1")
                client = User.FindFirstValue("client");
            var result = await _unitOfWork.Dashboard.LoadChartData(pg, client);

            return Ok(result);
        }
        [Route("LoadSuccessChartData")]
        [HttpGet]
        public async Task<IActionResult> LoadSuccessChartData(string client = "")
        {
            if (User.FindFirstValue("isRakUser") == "1")
                client = User.FindFirstValue("client");
            var result = await _unitOfWork.Dashboard.LoadSuccessChartData(client);

            return Ok(result);
        }

        [Route("GetPayinReport")]
        [HttpGet]
        public async Task<IActionResult> GetPayinReport(string pg = "", string pgaccount = "")
        {
            var result = await _unitOfWork.Dashboard.GetPayinReport(pg, pgaccount);

            return Ok(result);
        }
        [Route("GetRushReport")]
        [HttpGet]
        public async Task<IActionResult> GetRushReport(string reporttype = "")
        {
            var result = await _unitOfWork.Dashboard.GetRushReport(reporttype);

            return Ok(result);
        }
        [Route("GetDashboardTransaction")]
        [HttpGet]
        public async Task<IActionResult> GetDashboardTransaction(string client = "", string pg = "", string pgaccount = "", string buttonId = "")
        {
            string userName = User.FindFirstValue("username");
            string userRole = User.FindFirstValue("userType");
            if (User.FindFirstValue("isRakUser") == "1")
                client = User.FindFirstValue("client");
            var result = await _unitOfWork.Dashboard.GetDashboardTransaction(userRole, userName, client, pg, pgaccount, buttonId);

            return Ok(result);
        }
        [Route("GetDashboardPayout")]
        [HttpGet]
        public async Task<IActionResult> GetDashboardPayout(string client = "", string pg = "", string pgaccount = "", string buttonId = "")
        {
            string userName = User.FindFirstValue("username");
            string userRole = User.FindFirstValue("userType");
            if (User.FindFirstValue("isRakUser") == "1")
                client = User.FindFirstValue("client");
            var result = await _unitOfWork.Dashboard.GetDashboardPayout(userRole, userName, client, pg, pgaccount, buttonId);

            return Ok(result);
        }
        [Route("GetDashboardTransactionDetail")]
        [HttpGet]
        public async Task<IActionResult> GetDashboardTransactionDetail(string client = "", string pg = "", string pgaccount = "", string buttonId = "")
        {
            string userName = User.FindFirstValue("username");
            string userRole = User.FindFirstValue("userType");
            if (User.FindFirstValue("isRakUser") == "1")
                client = User.FindFirstValue("client");
            var result = await _unitOfWork.Dashboard.GetDashboardTransactionDetail(userRole, userName, client, pg, pgaccount, buttonId);

            return Ok(result);
        }
        [Route("GetSuccssCalCulateReport")]
        [HttpGet]
        public async Task<IActionResult> GetSuccssCalCulateReport()
        {
            var result = await _unitOfWork.Dashboard.GetCalCulateSuccessReport();

            return Ok(result);
        }
        [Route("GetSuccssCalCulateReportByPg")]
        [HttpPost]
        public async Task<IActionResult> GetSuccssCalCulateReportByPg([FromBody] SuccessCalculateReportRequest obj)
        {
            var result = await _unitOfWork.Dashboard.GetSuccssCalCulateReportByPg(obj.pg, obj.client, obj.tim, obj.date);
            return Ok(result);
        }


    }
}
