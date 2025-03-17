using JWTAuthenticationManager.Models;
using RakPayAPI.Models;

namespace RakPayAPI.Interface
{
    public interface IOperationRepository
    {


        #region Transaction
        Task<dynamic> GetTransactionList(DsTransaction transaction);
        Task<dynamic> ResendPayinWebhook(string id);
        Task<dynamic> UpdateRefundStatus(string id, string userType, string username);


        #endregion



        #region Withdraw
        Task<dynamic> GetWithdrawalList(Withdrawal model);
        Task<dynamic> ResendPayoutWebhook(string id);
        Task<dynamic> CancelPendingPayout(Withdrawal model);
        Task<dynamic> MakePayoutFailed(Withdrawal model);
        Task<dynamic> GetGeneralMasterList(string ListName);


        #endregion
    }
}
