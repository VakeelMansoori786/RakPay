using JWTAuthenticationManager.Models;
using JWTAuthenticationManager;
using Microsoft.AspNetCore.Http.Features;
using RakPayAPI.Interface;
using System.Data;
using System.Data.Common;
using RakPayAPI.Helper;
using System.Text;
using MySql.Data.MySqlClient;
using RakPayAPI.Models;
using System.Xml.Linq;
using System.Security.Principal;
using MySqlX.XDevAPI.Common;
using MySqlX.XDevAPI;

namespace RakPayAPI.Repository
{
    public class DashboardRepository : IDashboardRepository
    {

        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly ICommonRepository _commonRepository;
        private readonly DBFunction _dbFunctions;
        public DashboardRepository(IHttpContextAccessor httpContextAccessor, DBFunction dBFunctions, ICommonRepository commonRepository)
        {
            _httpContextAccessor = httpContextAccessor;
            _dbFunctions = dBFunctions;
            _commonRepository = commonRepository;
        }

        public async Task<dynamic> GetDashboardData(string userRole, string userName, string client, string pg, string pgAccount, string btnRefresh)
        {

            Dashboard dashboard = new Dashboard();
            DataSet ds = new DataSet();
            DataTable dtTxn = new DataTable();
            bool isValid = false;

            List<TransactionModel> transactionModelList = new List<TransactionModel>();
            try
            {
                string query = await GenerateQueryBasedOnRole(userRole, client, pg, pgAccount, btnRefresh, userName);

                ds = await _dbFunctions.ExecuteDataSetAsync(query, new Dictionary<string, object>() { { "client", client }, { "PG", pg }, { "pgAccount", pgAccount } });
                if (ds.Tables.Count > 0)
                {
                    dashboard.trans_count = ds.Tables[0].Rows[0]["trans_count"].ToString();
                    dashboard.trans_amount = ds.Tables[0].Rows[0]["trans_amount"].ToString();
                    dashboard.payout_count = ds.Tables[1].Rows[0]["payout_count"].ToString();
                    dashboard.payout_amount = ds.Tables[1].Rows[0]["payout_amount"].ToString();
                }

                dtTxn = await _dbFunctions.ExecuteDataTableAsync(query.Split(';')[2].ToString() + " ORDER BY cdate DESC LIMIT 100;", new Dictionary<string, object>() { { "client", client }, { "PG", pg }, { "pgAccount", pgAccount } });
                foreach (DataRow dr in dtTxn.Rows)
                {
                    TransactionModel model = new TransactionModel();

                    model.cdate = Convert.ToDateTime(dr["cdate"]).ToString("dd-MM-yyyy HH:mm");
                    model.order_id = dr["order_id"].ToString();
                    model.amount = dr["amount"].ToString();
                    model.Associate_Fee = dr["associate_fee"].ToString();
                    model.PG_Fee = userRole != "Multi Client" ? dr["pg_fee"].ToString() : null;
                    model.settel_amount = userRole != "Multi Client" ? dr["settel_amount"].ToString() : null;
                    model.utr = dr["utr"].ToString();
                    model.status = dr["status"].ToString();
                    model.pay_mode = dr["pay_mode"].ToString();
                    model.PG = (userRole == "Admin" || userRole == "SuperAdmin") ? dr["PG"].ToString() : null;
                    model.client = (userRole == "Admin" || userRole == "SuperAdmin") ? dr["client"].ToString() : null;
                    model.reason = dr["reason"].ToString();
                    model.account_name = dr["account_name"].ToString();

                    transactionModelList.Add(model);
                }
                dashboard.transactionModelList = transactionModelList;

                return new { result = dashboard, isValid = true, msg = "Success" };




            }
            catch (Exception ex)
            {
                return new { result = "", isValid = false, msg = ex.Message };
            }


        }


        private async Task<string> GenerateQueryBasedOnRole(string userRole, string client, string pg, string pgAccount, string btnRefresh, string userName)
        {
            string baseTransactionQuery = "SELECT count(1) AS trans_count, IFNULL(SUM(CAST(amount AS DECIMAL(14,2))), 0) AS trans_amount FROM master_transaction WHERE status IN ('COMPLETED', 'SUCCESS', 'Successful') AND cdate >= CONCAT(CURDATE(), ' 00:00:00') AND cdate <= CONCAT(CURDATE(), ' 23:59:59')";
            string basePayoutQuery = "SELECT count(*) AS payout_count, CASE WHEN SUM(settled_amount) > 0 THEN ROUND(SUM(settled_amount), 2) ELSE '0' END AS payout_amount FROM hypto_fundtransfer_webhook WHERE status IN ('COMPLETED', 'SUCCESS', 'Successful', 'PENDING') AND cdate >= CONCAT(CURDATE(), ' 00:00:00') AND cdate <= CONCAT(CURDATE(), ' 23:59:59')";
            string baseTransactionDetailsQuery = "SELECT * FROM master_transaction WHERE cdate >= CONCAT(CURDATE(), ' 00:00:00') AND cdate <= CONCAT(CURDATE(), ' 23:59:59')";

            StringBuilder queryBuilder = new StringBuilder();

            switch (userRole)
            {
                case "SuperAdmin":
                case "Admin":
                    if (!string.IsNullOrWhiteSpace(pg))
                    {
                        baseTransactionQuery += " AND PG = @PG";
                        baseTransactionDetailsQuery += " AND PG = @PG";
                    }
                    if (!string.IsNullOrWhiteSpace(pgAccount))
                    {
                        baseTransactionQuery += " AND account_name = @pgAccount";
                        baseTransactionDetailsQuery += " AND account_name = @pgAccount";
                    }
                    if (!string.IsNullOrWhiteSpace(client))
                    {
                        baseTransactionQuery += " AND client = @client";
                        basePayoutQuery += " AND udf1 = @client";
                        baseTransactionDetailsQuery += " AND client = @client";
                    }
                    queryBuilder.Append(baseTransactionQuery).Append(";");
                    queryBuilder.Append(basePayoutQuery).Append(";");
                    queryBuilder.Append(baseTransactionDetailsQuery);
                    break;

                case "Multi Client":

                    List<string> clientList;

                    if (string.IsNullOrWhiteSpace(client))
                    {
                        clientList = await _commonRepository.GetMultiClientAccessList(userName);
                    }
                    else
                    {
                        clientList = new List<string> { client };
                    }

                    string clientInClause = string.Join("','", clientList);

                    baseTransactionQuery += $" AND client IN ('{clientInClause}')";
                    basePayoutQuery += $" AND udf1 IN ('{clientInClause}')";
                    baseTransactionDetailsQuery += $" AND client IN ('{clientInClause}')";
                    queryBuilder.Append(baseTransactionQuery).Append(";");
                    queryBuilder.Append(basePayoutQuery).Append(";");
                    queryBuilder.Append(baseTransactionDetailsQuery);
                    break;

                default:
                    if (!string.IsNullOrWhiteSpace(client))
                    {
                        baseTransactionQuery += " AND client = @client";
                        basePayoutQuery += " AND udf1 = @client";
                        baseTransactionDetailsQuery += " AND client = @client";
                    }

                    switch (btnRefresh)
                    {
                        case "UPI Transaction":
                            baseTransactionQuery += " AND PG NOT IN ('Manual Deposit', 'AddOn')";
                            baseTransactionDetailsQuery += " AND PG NOT IN ('Manual Deposit', 'AddOn')";
                            break;

                        case "AddOn Deposit":
                            baseTransactionQuery += " AND PG = 'AddOn'";
                            baseTransactionDetailsQuery += " AND PG = 'AddOn'";
                            break;

                        case "Manual Transaction":
                            baseTransactionQuery += " AND PG = 'Manual Deposit'";
                            baseTransactionDetailsQuery += " AND PG = 'Manual Deposit'";
                            break;

                        default:
                            break;
                    }

                    queryBuilder.Append(baseTransactionQuery).Append(";");
                    queryBuilder.Append(basePayoutQuery).Append(";");
                    queryBuilder.Append(baseTransactionDetailsQuery);
                    break;
            }

            return queryBuilder.ToString();
        }


        public async Task<dynamic> GetPayoutBalanceForDashboard(string client)
        {
            try
            {
                return await _dbFunctions.ExecuteDataTableAsync("CalculatePayoutByClient",
   new Dictionary<string, object>() { { "Merchant", client } }, true);
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }



        }

        public async Task<dynamic> LoadChartData(string pg, string client)
        {
            try
            {
                var result = new List<Dictionary<string, object>>();

                // Base SQL query
                string query = @"
            SELECT 
                main.txn_hour,
                main.total_amount,
                SUM(main.total_amount) OVER (PARTITION BY DATE(main.txn_hour) ORDER BY main.txn_hour) AS total_sum_day
            FROM (
                SELECT 
                    DATE_FORMAT(cdate, '%Y-%m-%d %H:00') AS txn_hour,
                    REPLACE(
                        IFNULL(FORMAT(SUM(ROUND(amount, 2)), 2), '0.00'), 
                        ',', ''
                    ) AS total_amount
                FROM 
                    master_transaction
                WHERE 
                    status IN ('COMPLETED', 'SUCCESS', 'Successful') 
                    AND cdate >= DATE_SUB(NOW(), INTERVAL 4 DAY)
        ";

                if (!string.IsNullOrWhiteSpace(pg))
                    query += " AND PG = @PG";
                if (!string.IsNullOrWhiteSpace(client))
                    query += " AND client = @client";

                query += @"
                GROUP BY DATE_FORMAT(cdate, '%Y-%m-%d %H:00')
            ) AS main
            ORDER BY main.txn_hour DESC;
        ";
                var dt = await _dbFunctions.ExecuteDataTableAsync(query, new Dictionary<string, object>() { { "PG", pg }, { "client", client } });

                foreach (DataRow reader in dt.Rows)
                {
                    result.Add(new Dictionary<string, object>
                    {
                        ["txnHour"] = reader["txn_hour"].ToString(),
                        ["totalAmount"] = Convert.ToDecimal(reader["total_amount"]),
                        ["totalSumDay"] = Convert.ToDecimal(reader["total_sum_day"])
                    });
                }



                return result;
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }

        }


        public async Task<dynamic> LoadSuccessChartData(string client)
        {
            try
            {
                var result = new List<Dictionary<string, object>>();

                string query = @"
        SELECT 
            DATE_FORMAT(co.cdate, '%H:00:00') AS Hour,
            co.client,
            COUNT(DISTINCT co.order_id) AS Total_Orders, 
            SUM(CASE WHEN mt.status = 'COMPLETED' THEN 1 ELSE 0 END) AS Success, 
            SUM(CASE WHEN mt.status = 'FAILED' THEN 1 ELSE 0 END) AS Failed, 
            ROUND(
                (SUM(CASE WHEN mt.status = 'COMPLETED' THEN 1 ELSE 0 END) / 
                 COUNT(DISTINCT co.order_id) * 100), 2
            ) AS Success_Rate
        FROM 
            create_order co
        LEFT JOIN 
            master_transaction mt ON co.order_id = mt.order_id
        WHERE  
            co.cdate >= CURRENT_DATE() 
            AND co.cdate < CURRENT_DATE() + INTERVAL 1 DAY  
            AND co.PG <> 'null' 
            AND co.client = @client
        GROUP BY 
            co.client,
            HOUR(co.cdate)
        ORDER BY 
            co.cdate;
    ";

                var parameters = new Dictionary<string, object>
    {
        { "@client", client }
    };
                var dt = await _dbFunctions.ExecuteDataTableAsync(query, parameters);

                foreach (DataRow reader in dt.Rows)
                {
                    result.Add(new Dictionary<string, object>
                    {
                        ["Hour"] = reader["Hour"].ToString(),
                        ["client"] = reader["client"].ToString(),
                        ["Total_Orders"] = Convert.ToDecimal(reader["Total_Orders"]),
                        ["Success"] = Convert.ToDecimal(reader["Success"]),
                        ["Failed"] = Convert.ToDecimal(reader["Failed"]),
                        ["Success_Rate"] = Convert.ToDecimal(reader["Success_Rate"])
                    });
                }

                return result;
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }
        }

        public async Task<dynamic> GetPayinReport(string pg, string pgaccount)
        {
            try
            {
                var payinReport = new List<GatwayPayinReport>();
                string str1 = "";
                string str2 = "";
                string str3 = str1 + "(SELECT pg AS Gateway, account_name as AccountName, cast(sum(ROUND(Amount, 2)) as decimal(18,2)) as TodayCollection FROM master_transaction" +
                                " WHERE cdate >= concat(CURDATE(), ' 00:00:01') AND cdate <= concat(CURDATE(), ' 23:59:59') AND status IN ('COMPLETED','SUCCESS','Successful')";
                string str4 = str2 + " UNION" +
                                " all(SELECT 'Z','<b>Total</b>',(SELECT cast(sum(ROUND(Amount, 2)) as decimal(18,2)) as TodayCollection FROM master_transaction " +
                                " WHERE cdate >=concat(CURDATE(), ' 00:00:01') AND cdate <= concat(CURDATE(), ' 23:59:59') AND status IN ('COMPLETED','SUCCESS','Successful')";
                if (!string.IsNullOrWhiteSpace(pg) && string.IsNullOrWhiteSpace(pgaccount))
                {
                    str3 += " AND pg=@pg";
                    str4 += " AND pg=@pg";
                }
                else if (!string.IsNullOrWhiteSpace(pg) && !string.IsNullOrWhiteSpace(pgaccount))
                {
                    str3 += " AND pg=@pg AND account_name=@account_name";
                    str4 += " AND pg=@pg AND account_name=@account_name";
                }

                string query = str3 + " GROUP BY pg, account_name ORDER BY TodayCollection ASC)" +
                                     " " + (str4 + " )) ORDER BY TodayCollection ASC;");

                var parameters = new Dictionary<string, object>
                {
        { "@pg", pg },
        { "@account_name", pgaccount },
    };
                var dt = await _dbFunctions.ExecuteDataTableAsync(query, parameters);

                foreach (DataRow reader in dt.Rows)
                {
                    payinReport.Add(new GatwayPayinReport()
                    {
                        Gatway = reader["Gateway"].ToString() == "Z" ? "" : reader["Gateway"].ToString(),
                        AccountName = reader["AccountName"].ToString(),
                        TodayCollection = string.IsNullOrWhiteSpace(reader["TodayCollection"].ToString())
                                                     ? 0M
                                                     : Convert.ToDecimal(reader["TodayCollection"].ToString())
                    });
                }
                return payinReport;
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }

        }

        public async Task<dynamic> GetRushReport(string reporttype)
        {
            try
            {
                var rushReport = new List<GatwayRushReport>();
                string empty = string.Empty;

                string query = !(reporttype == "groupwise")
                    ? "SELECT udf1, count, sum FROM ( SELECT COALESCE(udf1, 'TOTAL') AS udf1, COUNT(*) AS count, ROUND(SUM(amount), 0) AS sum FROM hypto_fundtransfer_webhook WHERE UDF2 = 'RUSH' AND status = 'PENDING' AND access = 0 GROUP BY udf1 WITH ROLLUP) AS subquery ORDER BY CASE WHEN udf1 = 'TOTAL' THEN 1 ELSE 0 END, sum DESC;"
                    : "SELECT CASE WHEN amount <= 1000 THEN 'A<1K' " +
                      "WHEN amount > 1000 AND amount < 3000 THEN 'B_1K-3K' " +
                      "WHEN amount >= 3000 AND amount < 5000 THEN 'C_3K-5K' " +
                      "WHEN amount >= 5000 AND amount < 10000 THEN 'D_5K-10K' " +
                      "WHEN amount >= 10000 AND amount < 15000 THEN 'E_10K-15K' " +
                      "WHEN amount >= 15000 AND amount < 25000 THEN 'F_15K-25K' " +
                      "WHEN amount >= 25000 AND amount < 35000 THEN 'G_25K-35K' " +
                      "WHEN amount >= 35000 AND amount < 40000 THEN 'H_35K-40K' " +
                      "WHEN amount >= 40000 AND amount < 50000 THEN 'I_40K-50K' " +
                      "ELSE 'J>50K' END AS amount_group, " +
                      "COUNT(*) AS count, FORMAT(SUM(amount), 'N0', 'en-IN') AS sum_amount " +
                      "FROM hypto_fundtransfer_webhook " +
                      "WHERE udf2 = 'RUSH' AND status = 'PENDING' AND access = 0 " +
                      "GROUP BY CASE WHEN amount <= 1000 THEN 'A<1K' " +
                      "WHEN amount > 1000 AND amount < 3000 THEN 'B_1K-3K' " +
                      "WHEN amount >= 3000 AND amount < 5000 THEN 'C_3K-5K' " +
                      "WHEN amount >= 5000 AND amount < 10000 THEN 'D_5K-10K' " +
                      "WHEN amount >= 10000 AND amount < 15000 THEN 'E_10K-15K' " +
                      "WHEN amount >= 15000 AND amount < 25000 THEN 'F_15K-25K' " +
                      "WHEN amount >= 25000 AND amount < 35000 THEN 'G_25K-35K' " +
                      "WHEN amount >= 35000 AND amount < 40000 THEN 'H_35K-40K' " +
                      "WHEN amount >= 40000 AND amount < 50000 THEN 'I_40K-50K' " +
                      "ELSE 'J>50K' END " +
                      "UNION " +
                      "SELECT 'TOTAL' AS amount_group, " +
                      "COUNT(*) AS count, FORMAT(SUM(amount), 'N0', 'en-IN') AS sum_amount " +
                      "FROM hypto_fundtransfer_webhook " +
                      "WHERE udf2 = 'RUSH' AND status = 'PENDING' AND access = 0 " +
                      "ORDER BY CASE WHEN amount_group = 'A<1K' THEN 1 " +
                      "WHEN amount_group = 'B_1K-3K' THEN 2 " +
                      "WHEN amount_group = 'C_3K-5K' THEN 3 " +
                      "WHEN amount_group = 'D_5K-10K' THEN 4 " +
                      "WHEN amount_group = 'E_10K-15K' THEN 5 " +
                      "WHEN amount_group = 'F_15K-25K' THEN 6 " +
                      "WHEN amount_group = 'G_25K-35K' THEN 7 " +
                      "WHEN amount_group = 'H_35K-40K' THEN 8 " +
                      "WHEN amount_group = 'I_40K-50K' THEN 9 " +
                      "WHEN amount_group = 'J>50K' THEN 10 " +
                      "WHEN amount_group = 'TOTAL' THEN 11 END;";

               
                var dt = await _dbFunctions.ExecuteDataTableAsync(query);
                foreach (DataRow reader in dt.Rows)
                {
                    var gatwayRushReport = new GatwayRushReport();
                    if (reporttype == "groupwise")
                    {
                        gatwayRushReport.Gatway = reader["amount_group"].ToString();
                        gatwayRushReport.Count = reader["count"].ToString();
                        gatwayRushReport.Amount = Convert.ToDecimal(reader["sum_amount"].ToString());
                    }
                    else
                    {
                        gatwayRushReport.Gatway = reader["udf1"].ToString();
                        gatwayRushReport.Count = reader["count"].ToString();
                        gatwayRushReport.Amount = Convert.ToDecimal(reader["sum"].ToString());
                    }
                    rushReport.Add(gatwayRushReport);
                }
               

                return rushReport;
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }
        }

        public async Task<dynamic> GetCalCulateSuccessReport()
        {
            try
            {
                var culateSuccessReportList = new List<CalCulateSuccessReport>();

                string sqlQuery = "";
                sqlQuery += "SELECT";
                sqlQuery += " COALESCE(";
                sqlQuery += " CASE WHEN co.pay_mode = 'manual' THEN 'Manual'  END,";
                sqlQuery += " co.PG";
                sqlQuery += " ) AS PG, co.client,";
                sqlQuery += " COUNT(DISTINCT co.order_id) AS Total_Orders,";
                sqlQuery += " SUM(CASE WHEN mt.status = 'COMPLETED' THEN 1 ELSE 0 END) AS Success,";
                sqlQuery += " SUM(CASE WHEN mt.status = 'FAILED' THEN 1 ELSE 0 END) AS Failed,";
                sqlQuery += " ROUND((SUM(CASE WHEN mt.status = 'COMPLETED' THEN 1 ELSE 0 END) / COUNT(DISTINCT co.order_id) * 100),2) AS Success_Rate";
                sqlQuery += " FROM";
                sqlQuery += " create_order co";
                sqlQuery += " LEFT JOIN";
                sqlQuery += " master_transaction mt ON co.order_id = mt.order_id";
                sqlQuery += " WHERE co.cdate >= CURRENT_DATE() AND co.cdate < CURRENT_DATE() + INTERVAL 1 DAY and co.PG <> 'null' GROUP BY PG, co.client;";

                var dt = await _dbFunctions.ExecuteDataTableAsync(sqlQuery);
                foreach (DataRow reader in dt.Rows)
                {
                    var culateSuccessReport = new CalCulateSuccessReport
                    {
                        PG = reader["PG"].ToString(),
                        Client = reader["client"].ToString(),
                        TotalOrders = reader["Total_Orders"].ToString(),
                        Success = reader["Success"].ToString(),
                        Failed = reader["Failed"].ToString(),
                        SuccessRate = Convert.ToDouble(reader["Success_Rate"].ToString())
                    };

                    // Assign Colors based on SuccessRate
                    if (culateSuccessReport.SuccessRate >= 50.0)
                        culateSuccessReport.Colors = "success";
                    else if (culateSuccessReport.SuccessRate >= 40.0 && culateSuccessReport.SuccessRate < 50.0)
                        culateSuccessReport.Colors = "warning";
                    else if (culateSuccessReport.SuccessRate < 40.0)
                        culateSuccessReport.Colors = "danger";

                    culateSuccessReportList.Add(culateSuccessReport);
                }
                  
                    return culateSuccessReportList;
                }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }
        }

        public async Task<dynamic> GetSuccssCalCulateReportByPg(string pg, string client, string tim, string date)
        {
            try
            {

                var successReportPerPg = new List<CalCulateSuccessReport>();


                var str = @"
        SELECT
            COALESCE(
                CASE WHEN co.pay_mode = 'manual' THEN 'Manual' END,
                co.PG
            ) AS PG,
            COUNT(DISTINCT co.order_id) AS Total_Orders,
            SUM(CASE WHEN mt.status = 'COMPLETED' THEN 1 ELSE 0 END) AS Success,
            SUM(CASE WHEN mt.status = 'FAILED' THEN 1 ELSE 0 END) AS Failed,
            ROUND((SUM(CASE WHEN mt.status = 'COMPLETED' THEN 1 ELSE 0 END) / COUNT(DISTINCT co.order_id) * 100), 2) AS Success_Rate
        FROM
            create_order co
        LEFT JOIN
            master_transaction mt ON co.order_id = mt.order_id
        WHERE
    ";

                // Build WHERE clause dynamically
                var whereClauses = new List<string>();
                var parameters = new Dictionary<string, object>();

                if (string.IsNullOrWhiteSpace(pg) && string.IsNullOrWhiteSpace(tim) && string.IsNullOrWhiteSpace(date))
                {
                    whereClauses.Add("co.cdate >= CURRENT_DATE() AND co.cdate < CURRENT_DATE() + INTERVAL 1 DAY");
                }
                if (!string.IsNullOrWhiteSpace(pg))
                {
                    whereClauses.Add("co.PG = @pg");
                    parameters.Add("@pg", pg);

                    if (string.IsNullOrWhiteSpace(date) && string.IsNullOrWhiteSpace(tim))
                    {
                        whereClauses.Add("co.cdate >= CURRENT_DATE() AND co.cdate < CURRENT_DATE() + INTERVAL 1 DAY");
                    }
                }
                if (!string.IsNullOrWhiteSpace(tim))
                {
                    whereClauses.Add("co.cdate BETWEEN DATE_SUB(NOW(), INTERVAL @tim MINUTE) AND NOW()");
                    parameters.Add("@tim", tim);
                }
                if (!string.IsNullOrWhiteSpace(date))
                {
                    whereClauses.Add("co.cdate >= CONCAT(@date, ' 00:00:01') AND co.cdate <= CONCAT(@date, ' 23:59:59')");
                    parameters.Add("@date", date);
                }

                // Finalize WHERE clause and query
                whereClauses.Add("co.PG <> 'null'");
                str += string.Join(" AND ", whereClauses) + " GROUP BY PG;";

                var dt = await _dbFunctions.ExecuteDataTableAsync(str, parameters);

                foreach (DataRow reader in dt.Rows)
                {
                    var report = new CalCulateSuccessReport
                    {
                        PG = reader["PG"].ToString(),
                        TotalOrders = reader["Total_Orders"].ToString(),
                        Success = reader["Success"].ToString(),
                        Failed = reader["Failed"].ToString(),
                        SuccessRate = Convert.ToDouble(reader["Success_Rate"].ToString())
                    };

                    // Assign colors based on success rate
                    if (report.SuccessRate >= 50.0)
                        report.Colors = "success";
                    else if (report.SuccessRate >= 40.0 && report.SuccessRate < 50.0)
                        report.Colors = "warning";
                    else
                        report.Colors = "danger";

                    successReportPerPg.Add(report);
                }
                return successReportPerPg;
                }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }
        }

        public async Task<dynamic> GetDashboardTransaction(string userRole, string userName, string client, string pg, string pgAccount, string btnRefresh)
        {
            try
            {
                string trans_count = "0";
                string trans_amount = "0";
                string baseTransactionQuery = "SELECT count(id) AS trans_count, IFNULL(SUM(CAST(amount AS DECIMAL(14,2))), 0) AS trans_amount FROM master_transaction WHERE status IN ('COMPLETED', 'SUCCESS', 'Successful') AND cdate >= CONCAT(CURDATE(), ' 00:00:00') AND cdate <= CONCAT(CURDATE(), ' 23:59:59')";
                switch (userRole)
                {
                    case "SuperAdmin":
                    case "Admin":
                        if (!string.IsNullOrWhiteSpace(pg))
                        {
                            baseTransactionQuery += " AND PG = @PG";
                        }
                        if (!string.IsNullOrWhiteSpace(pgAccount))
                        {
                            baseTransactionQuery += " AND account_name = @pgAccount";
                        }
                        if (!string.IsNullOrWhiteSpace(client))
                        {
                            baseTransactionQuery += " AND client = @client";
                        }
                        break;

                    case "Multi Client":

                        List<string> clientList;

                        if (string.IsNullOrWhiteSpace(client))
                        {
                            clientList = await _commonRepository.GetMultiClientAccessList(userName);
                        }
                        else
                        {
                            clientList = new List<string> { client };
                        }

                        string clientInClause = string.Join("','", clientList);

                        baseTransactionQuery += $" AND client IN ('{clientInClause}')";
                        break;

                    default:
                        if (!string.IsNullOrWhiteSpace(client))
                        {
                            baseTransactionQuery += " AND client = @client";
                        }

                        switch (btnRefresh)
                        {
                            case "UPI Transaction":
                                baseTransactionQuery += " AND PG NOT IN ('Manual Deposit', 'AddOn')";
                                break;

                            case "AddOn Deposit":
                                baseTransactionQuery += " AND PG = 'AddOn'";
                                break;

                            case "Manual Transaction":
                                baseTransactionQuery += " AND PG = 'Manual Deposit'";
                                break;

                            default:
                                break;
                        }

                        break;

                }
                baseTransactionQuery = baseTransactionQuery + ";";
                var parameters = new Dictionary<string, object>
                {
        { "@client", client },
        { "@pg", pg },
        { "@pgAccount", pgAccount }
    };
                var dt = await _dbFunctions.ExecuteDataTableAsync(baseTransactionQuery, parameters);
                if (dt.Rows.Count > 0)
                {
                    trans_count = dt.Rows[0]["trans_count"].ToString();
                    trans_amount = dt.Rows[0]["trans_amount"].ToString();
                }
                return new { trans_count, trans_amount };
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }
        }

        public async Task<dynamic> GetDashboardPayout(string userRole, string userName, string client, string pg, string pgAccount, string btnRefresh)
        {
            try
            {
                string payout_count = "0";
                string payout_amount = "0";
                string basePayoutQuery = "SELECT count(*) AS payout_count, CASE WHEN SUM(settled_amount) > 0 THEN ROUND(SUM(settled_amount), 2) ELSE '0' END AS payout_amount FROM hypto_fundtransfer_webhook WHERE status IN ('COMPLETED', 'SUCCESS', 'Successful', 'PENDING') AND cdate >= CONCAT(CURDATE(), ' 00:00:00') AND cdate <= CONCAT(CURDATE(), ' 23:59:59')";

                StringBuilder queryBuilder = new StringBuilder();

                switch (userRole)
                {
                    case "SuperAdmin":
                    case "Admin":

                        if (!string.IsNullOrWhiteSpace(client))
                        {
                            basePayoutQuery += " AND udf1 = @client";
                        }
                        break;

                    case "Multi Client":

                        List<string> clientList;

                        if (string.IsNullOrWhiteSpace(client))
                        {
                            clientList = await _commonRepository.GetMultiClientAccessList(userName);
                        }
                        else
                        {
                            clientList = new List<string> { client };
                        }

                        string clientInClause = string.Join("','", clientList);

                        basePayoutQuery += $" AND udf1 IN ('{clientInClause}')";
                        break;

                    default:
                        if (!string.IsNullOrWhiteSpace(client))
                        {
                            basePayoutQuery += " AND udf1 = @client";
                        }



                        break;
                }
                basePayoutQuery = basePayoutQuery + ";";
                var parameters = new Dictionary<string, object>
                {
        { "@client", client },
        { "@pg", pg },
        { "@pgAccount", pgAccount }
    };
                var dt = await _dbFunctions.ExecuteDataTableAsync(basePayoutQuery, parameters);

                if (dt.Rows.Count > 0)
                {

                    payout_count = dt.Rows[0]["payout_count"].ToString();
                    payout_amount = dt.Rows[0]["payout_amount"].ToString();
                }
                return new { payout_count, payout_amount };
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }
        }

        public async Task<dynamic> GetDashboardTransactionDetail(string userRole, string userName, string client, string pg, string pgAccount, string btnRefresh)
        {
            try
            {
                List<TransactionModel> transactionModelList = new List<TransactionModel>();
                string baseTransactionDetailsQuery = "SELECT * FROM master_transaction WHERE cdate >= CONCAT(CURDATE(), ' 00:00:00') AND cdate <= CONCAT(CURDATE(), ' 23:59:59')";
               
                switch (userRole)
                {
                    case "SuperAdmin":
                    case "Admin":
                        if (!string.IsNullOrWhiteSpace(pg))
                        {
                            baseTransactionDetailsQuery += " AND PG = @PG";
                        }
                        if (!string.IsNullOrWhiteSpace(pgAccount))
                        {
                            baseTransactionDetailsQuery += " AND account_name = @pgAccount";
                        }
                        if (!string.IsNullOrWhiteSpace(client))
                        {
                            baseTransactionDetailsQuery += " AND client = @client";
                        }
                        break;

                    case "Multi Client":

                        List<string> clientList;

                        if (string.IsNullOrWhiteSpace(client))
                        {
                            clientList = await _commonRepository.GetMultiClientAccessList(userName);
                        }
                        else
                        {
                            clientList = new List<string> { client };
                        }

                        string clientInClause = string.Join("','", clientList);

                        baseTransactionDetailsQuery += $" AND client IN ('{clientInClause}')";
                        break;

                    default:
                        if (!string.IsNullOrWhiteSpace(client))
                        {
                            baseTransactionDetailsQuery += " AND client = @client";
                        }

                        switch (btnRefresh)
                        {
                            case "UPI Transaction":
                                baseTransactionDetailsQuery += " AND PG NOT IN ('Manual Deposit', 'AddOn')";
                                break;

                            case "AddOn Deposit":
                                baseTransactionDetailsQuery += " AND PG = 'AddOn'";
                                break;

                            case "Manual Transaction":
                                baseTransactionDetailsQuery += " AND PG = 'Manual Deposit'";
                                break;

                            default:
                                break;
                        }

                        break;
                }

                baseTransactionDetailsQuery = baseTransactionDetailsQuery + " ORDER BY cdate DESC LIMIT 100;";

                var parameters = new Dictionary<string, object>
                {
        { "@client", client },
        { "@pg", pg },
        { "@pgAccount", pgAccount }
    };
                var dtTxn = await _dbFunctions.ExecuteDataTableAsync(baseTransactionDetailsQuery, parameters);
                foreach (DataRow dr in dtTxn.Rows)
                {
                    TransactionModel model = new TransactionModel();

                    model.cdate = Convert.ToDateTime(dr["cdate"]).ToString("dd-MM-yyyy HH:mm");
                    model.order_id = dr["order_id"].ToString();
                    model.amount = dr["amount"].ToString();
                    model.Associate_Fee = dr["Associate_Fee"].ToString();
                    model.PG_Fee = userRole != "Multi Client" ? dr["PG_Fee"].ToString() : null;
                    model.settel_amount = userRole != "Multi Client" ? dr["settel_amount"].ToString() : null;
                    model.utr = dr["utr"].ToString();
                    model.status = dr["status"].ToString();
                    model.pay_mode = dr["pay_mode"].ToString();
                    model.PG = (userRole == "Admin" || userRole == "SuperAdmin") ? dr["PG"].ToString() : null;
                    model.client = (userRole == "Admin" || userRole == "SuperAdmin") ? dr["client"].ToString() : null;
                    model.reason = dr["reason"].ToString();
                    model.account_name = dr["account_name"].ToString();

                    transactionModelList.Add(model);
                }

                return transactionModelList;
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }
        }
    }
}
