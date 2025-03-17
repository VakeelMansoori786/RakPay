using JWTAuthenticationManager.Models;
using JWTAuthenticationManager;
using Microsoft.AspNetCore.Http.Features;
using RakPayAPI.Interface;
using System.Data;
using System.Data.Common;
using RakPayAPI.Helper;
using MySql.Data.MySqlClient;
using Microsoft.AspNetCore.Mvc.Rendering;
using System.Reflection.PortableExecutable;
using System.Xml.Linq;
using RakPayAPI.Models;
using System.Security.Principal;

namespace RakPayAPI.Repository
{
    public class OperationRepository : IOperationRepository
    {

        private readonly JwtTokenHandler _jwtTokenHandler;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly DBFunction _dbFunctions;
        private readonly ICommonRepository _commonRepository;
        public OperationRepository(IHttpContextAccessor httpContextAccessor, DBFunction dBFunctions, ICommonRepository commonRepository)
        {
            _httpContextAccessor = httpContextAccessor;
            _dbFunctions = dBFunctions;
            _commonRepository = commonRepository;
        }


        #region Transaction

        public async Task<dynamic> GetTransactionList(DsTransaction transaction)
        {
            ResponseModel response = new ResponseModel();
            List<TransactionModel> lst = new List<TransactionModel>();
            int TotRecords = 0; int successCount = 0;
            DataSet ds = new DataSet();
            decimal successAmount = 0;
            try
            {


                if (DateTime.TryParse(transaction.FromDate, out DateTime fromDate) &&
     DateTime.TryParse(transaction.ToDate, out DateTime toDate))
                {
                    if (fromDate < new DateTime(2024, 10, 30) && toDate < new DateTime(2024, 10, 30))
                    {
                        ds = await GetOldTransactionData(transaction);
                    }
                    else
                    {
                        ds = await GetTransactionData(transaction);
                    }
                }
                else
                {
                    ds = await GetTransactionData(transaction);
                }

                if (transaction.IsExcel == 1)
                {
                    foreach (DataRow dr in ds.Tables[0].Rows)
                    {
                        TransactionModel obj = new TransactionModel();
                        obj.cdate = Convert.ToDateTime(dr["cdate"].ToString()).ToString("yyyy-MMM-dd HH:mm");
                        obj.order_id = dr["order_id"].ToString();
                        obj.amount = dr["amount"].ToString();
                        obj.Associate_Fee = dr["Associate_Fee"].ToString();
                        if (transaction.userType != "Multi Client")
                        {
                            if (!string.IsNullOrEmpty(dr["PG_Fee"].ToString()))
                            {
                                obj.PG_Fee = "-₹ " + dr["PG_Fee"].ToString();
                            }
                            else
                            {
                                obj.PG_Fee = "00.00";
                            }
                            if (!string.IsNullOrEmpty(dr["settel_amount"].ToString()))
                            {
                                obj.settel_amount = "₹ " + dr["settel_amount"].ToString();
                            }
                            else
                            {
                                obj.settel_amount = "00.00";
                            }
                        }
                        obj.utr = dr["utr"].ToString();
                        obj.status = dr["status"].ToString();
                        obj.pay_mode = dr["pay_mode"].ToString();
                        if (transaction.userType == "Admin" || transaction.userType == "SuperAdmin")
                        {
                            obj.PG = dr["PG"].ToString() + ' ' + '(' + dr["account_name"].ToString() + ')';
                            obj.client = dr["client"].ToString();
                        }
                        if (transaction.userType == "Multi Client")
                        {
                            obj.client = dr["client"].ToString();
                        }
                        obj.symbol = "₹";
                        obj.reason = dr["reason"].ToString();
                        obj.account_name = dr["account_name"].ToString();
                        obj.id = Convert.ToInt32(dr["id"].ToString());
                        lst.Add(obj);
                    }
                    return lst;
                }
                else
                {
                    foreach (DataRow dr in ds.Tables[0].Rows)
                    {
                        TotRecords++;

                        if (dr["status"].ToString() == "COMPLETED" || dr["status"].ToString() == "Successful" || dr["status"].ToString() == "SUCCESS")
                        {
                            successCount++;
                            successAmount = successAmount + Convert.ToDecimal(dr["amount"].ToString());
                        }
                    }
                    foreach (DataRow dr in ds.Tables[1].Rows)
                    {
                        TransactionModel obj = new TransactionModel();
                        obj.cdate = Convert.ToDateTime(dr["cdate"].ToString()).ToString("yyyy-MMM-dd HH:mm");
                        obj.order_id = dr["order_id"].ToString();
                        obj.amount = dr["amount"].ToString();
                        obj.Associate_Fee = dr["Associate_Fee"].ToString();
                        if (transaction.userType != "Multi Client")
                        {
                            if (!string.IsNullOrEmpty(dr["PG_Fee"].ToString()))
                            {
                                obj.PG_Fee = "-₹ " + dr["PG_Fee"].ToString();
                            }
                            else
                            {
                                obj.PG_Fee = "00.00";
                            }
                            if (!string.IsNullOrEmpty(dr["settel_amount"].ToString()))
                            {
                                obj.settel_amount = "₹ " + dr["settel_amount"].ToString();
                            }
                            else
                            {
                                obj.settel_amount = "00.00";
                            }
                        }
                        obj.utr = dr["utr"].ToString();
                        obj.status = dr["status"].ToString();
                        obj.pay_mode = dr["pay_mode"].ToString();
                        if (transaction.userType == "Admin" || transaction.userType == "SuperAdmin")
                        {
                            obj.PG = dr["PG"].ToString() + ' ' + '(' + dr["account_name"].ToString() + ')';
                            obj.client = dr["client"].ToString();
                        }
                        if (transaction.userType == "Multi Client")
                        {
                            obj.client = dr["client"].ToString();
                        }
                        obj.symbol = "₹";
                        obj.reason = dr["reason"].ToString();
                        obj.account_name = dr["account_name"].ToString();
                        obj.id = Convert.ToInt32(dr["id"].ToString());
                        lst.Add(obj);
                    }

                    response.data = lst;
                    response.isvalid = true;
                    response.msg = "";
                }
            }


            catch (Exception ex)
            {

                response.isvalid = false;
                response.msg = ex.Message;
            }
            return new { data = lst, TotRecords = TotRecords, successCount = successCount, successAmount = successAmount };
        }


        public async Task<dynamic> ResendPayinWebhook(string id)
        {
            ResponseModel response = new ResponseModel();
            try
            {

                if (string.IsNullOrEmpty(id) || id == "0")
                {
                    response.isvalid = false;
                    response.msg = "Criteria Missing...!";
                }
                else
                {

                    int res =  SafeConversion.ConvertToInt(await _dbFunctions.ExecuteNonQueryAsync("update master_transaction set process=0,attempt=0,httpCode='' where id=@id", new Dictionary<string, object>() { { "id", id } }, false));
                    if (res == 0)
                    {
                        response.isvalid = true;
                        response.msg = "Webhook Sent Successfully.";

                    }
                    else
                    {
                        response.isvalid = false;
                        response.msg = "Error Webhook Failed !!";
                    }
                }
            }
            catch (MySqlException ex)
            {
                response.isvalid = true;
                response.msg = ex.Message;
            }
            catch (Exception ex)
            {
                response.isvalid = true;
                response.msg = ex.Message;
            }
            return response;
        }

        public async Task<dynamic> UpdateRefundStatus(string id, string userType, string username)
        {
            ResponseModel response = new ResponseModel();
            try
            {
                if (string.IsNullOrEmpty(id) || id == "0")
                {
                    response.isvalid = false;
                    response.msg = "Criteria Missing...!";
                }
                else
                {
                    if (userType == "Admin" || userType == "SuperAdmin")
                    {
                        int res = SafeConversion.ConvertToInt(await _dbFunctions.ExecuteNonQueryAsync("update master_transaction set status='REFUND',reason='REFUND',resp_message=@username,process=0,attempt=0 where id=@id and status in ('COMPLETED','Successful','SUCCESS')", new Dictionary<string, object>() { { "username", username }, { "id", id } }, false));
                        if (res == 0)
                        {
                            response.isvalid = true;
                            response.msg = "Updated Successfully. Refresh and check.";

                        }
                        else
                        {
                            response.isvalid = false;
                            response.msg = "Error While updating!";
                        }
                    }
                    else
                    {
                        response.isvalid = false;
                        response.msg = "You do not have permission to Access this page";
                    }
                }
            }
            catch (MySqlException ex)
            {
                response.isvalid = true;
                response.msg = ex.Message;
            }
            catch (Exception ex)
            {
                response.isvalid = true;
                response.msg = ex.Message;
            }
            return response;
        }


        private async Task<DataSet> GetOldTransactionData(DsTransaction transaction)
        {
            try
            {
                string Query = "";
            if (!string.IsNullOrWhiteSpace(transaction.search))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction_old T WHERE  (order_id=@order_id or utr=@utrname);SELECT T.* FROM master_transaction_old T WHERE (order_id=@order_id or utr=@utrname) ORDER BY " + transaction.Sort + " desc LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else if (transaction.userType == "Multi Client")
                {
                    List<string> ClientarrayList = new List<string>();
                    if (string.IsNullOrWhiteSpace(transaction.client))
                    {
                        ClientarrayList = await _commonRepository.GetMultiClientAccessList(transaction.username);
                    }
                    else
                    {
                        List<string> add = new List<string>();
                        add.Add(transaction.client);
                        ClientarrayList = add;
                    }
                    var parameters = new string[ClientarrayList.Count];
                    for (int i = 0; i < ClientarrayList.Count; i++)
                    {
                        parameters[i] = string.Format(ClientarrayList[i], i);
                    }
                    Query = "SELECT * FROM master_transaction_old T WHERE  (order_id=@order_id or utr=@utrname)  " + string.Format(" and client IN('{0}') ", string.Join("','", parameters)) + "; SELECT T.* FROM master_transaction_old T WHERE (order_id=@order_id or utr=@utrname)  " + string.Format(" and client IN('{0}') ", string.Join("','", parameters)) + " ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    Query = "SELECT * FROM master_transaction_old T WHERE  client=@ClientName  and (order_id=@order_id or utr=@utrname);SELECT T.* FROM master_transaction_old T WHERE client=@ClientName  and (order_id=@order_id or utr=@utrname) ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
            }
            else if (!string.IsNullOrWhiteSpace(transaction.FromDate) && !string.IsNullOrWhiteSpace(transaction.ToDate) && string.IsNullOrWhiteSpace(transaction.client) && string.IsNullOrWhiteSpace(transaction.PG) && string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction_old T WHERE  cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else if (transaction.userType == "Multi Client")
                {
                    List<string> ClientarrayList = new List<string>();
                    if (string.IsNullOrWhiteSpace(transaction.client))
                    {
                        ClientarrayList = await _commonRepository.GetMultiClientAccessList(transaction.username);
                    }
                    else
                    {
                        List<string> add = new List<string>();
                        add.Add(transaction.client);
                        ClientarrayList = add;
                    }
                    var parameters = new string[ClientarrayList.Count];
                    for (int i = 0; i < ClientarrayList.Count; i++)
                    {
                        parameters[i] = string.Format(ClientarrayList[i], i);
                    }
                    Query = "SELECT * FROM master_transaction_old T WHERE  cdate >= @fromdate and cdate <= @todate  " + string.Format(" and client IN('{0}') ", string.Join("','", parameters)) + ";SELECT T.* FROM master_transaction_old T WHERE cdate >= @fromdate and cdate <= @todate  " + string.Format(" and client IN('{0}') ", string.Join("','", parameters)) + " ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    Query = "SELECT * FROM master_transaction_old T WHERE  client=@ClientName  and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
            }
            else if (!string.IsNullOrWhiteSpace(transaction.FromDate) && !string.IsNullOrWhiteSpace(transaction.ToDate) && !string.IsNullOrWhiteSpace(transaction.client) && string.IsNullOrWhiteSpace(transaction.PG) && string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction_old T WHERE  client=@ClientName  and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                if (transaction.userType == "Multi Client")
                {
                    List<string> ClientarrayList = new List<string>();
                    if (string.IsNullOrWhiteSpace(transaction.client))
                    {
                        ClientarrayList = await _commonRepository.GetMultiClientAccessList(transaction.username);
                    }
                    else
                    {
                        List<string> add = new List<string>();
                        add.Add(transaction.client);
                        ClientarrayList = add;
                    }
                    var parameters = new string[ClientarrayList.Count];
                    for (int i = 0; i < ClientarrayList.Count; i++)
                    {
                        parameters[i] = string.Format(ClientarrayList[i], i);
                    }
                    Query = "SELECT * FROM master_transaction_old T WHERE  cdate >= @fromdate and cdate <= @todate " + string.Format(" and client IN('{0}') ", string.Join("','", parameters)) + "; SELECT T.* FROM master_transaction_old T WHERE cdate >= @fromdate and cdate <= @todate  " + string.Format(" and client IN('{0}') ", string.Join("','", parameters)) + " ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    Query = "SELECT * FROM master_transaction_old T WHERE  cdate >= @fromdate and cdate <= @todate and client=@ClientName;SELECT T.* FROM master_transaction_old T WHERE cdate >= @fromdate and cdate <= @todate  and client=@ClientName ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
            }
            else if (!string.IsNullOrWhiteSpace(transaction.FromDate) && !string.IsNullOrWhiteSpace(transaction.ToDate) && string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction_old T WHERE  PG=@pgname  and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE PG=@pgname  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && transaction.client == "PM" && transaction.client == "GC" && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && transaction.client == "PM" && transaction.client == "GC" && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else if (!string.IsNullOrWhiteSpace(transaction.FromDate) && !string.IsNullOrWhiteSpace(transaction.ToDate) && string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && !string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction_old T WHERE  PG=@pgname and account_name=@pgaccount  and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE PG=@pgname and account_name=@pgaccount and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else if (!string.IsNullOrWhiteSpace(transaction.FromDate) && !string.IsNullOrWhiteSpace(transaction.ToDate) && !string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && !string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and account_name=@pgaccount  and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and account_name=@pgaccount  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else if (!string.IsNullOrWhiteSpace(transaction.FromDate) && !string.IsNullOrWhiteSpace(transaction.ToDate) && !string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else if (string.IsNullOrWhiteSpace(transaction.FromDate) && string.IsNullOrWhiteSpace(transaction.ToDate) && !string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else if (string.IsNullOrWhiteSpace(transaction.FromDate) && string.IsNullOrWhiteSpace(transaction.ToDate) && string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && !string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction_old T WHERE PG=@pgname and account_name=@pgaccount ;SELECT T.* FROM master_transaction_old T WHERE PG=@pgname and account_name=@pgaccount ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else if (string.IsNullOrWhiteSpace(transaction.FromDate) && string.IsNullOrWhiteSpace(transaction.ToDate) && !string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && !string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and account_name=@pgaccount;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname and account_name=@pgaccount ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname;SELECT T.* FROM master_transaction_old T WHERE client=@ClientName and PG=@pgname ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else
            {
                Query = "SELECT * FROM master_transaction_old T WHERE id=0;SELECT T.* FROM master_transaction_old T WHERE id=0 ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
            }

            if (transaction.IsExcel == 1)
            {
                var queries = Query.Split(';');
                if (queries.Length > 1)
                {
                    string qry = queries[1].Trim();
                    int limitIndex = qry.IndexOf("LIMIT");
                    if (limitIndex > -1)
                    {
                        Query = qry.Substring(0, limitIndex);
                    }
                }
            }
            DataSet dataSet = new DataSet();
            var query = Query.ToString();
            var par = new Dictionary<string, object>
{
    {"@pgname", transaction.PG },
    {"@pgaccount", transaction.PGaccount },
    {"@order_id", transaction.search },
    {"@utrname", transaction.search },
    {"@username", transaction.username },
    {"@ClientName", transaction.client },
    {"@fromdate", transaction.FromDate },
    {"@todate", transaction.ToDate }
};
            return await _dbFunctions.ExecuteDataSetAsync(query, par);
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred: {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred: {ex.Message}", ex);
            }

   


        }

        private async Task<DataSet> GetTransactionData(DsTransaction transaction)
        {
            try
            {
                string Query = "";
            if (!string.IsNullOrWhiteSpace(transaction.search))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction T WHERE  (order_id=@order_id or utr=@utrname);SELECT T.* FROM master_transaction T WHERE (order_id=@order_id or utr=@utrname) ORDER BY " + transaction.Sort + " desc LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else if (transaction.userType == "Multi Client")
                {
                    List<string> ClientarrayList = new List<string>();
                    if (string.IsNullOrWhiteSpace(transaction.client))
                    {
                        ClientarrayList = await _commonRepository.GetMultiClientAccessList(transaction.username);
                    }
                    else
                    {
                        List<string> add = new List<string>();
                        add.Add(transaction.client);
                        ClientarrayList = add;
                    }
                    var parameters = new string[ClientarrayList.Count];
                    for (int i = 0; i < ClientarrayList.Count; i++)
                    {
                        parameters[i] = string.Format(ClientarrayList[i], i);
                    }
                    Query = "SELECT * FROM master_transaction T WHERE  (order_id=@order_id or utr=@utrname)  " + string.Format(" and client IN('{0}') ", string.Join("','", parameters)) + "; SELECT T.* FROM master_transaction T WHERE (order_id=@order_id or utr=@utrname)  " + string.Format(" and client IN('{0}') ", string.Join("','", parameters)) + " ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    Query = "SELECT * FROM master_transaction T WHERE  client=@ClientName  and (order_id=@order_id or utr=@utrname);SELECT T.* FROM master_transaction T WHERE client=@ClientName  and (order_id=@order_id or utr=@utrname) ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
            }
            else if (!string.IsNullOrWhiteSpace(transaction.FromDate) && !string.IsNullOrWhiteSpace(transaction.ToDate) && string.IsNullOrWhiteSpace(transaction.client) && string.IsNullOrWhiteSpace(transaction.PG) && string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction T WHERE  cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else if (transaction.userType == "Multi Client")
                {
                    List<string> ClientarrayList = new List<string>();
                    if (string.IsNullOrWhiteSpace(transaction.client))
                    {
                        ClientarrayList = await _commonRepository.GetMultiClientAccessList(transaction.username);
                    }
                    else
                    {
                        List<string> add = new List<string>();
                        add.Add(transaction.client);
                        ClientarrayList = add;
                    }
                    var parameters = new string[ClientarrayList.Count];
                    for (int i = 0; i < ClientarrayList.Count; i++)
                    {
                        parameters[i] = string.Format(ClientarrayList[i], i);
                    }
                    Query = "SELECT * FROM master_transaction T WHERE  cdate >= @fromdate and cdate <= @todate  " + string.Format(" and client IN('{0}') ", string.Join("','", parameters)) + ";SELECT T.* FROM master_transaction T WHERE cdate >= @fromdate and cdate <= @todate  " + string.Format(" and client IN('{0}') ", string.Join("','", parameters)) + " ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    Query = "SELECT * FROM master_transaction T WHERE  client=@ClientName  and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
            }
            else if (!string.IsNullOrWhiteSpace(transaction.FromDate) && !string.IsNullOrWhiteSpace(transaction.ToDate) && !string.IsNullOrWhiteSpace(transaction.client) && string.IsNullOrWhiteSpace(transaction.PG) && string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction T WHERE  client=@ClientName  and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                if (transaction.userType == "Multi Client")
                {
                    List<string> ClientarrayList = new List<string>();
                    if (string.IsNullOrWhiteSpace(transaction.client))
                    {
                        ClientarrayList = await _commonRepository.GetMultiClientAccessList(transaction.username);
                    }
                    else
                    {
                        List<string> add = new List<string>();
                        add.Add(transaction.client);
                        ClientarrayList = add;
                    }
                    var parameters = new string[ClientarrayList.Count];
                    for (int i = 0; i < ClientarrayList.Count; i++)
                    {
                        parameters[i] = string.Format(ClientarrayList[i], i);
                    }
                    Query = "SELECT * FROM master_transaction T WHERE  cdate >= @fromdate and cdate <= @todate " + string.Format(" and client IN('{0}') ", string.Join("','", parameters)) + "; SELECT T.* FROM master_transaction T WHERE cdate >= @fromdate and cdate <= @todate  " + string.Format(" and client IN('{0}') ", string.Join("','", parameters)) + " ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    Query = "SELECT * FROM master_transaction T WHERE  cdate >= @fromdate and cdate <= @todate and client=@ClientName;SELECT T.* FROM master_transaction T WHERE cdate >= @fromdate and cdate <= @todate  and client=@ClientName ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
            }
            else if (!string.IsNullOrWhiteSpace(transaction.FromDate) && !string.IsNullOrWhiteSpace(transaction.ToDate) && string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction T WHERE  PG=@pgname  and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE PG=@pgname  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && transaction.client == "PM" && transaction.client == "GC" && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && transaction.client == "PM" && transaction.client == "GC" && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else if (!string.IsNullOrWhiteSpace(transaction.FromDate) && !string.IsNullOrWhiteSpace(transaction.ToDate) && string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && !string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction T WHERE  PG=@pgname and account_name=@pgaccount  and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE PG=@pgname and account_name=@pgaccount and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else if (!string.IsNullOrWhiteSpace(transaction.FromDate) && !string.IsNullOrWhiteSpace(transaction.ToDate) && !string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && !string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG=@pgname and account_name=@pgaccount  and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG=@pgname and account_name=@pgaccount  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else if (!string.IsNullOrWhiteSpace(transaction.FromDate) && !string.IsNullOrWhiteSpace(transaction.ToDate) && !string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG=@pgname and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else if (string.IsNullOrWhiteSpace(transaction.FromDate) && string.IsNullOrWhiteSpace(transaction.ToDate) && !string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG=@pgname;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG=@pgname ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG=@pgname;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG=@pgname ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else if (string.IsNullOrWhiteSpace(transaction.FromDate) && string.IsNullOrWhiteSpace(transaction.ToDate) && string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && !string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction T WHERE PG=@pgname and account_name=@pgaccount ;SELECT T.* FROM master_transaction T WHERE PG=@pgname and account_name=@pgaccount ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG=@pgname;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG=@pgname ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else if (string.IsNullOrWhiteSpace(transaction.FromDate) && string.IsNullOrWhiteSpace(transaction.ToDate) && !string.IsNullOrWhiteSpace(transaction.client) && !string.IsNullOrWhiteSpace(transaction.PG) && !string.IsNullOrWhiteSpace(transaction.PGaccount))
            {
                if (transaction.userType == "SuperAdmin" || transaction.userType == "Admin")
                {
                    Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG=@pgname and account_name=@pgaccount;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG=@pgname and account_name=@pgaccount ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                }
                else
                {
                    if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "MANUAL")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG='Manual Deposit'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "UPI")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn') and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG not in ('Manual Deposit','AddOn')  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else if (transaction.userType == "User" && (transaction.client == "PM" || transaction.client == "GC") && transaction.PG == "AddOn")
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn' and cdate >= @fromdate and cdate <= @todate;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG = 'AddOn'  and cdate >= @fromdate and cdate <= @todate ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                    else
                    {
                        Query = "SELECT * FROM master_transaction T WHERE client=@ClientName and PG=@pgname;SELECT T.* FROM master_transaction T WHERE client=@ClientName and PG=@pgname ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
                    }
                }
            }
            else
            {
                Query = "SELECT * FROM master_transaction T WHERE id=0;SELECT T.* FROM master_transaction T WHERE id=0 ORDER BY " + transaction.Sort + " LIMIT " + transaction.Start + "  , " + transaction.Length;
            }
            if (transaction.IsExcel == 1)
            {
                var queries = Query.Split(';');
                if (queries.Length > 1)
                {
                    string qry = queries[1].Trim();
                    int limitIndex = qry.IndexOf("LIMIT");
                    if (limitIndex > -1)
                    {
                        Query = qry.Substring(0, limitIndex);
                    }
                }
            }
            var par = new Dictionary<string, object>
{
    {"@pgname", transaction.PG },
    {"@pgaccount", transaction.PGaccount },
    {"@order_id", transaction.search },
    {"@utrname", transaction.search },
    {"@username", transaction.username },
    {"@ClientName", transaction.client },
    {"@fromdate", transaction.FromDate },
    {"@todate", transaction.ToDate }
};

            DataSet dataSet = new DataSet();
            if (transaction.IsExcel == 1)
            {
                // Removing the LIMIT part
                int limitIndex = Query.IndexOf("LIMIT");
                if (limitIndex > -1)
                {
                    Query = Query.Substring(0, limitIndex);
                }
            }
            var query = Query.ToString();



                return await _dbFunctions.ExecuteDataSetAsync(query, par);
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred: {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred: {ex.Message}", ex);
            }


            

        }

        #endregion


        #region Withdraw
        public async Task<dynamic> GetWithdrawalList(Withdrawal model)
        {
            ResponseModel response = new ResponseModel();

            List<TransactionModel> lst = new List<TransactionModel>();
            int TotRecords = 0;
            int PayoutCount = 0;
            decimal PayoutAmount = 0;
            decimal SettleCount = 0;
            decimal ManualAmount = 0;
            DataSet ds = new DataSet();
            try
            {
                if (DateTime.TryParse(model.FromDate, out DateTime fromDate) &&
     DateTime.TryParse(model.ToDate, out DateTime toDate))
                {
                    if (fromDate < new DateTime(2024, 10, 10) && toDate < new DateTime(2024, 10, 10))
                    {
                        ds = await GetOldWithdrawalData(model);
                    }
                    else
                    {
                        ds = await GetWithdrawalData(model);
                    }
                }
                else
                {
                    ds = await GetOldWithdrawalData(model);
                }
                if (model.IsExcel == 1)
                {
                    foreach (DataRow dr in ds.Tables[0].Rows)
                    {
                        TransactionModel obj = new TransactionModel();
                        obj.id = Convert.ToInt32(dr["id"].ToString());
                        obj.cdate = Convert.ToDateTime(dr["cdate"].ToString()).ToString("yyyy-MMM-dd HH:mm");
                        obj.order_id = dr["reference_number"].ToString();
                        obj.amount = dr["settled_amount"].ToString();
                        if (model.userType != "Multi Client")
                        {
                            obj.payout_fee = dr["payout_fee"].ToString();
                            obj.settel_amount = dr["settel_amount"].ToString();
                        }
                        if (model.userType == "Admin" || model.userType == "SuperAdmin")
                        {
                            obj.PG = dr["udf2"].ToString() + " (" + dr["account_name"].ToString() + ")";
                            obj.client = dr["udf1"].ToString();
                        }
                        if (model.userType == "Multi Client")
                        {
                            obj.client = dr["udf1"].ToString();
                        }
                        obj.account_ifsc = dr["account_ifsc"].ToString();
                        obj.account_number = dr["account_number"].ToString();
                        obj.beneficiary_name = dr["beneficiary_name"].ToString();
                        obj.account_name = dr["account_name"].ToString();
                        obj.utr = dr["bank_ref_num"].ToString();
                        obj.status = dr["status"].ToString();
                        obj.pay_mode = dr["payment_type"].ToString();
                        obj.symbol = "₹";
                        obj.note = dr["payout_type"].ToString();
                        obj.reason = dr["reason"].ToString();


                        DateTime cdate = Convert.ToDateTime(dr["cdate"].ToString());
                        obj.pDuration = (DateTime.Now - cdate).Hours;
                        string status = dr["status"].ToString();
                        string payout_type = dr["payout_type"].ToString();
                        lst.Add(obj);
                    }
                    return lst;
                }
                else
                {
                    foreach (DataRow dr in ds.Tables[0].Rows)
                    {
                        TotRecords++;
                        string status = dr["status"].ToString();
                        string payout_type = dr["payout_type"].ToString();

                        if (status == "COMPLETED" || status == "Successful" || status == "SUCCESS" || status == "PENDING")
                        {
                            if (payout_type == "Internal Settelment")
                            {
                                SettleCount++;
                                ManualAmount = ManualAmount + Convert.ToDecimal(dr["settled_amount"].ToString());
                            }
                            else if (payout_type == "Customer Payout")
                            {
                                PayoutCount++;
                                PayoutAmount = PayoutAmount + Convert.ToDecimal(dr["settled_amount"].ToString());
                            }
                            else
                            {
                                PayoutCount++;
                                PayoutAmount = Convert.ToDecimal(model.PayoutAmount) + Convert.ToDecimal(dr["settled_amount"].ToString());
                            }
                        }
                        if (status == "FAILED")
                        {
                            PayoutCount++;
                            PayoutAmount = PayoutAmount + Convert.ToDecimal(dr["settled_amount"].ToString());
                        }
                    }
                    foreach (DataRow dr in ds.Tables[1].Rows)
                    {
                        TransactionModel obj = new TransactionModel();
                        obj.id = Convert.ToInt32(dr["id"].ToString());
                        obj.cdate = Convert.ToDateTime(dr["cdate"].ToString()).ToString("yyyy-MMM-dd HH:mm");
                        obj.order_id = dr["reference_number"].ToString();
                        obj.amount = dr["settled_amount"].ToString();
                        if (model.userType != "Multi Client")
                        {
                            obj.payout_fee = dr["payout_fee"].ToString();
                            obj.settel_amount = dr["settel_amount"].ToString();
                        }
                        if (model.userType == "Admin" || model.userType == "SuperAdmin")
                        {
                            obj.PG = dr["udf2"].ToString() + " (" + dr["account_name"].ToString() + ")";
                            obj.client = dr["udf1"].ToString();
                        }
                        if (model.userType == "Multi Client")
                        {
                            obj.client = dr["udf1"].ToString();
                        }
                        obj.account_ifsc = dr["account_ifsc"].ToString();
                        obj.account_number = dr["account_number"].ToString();
                        obj.beneficiary_name = dr["beneficiary_name"].ToString();
                        obj.account_name = dr["account_name"].ToString();
                        obj.utr = dr["bank_ref_num"].ToString();
                        obj.status = dr["status"].ToString();
                        obj.pay_mode = dr["payment_type"].ToString();
                        obj.symbol = "₹";
                        obj.note = dr["payout_type"].ToString();
                        obj.reason = dr["reason"].ToString();


                        DateTime cdate = Convert.ToDateTime(dr["cdate"].ToString());
                        obj.pDuration = (DateTime.Now - cdate).Hours;
                        string status = dr["status"].ToString();
                        string payout_type = dr["payout_type"].ToString();
                        lst.Add(obj);
                    }
                    response.data = lst;
                    response.isvalid = true;
                    response.msg = "";
                }
            }
            catch (Exception ex)
            {
                response.isvalid = false;
                response.msg = ex.Message;
            }
            return new { data = lst, TotRecords = TotRecords, PayoutCount = PayoutCount, PayoutAmount = PayoutAmount, SettleCount = SettleCount, ManualAmount = ManualAmount };
        }



        public async Task<DataSet> GetWithdrawalData(Withdrawal model)
        {
            try
            {
                List<string> ClientarrayList = new List<string>();

                if (string.IsNullOrWhiteSpace(model.client))
                {
                    if (model.userType == "Multi Client")
                    {
                        ClientarrayList = await _commonRepository.GetMultiClientAccessList(model.username);
                    }
                }
                else
                {
                    List<string> add = new List<string>();
                    add.Add(model.client);

                    ClientarrayList = add;
                }

                var parameters = new string[ClientarrayList.Count];
                for (int i = 0; i < ClientarrayList.Count; i++)
                {
                    parameters[i] = string.Format(ClientarrayList[i], i);
                }

                string query1 = "SELECT * FROM hypto_fundtransfer_webhook T WHERE  1=1 ";
                string query2 = "SELECT * FROM hypto_fundtransfer_webhook Where 1=1 ";

                if (model.userType != "Admin" && model.userType != "SuperAdmin")
                {
                    query1 += " and showid = 0 ";
                    query2 += " and showid = 0 ";
                }
                if (!string.IsNullOrWhiteSpace(model.search))
                {
                    query1 += " and (reference_number=@refNum or bank_ref_num=@refNum) ";
                    query2 += " and (reference_number=@refNum or bank_ref_num=@refNum) ";
                }
                else
                {
                    if (!string.IsNullOrWhiteSpace(model.FromDate) && !string.IsNullOrWhiteSpace(model.ToDate))
                    {
                        if (model.datetype == "cdate")
                        {
                            query1 += "  and cdate >= @fromdate  and cdate <= @todate";
                            query2 += "  and cdate >= @fromdate  and cdate <= @todate";
                        }
                        else if (model.datetype == "update_date")
                        {
                            query1 += "  and update_date >= @fromdate  and update_date <= @todate";
                            query2 += "  and update_date >= @fromdate  and update_date <= @todate";
                        }
                        else
                        {
                            query1 += "  and cdate >= @fromdate  and cdate <= @todate";
                            query2 += "  and cdate >= @fromdate  and cdate <= @todate";
                        }
                    }
                    else
                    {
                        if (model.datetype == "cdate")
                        {
                            query1 += "  and cdate >= concat(CURDATE(), ' 00:00:00') and cdate <= concat(CURDATE(), ' 23:59:59')";
                            query2 += "  and cdate >= concat(CURDATE(), ' 00:00:00') and cdate <= concat(CURDATE(), ' 23:59:59')";
                        }
                        else if (model.datetype == "update_date")
                        {
                            query1 += "  and update_date >= concat(CURDATE(), ' 00:00:00') and update_date <= concat(CURDATE(), ' 23:59:59')";
                            query2 += "  and update_date >= concat(CURDATE(), ' 00:00:00') and update_date <= concat(CURDATE(), ' 23:59:59')";
                        }
                        else
                        {
                            query1 += "  and cdate >= concat(CURDATE(), ' 00:00:00') and cdate <= concat(CURDATE(), ' 23:59:59')";
                            query2 += "  and cdate >= concat(CURDATE(), ' 00:00:00') and cdate <= concat(CURDATE(), ' 23:59:59')";
                        }
                    }
                    if (!string.IsNullOrWhiteSpace(model.status))
                    {
                        query1 += " and status=@Status";
                        query2 += " and status=@Status";
                    }
                    if (model.userType == "Multi Client")
                    {
                        query1 += string.Format(" and udf1 IN('{0}') ", string.Join("','", parameters));
                        query2 += string.Format(" and udf1 IN('{0}') ", string.Join("','", parameters));
                    }
                    else
                    {
                        if (!string.IsNullOrWhiteSpace(model.client))
                        {
                            query1 += string.Format(" and udf1 IN('{0}') ", string.Join("','", parameters));
                            query2 += string.Format(" and udf1 IN('{0}') ", string.Join("','", parameters));
                        }
                    }
                    if (!string.IsNullOrWhiteSpace(model.PG))
                    {
                        query1 += " and udf2=@PG";
                        query2 += " and udf2=@PG";
                    }
                    if (!string.IsNullOrWhiteSpace(model.PGaccount))
                    {
                        query1 += " and account_name=@PGaccount";
                        query2 += " and account_name=@PGaccount";
                    }
                }
                if (string.IsNullOrWhiteSpace(model.search) && string.IsNullOrWhiteSpace(model.FromDate) && string.IsNullOrWhiteSpace(model.ToDate) && string.IsNullOrWhiteSpace(model.status) &&
                    string.IsNullOrWhiteSpace(model.client) && string.IsNullOrWhiteSpace(model.PG) && string.IsNullOrWhiteSpace(model.PGaccount))
                {
                    query1 += " and id=0";
                    query2 += " and id=0";
                }
                if (model.IsExcel != 1)
                {
                    query2 += " ORDER BY " + model.Sort + " desc LIMIT " + model.Start + "  , " + model.Length + " ;";

                }

                string strQuery = query1 + ';' + query2;
                if (model.IsExcel == 1)
                {
                    strQuery = query2;

                }

                return await _dbFunctions.ExecuteDataSetAsync(strQuery, new Dictionary<string, object>()
            {{ "refNum",model.search},{"username",model.username },{"Status",model.status },{"Client", model.client },{"PG", model.PG },{"PGaccount", model.PGaccount },{ "fromdate",model.FromDate },{"todate",model.ToDate} });

            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred: {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred: {ex.Message}", ex);
            }
        }


        private async Task<DataSet> GetOldWithdrawalData(Withdrawal model)
        {
            try
            {
                List<string> ClientarrayList = new List<string>();

                if (string.IsNullOrWhiteSpace(model.client))
                {
                    if (model.userType == "Multi Client")
                    {
                        ClientarrayList = await _commonRepository.GetMultiClientAccessList(model.username);
                    }
                }
                else
                {
                    List<string> add = new List<string>();
                    add.Add(model.client);

                    ClientarrayList = add;
                }

                var parameters = new string[ClientarrayList.Count];
                for (int i = 0; i < ClientarrayList.Count; i++)
                {
                    parameters[i] = string.Format(ClientarrayList[i], i);
                }

                string query1 = "SELECT * FROM hypto_fundtransfer_webhook_old T WHERE  1=1 ";
                string query2 = "SELECT * FROM hypto_fundtransfer_webhook_old Where 1=1 ";

                if (model.userType != "Admin" && model.userType != "SuperAdmin")
                {
                    query1 += " and showid = 0 ";
                    query2 += " and showid = 0 ";
                }
                if (!string.IsNullOrWhiteSpace(model.search))
                {
                    query1 += " and (reference_number=@refNum or bank_ref_num=@refNum) ";
                    query2 += " and (reference_number=@refNum or bank_ref_num=@refNum) ";
                }
                else
                {
                    if (!string.IsNullOrWhiteSpace(model.FromDate) && !string.IsNullOrWhiteSpace(model.ToDate))
                    {
                        if (model.datetype == "cdate")
                        {
                            query1 += "  and cdate >= @fromdate  and cdate <= @todate";
                            query2 += "  and cdate >= @fromdate  and cdate <= @todate";
                        }
                        else if (model.datetype == "update_date")
                        {
                            query1 += "  and update_date >= @fromdate  and update_date <= @todate";
                            query2 += "  and update_date >= @fromdate  and update_date <= @todate";
                        }
                        else
                        {
                            query1 += "  and cdate >= @fromdate  and cdate <= @todate";
                            query2 += "  and cdate >= @fromdate  and cdate <= @todate";
                        }
                    }
                    else
                    {
                        if (model.datetype == "cdate")
                        {
                            query1 += "  and cdate >= concat(CURDATE(), ' 00:00:00') and cdate <= concat(CURDATE(), ' 23:59:59')";
                            query2 += "  and cdate >= concat(CURDATE(), ' 00:00:00') and cdate <= concat(CURDATE(), ' 23:59:59')";
                        }
                        else if (model.datetype == "update_date")
                        {
                            query1 += "  and update_date >= concat(CURDATE(), ' 00:00:00') and update_date <= concat(CURDATE(), ' 23:59:59')";
                            query2 += "  and update_date >= concat(CURDATE(), ' 00:00:00') and update_date <= concat(CURDATE(), ' 23:59:59')";
                        }
                        else
                        {
                            query1 += "  and cdate >= concat(CURDATE(), ' 00:00:00') and cdate <= concat(CURDATE(), ' 23:59:59')";
                            query2 += "  and cdate >= concat(CURDATE(), ' 00:00:00') and cdate <= concat(CURDATE(), ' 23:59:59')";
                        }
                    }
                    if (!string.IsNullOrWhiteSpace(model.status))
                    {
                        query1 += " and status=@Status";
                        query2 += " and status=@Status";
                    }
                    if (model.userType == "Multi Client")
                    {
                        query1 += string.Format(" and udf1 IN('{0}') ", string.Join("','", parameters));
                        query2 += string.Format(" and udf1 IN('{0}') ", string.Join("','", parameters));
                    }
                    else
                    {
                        if (!string.IsNullOrWhiteSpace(model.client))
                        {
                            query1 += string.Format(" and udf1 IN('{0}') ", string.Join("','", parameters));
                            query2 += string.Format(" and udf1 IN('{0}') ", string.Join("','", parameters));
                        }
                    }
                    if (!string.IsNullOrWhiteSpace(model.PG))
                    {
                        query1 += " and udf2=@PG";
                        query2 += " and udf2=@PG";
                    }
                    if (!string.IsNullOrWhiteSpace(model.PGaccount))
                    {
                        query1 += " and account_name=@PGaccount";
                        query2 += " and account_name=@PGaccount";
                    }
                }
                if (string.IsNullOrWhiteSpace(model.search) && string.IsNullOrWhiteSpace(model.FromDate) && string.IsNullOrWhiteSpace(model.ToDate) && string.IsNullOrWhiteSpace(model.status) &&
                    string.IsNullOrWhiteSpace(model.client) && string.IsNullOrWhiteSpace(model.PG) && string.IsNullOrWhiteSpace(model.PGaccount))
                {
                    query1 += " and id=0";
                    query2 += " and id=0";
                }
                if (model.IsExcel != 1)
                {
                    query2 += " ORDER BY " + model.Sort + " desc LIMIT " + model.Start + "  , " + model.Length + " ;";

                }

                string strQuery = query1 + ';' + query2;

                if (model.IsExcel == 1)
                {
                    strQuery = query2;

                }

                return await _dbFunctions.ExecuteDataSetAsync(strQuery, new Dictionary<string, object>()
            {{ "refNum",model.search},{"username",model.username },{"Status",model.status },{"Client", model.client },{"PG", model.PG },{"PGaccount", model.PGaccount },{ "fromdate",model.FromDate },{"todate",model.ToDate} });

            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred: {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred: {ex.Message}", ex);
            }
        }


        public async Task<dynamic> ResendPayoutWebhook(string id)
        {
            ResponseModel response = new ResponseModel();
            try
            {
                if (string.IsNullOrEmpty(id) || id == "0")
                {
                    response.isvalid = false;
                    response.msg = "Criteria Missing...!";
                }
                else
                {
                    int res = SafeConversion.ConvertToInt(await _dbFunctions.ExecuteNonQueryAsync("update hypto_fundtransfer_webhook set process=0,attempt=0,httpCode='' where id=@id", new Dictionary<string, object>() { { "id", id } }, false));
                    if (res == 0)
                    {
                        response.isvalid = true;
                        response.msg = "Webhook Sent Successfully.";

                    }
                    else
                    {
                        response.isvalid = false;
                        response.msg = "Error Webhook Failed !!";
                    }
                }
            }
            catch (Exception ex)
            {
                response.isvalid = false;
                response.msg = ex.Message;
            }
            return response;
        }


        public async Task<dynamic> CancelPendingPayout(Withdrawal model)
        {
            ResponseModel response = new ResponseModel();
            try
            {
                if (string.IsNullOrEmpty(model.Id) || model.Id == "0")
                {
                    response.isvalid = false;
                    response.msg = "Criteria Missing...!";
                }
                else
                {
                    if (model.userType == "Admin" || model.userType == "SuperAdmin")
                    {
                        int res = SafeConversion.ConvertToInt(await _dbFunctions.ExecuteNonQueryAsync("update hypto_fundtransfer_webhook set status='FAILED',reason='Pending Status Cancelled By Admin',note=@username,process=0,attempt=0 where id=@id and status='PENDING'", new Dictionary<string, object>() { { "username", model.username }, { "id", model.Id } }, false));
                        if (res == 0)
                        {
                            response.isvalid = true;
                            response.msg = "Webhook Sent Successfully.";

                        }
                        else
                        {
                            response.isvalid = false;
                            response.msg = "Error Webhook Failed !!";
                        }
                    }
                    else
                    {
                        response.isvalid = false;
                        response.msg = "You do not have permission to Access this page";
                    }
                }
            }
            catch (Exception ex)
            {
                response.isvalid = false;
                response.msg = ex.Message;
            }
            return response;
        }

        public async Task<dynamic> MakePayoutFailed(Withdrawal model)
        {
            ResponseModel response = new ResponseModel();
            try
            {
                if (string.IsNullOrEmpty(model.Id) || model.Id == "0")
                {
                    response.isvalid = false;
                    response.msg = "Criteria Missing...!";
                }
                else
                {
                    if (model.userType == "Admin" || model.userType == "SuperAdmin")
                    {
                        int res = SafeConversion.ConvertToInt(await _dbFunctions.ExecuteNonQueryAsync("update hypto_fundtransfer_webhook set reason='Failed and Returned',status='FAILED',payout_fee='0.00',settel_amount='0.00',process=0,attempt=0,httpCode='' where id=@id", new Dictionary<string, object>() { { "id", model.Id } }, false));
                        if (res == 0)
                        {
                            response.isvalid = true;
                            response.msg = "Webhook Sent Successfully.";

                        }
                        else
                        {
                            response.isvalid = false;
                            response.msg = "Error Webhook Failed !!";
                        }
                    }
                    else
                    {
                        response.isvalid = false;
                        response.msg = "You do not have permission to Access this page";
                    }
                }
            }
            catch (Exception ex)
            {
                response.isvalid = false;
                response.msg = ex.Message;
            }
            return response;
        }
        public async Task<dynamic> GetGeneralMasterList(string ListName)
        {
            try
            {
                return await _commonRepository.GetGeneralMasterListAsync(ListName);
            }
            catch (Exception)
            {

                throw;
            }
        }

        #endregion

    }
}
