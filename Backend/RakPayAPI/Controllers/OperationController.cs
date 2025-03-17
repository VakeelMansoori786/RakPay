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
    public class OperationController : ControllerBase
    {

        private readonly IUnitOfWork _unitOfWork;
        public OperationController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }


        #region Transaction
        [Route("Transaction/GetList")]
        [HttpPost]
        public async Task<IActionResult> GetList([FromBody] DsTransaction model)
        {
            model.userType = User.FindFirstValue("userType");
            model.username = User.FindFirstValue("username");
            if (User.FindFirstValue("isRakUser") == "1")
                model.client = User.FindFirstValue("client");
            var result = await _unitOfWork.Operation.GetTransactionList(model);

            return Ok(result);
        }
        [Route("Transaction/ResendPayinWebhook")]
        [HttpPost]
        public async Task<IActionResult> ResendPayinWebhook([FromBody] DsTransaction model)
        {
            model.username = User.FindFirstValue("username");
            var result = await _unitOfWork.Operation.ResendPayinWebhook(model.Id);

            return Ok(result);
        }
        [Route("Transaction/UpdateRefundStatus")]
        [HttpPost]
        public async Task<IActionResult> UpdateRefundStatus([FromBody] DsTransaction model)
        {
            model.userType = User.FindFirstValue("userType");
            model.username = User.FindFirstValue("username");
            var result = await _unitOfWork.Operation.UpdateRefundStatus(model.Id, model.userType, model.username);

            return Ok(result);
        }

        #endregion

        #region Withdraw
        [Route("Withdrawal/GetWithdrawalList")]
        [HttpPost]
        public async Task<IActionResult> GetWithdrawalList([FromBody] Withdrawal model)
        {
            model.userType = User.FindFirstValue("userType");
            model.username = User.FindFirstValue("username");
            if (User.FindFirstValue("isRakUser") == "1")
                model.client = User.FindFirstValue("client");
            var result = await _unitOfWork.Operation.GetWithdrawalList(model);

            return Ok(result);
        }

        [Route("Withdrawal/ResendPayoutWebhook")]
        [HttpPost]
        public async Task<IActionResult> ResendPayoutWebhook([FromBody] Withdrawal model)
        {

            var result = await _unitOfWork.Operation.ResendPayoutWebhook(model.Id);

            return Ok(result);
        }


        [Route("Withdrawal/CancelPendingPayout")]
        [HttpPost]
        public async Task<IActionResult> CancelPendingPayout([FromBody] Withdrawal model)
        {

            model.userType = User.FindFirstValue("userType");
            model.username = User.FindFirstValue("username");
            if (User.FindFirstValue("isRakUser") == "1")
                model.client = User.FindFirstValue("client"); ;
            var result = await _unitOfWork.Operation.CancelPendingPayout(model);

            return Ok(result);
        }


        [Route("Withdrawal/MakePayoutFailed")]
        [HttpPost]
        public async Task<IActionResult> MakePayoutFailed([FromBody] Withdrawal model)
        {

            model.userType = User.FindFirstValue("userType");
            model.username = User.FindFirstValue("username");
            if (User.FindFirstValue("isRakUser") == "1")
                model.client = User.FindFirstValue("client"); ;
            var result = await _unitOfWork.Operation.MakePayoutFailed(model);

            return Ok(result);
        }

        [Route("GetGeneralMasterList")]
        [HttpGet]
        public async Task<IActionResult> GetGeneralMasterList(string listName)
        {

            var result = await _unitOfWork.Operation.GetGeneralMasterList(listName);

            return Ok(result);
        }
        #endregion

    }
}
