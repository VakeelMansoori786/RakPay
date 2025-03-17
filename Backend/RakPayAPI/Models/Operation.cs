using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc.Rendering;

namespace RakPayAPI.Models
{

    public class DsTransaction
    {

        public string? search { get; set; }

        public string? userType { get; set; }

        public string? username { get; set; }

        public IEnumerable<SelectListItem>? clientList { get; set; }


        public string? client { get; set; }

        public IEnumerable<SelectListItem>? StatusList { get; set; }


        public string? Status { get; set; }


        public string? PG { get; set; }

        public IEnumerable<SelectListItem>? PGList { get; set; }


        public string? PGaccount { get; set; }

        public IEnumerable<SelectListItem>? PGaccountList { get; set; }


        public string? FromDate { get; set; }


        public string? ToDate { get; set; }
        public string? Id { get; set; }
        public string? Sort { get; set; }
        public string? Start { get; set; }
        public string? Length { get; set; }
        public int? IsExcel { get; set; }

    }

    public class Withdrawal
    {

        [Display(Name = "Order ID/Txn Reference")]
        public string? search { get; set; }
        public string? userType { get; set; }
        public string? username { get; set; }

        public List<SelectListItem>? clientList { get; set; }

        [Display(Name = "Clients")]
        public string? client { get; set; }

        public List<SelectListItem>? statusList { get; set; }

        [Display(Name = "Status")]
        public string? status { get; set; }

        public string? PG { get; set; }
        public List<SelectListItem>? PGList { get; set; }

        public string? PGaccount { get; set; }
        public List<SelectListItem>? PGaccountList { get; set; }

        [Display(Name = "From Date")]
        public string? FromDate { get; set; }

        [Display(Name = "To Date")]
        public string? ToDate { get; set; }

        public double? PayoutCount { get; set; }
        public decimal? PayoutAmount { get; set; }
        public double? SettleCount { get; set; }
        public decimal? ManualAmount { get; set; }

        [Display(Name = "Date Type")]
        public string? datetype { get; set; }
        public string? Id { get; set; }
        public string? Sort { get; set; }
        public string? Start { get; set; }
        public string? Length { get; set; }
        public int? IsExcel { get; set; }
    }
}
