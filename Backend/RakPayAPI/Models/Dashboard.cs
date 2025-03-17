using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc.Rendering;

namespace RakPayAPI.Models
{
    public class Dashboard
    {
        public string date { get; set; }

        public string UserName { get; set; }

        public string trans_count { get; set; }

        public string trans_amount { get; set; }

        public string payout_count { get; set; }

        public string payout_amount { get; set; }

        public int rowCount { get; set; }

        public bool isvalid { get; set; }

        public string msg { get; set; }

        public string account_balance { get; set; }

        public string available_balance { get; set; }

        public string payout_account_balance { get; set; }

        public string payout_bal { get; set; }

        public string available_bal { get; set; }

        [Display(Name = "Client")]
        public string ClientName { get; set; }

        public List<SelectListItem> clientList { get; set; }

        public string payout_balance { get; set; }

        [Display(Name = "Gateway")]
        public string PGName { get; set; }

        public List<SelectListItem> PGList { get; set; }

        [Display(Name = "PG Account")]
        public string PGAccount { get; set; }

        public List<SelectListItem> PGAccountList { get; set; }

        public List<TransactionModel> transactionModelList { get; set; }

        public List<GatwayPayinReport> gatwayPayinReport { get; set; }
    }

    public class TransactionModel
    {
        public int id { get; set; }

        public string order_id { get; set; }

        public string amount { get; set; }

        public string Associate_Fee { get; set; }

        public string PG_Fee { get; set; }

        public string settel_amount { get; set; }

        public string utr { get; set; }

        public string status { get; set; }

        public string client { get; set; }

        public string PG { get; set; }

        public string cdate { get; set; }

        public string pay_mode { get; set; }

        public string payout_fee { get; set; }

        public string note { get; set; }

        public string reason { get; set; }

        public string symbol { get; set; }

        public string account_ifsc { get; set; }

        public string account_number { get; set; }

        public string beneficiary_name { get; set; }

        public string account_name { get; set; }

        public double pDuration { get; set; }

        public Decimal totalamount { get; set; }
    }

    public class GatwayPayinReport
    {
        public string Gatway { get; set; }

        public string AccountName { get; set; }

        public Decimal TodayCollection { get; set; }
    }

    public class GatwayRushReport
    {
        public string Gatway { get; set; }

        public string Count { get; set; }

        public Decimal Amount { get; set; }
    }

    public class CalCulateSuccessReport
    {
        public string PG { get; set; }

        public string Client { get; set; }

        public string TotalOrders { get; set; }

        public string TotalOrdersProcessed { get; set; }

        public string Abandoned { get; set; }

        public string Success { get; set; }

        public string Failed { get; set; }

        public double SuccessRate { get; set; }

        public string FailRate { get; set; }

        public string AbandonedRate { get; set; }

        public string Date { get; set; }

        public string hour_Cdate { get; set; }

        public string Colors { get; set; }
    }

    public class dashboard_request
    {
        public string client { get; set; }
        public string pg { get; set; }
        public string pgaccount { get; set; }
        public string buttonId { get; set; }
    }
    public class SuccessCalculateReportRequest
    {
        public string pg { get; set; }
        public string client { get; set; }
        public string tim { get; set; }
        public string date { get; set; }
    }

    public class ResponseModel
    {
        public bool isvalid { get; set; }
        public string msg { get; set; }
        public object data { get; set; }
    }
}
