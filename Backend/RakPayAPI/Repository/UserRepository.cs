using JWTAuthenticationManager.Models;
using JWTAuthenticationManager;
using Microsoft.AspNetCore.Http.Features;
using RakPayAPI.Interface;
using System.Data;
using System.Data.Common;
using RakPayAPI.Helper;
using MySqlX.XDevAPI;
using System.Xml.Linq;
using MySql.Data.MySqlClient;

namespace RakPayAPI.Repository
{
    public class UserRepository:IUserRepository
    {

        private readonly JwtTokenHandler _jwtTokenHandler;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly DBFunction _dbFunctions;
        public UserRepository(JwtTokenHandler jwtTokenHandler, IHttpContextAccessor httpContextAccessor, DBFunction dBFunctions)
        {
            _jwtTokenHandler = jwtTokenHandler;
            _httpContextAccessor = httpContextAccessor;
            _dbFunctions = dBFunctions;
        }

       

        public async Task<dynamic> Login(AuthRequest login)
        {
            var feature = _httpContextAccessor.HttpContext?.Features.Get<IHttpConnectionFeature>();
            //CountryName = BsUser.CityStateCountByIp(LocalIPAddr);
            var localIpAddr = feature?.RemoteIpAddress?.ToString();
            var CountryName = "";

            try
            {
                
                
                    DataSet ds = await _dbFunctions.ExecuteDataSetAsync("pr_UserLogin",
              new Dictionary<string, object>() { { "p_username", login.userName }, { "p_password", Common.Encrypt(login.password) }, { "p_ip", localIpAddr }, { "p_country", CountryName } }, true);

                    if (ds != null && ds.Tables.Count > 0)
                    {
                        DataTable userTable = ds.Tables[0];
                        if (userTable.Rows.Count > 0)
                        {
                            DataRow userRow = userTable.Rows[0];
                            var authReq = new AuthRequest
                            {
                                userName = userRow["user_name"].ToString(),
                                userType = userRow["user_type"].ToString(),
                                client = userRow["client"].ToString(),
                                name = userRow["full_name"].ToString()
                            };
                            var authResponse = _jwtTokenHandler.GenrateJwtToken(authReq);
                            var res = new { accessToken = authResponse.access_token, expiration = authResponse.expires, Fullname = userRow["full_name"].ToString(), userType = userRow["user_type"].ToString(), client = userRow["client"].ToString(), menu = ds.Tables[1] };
                            return new { result = res, isError = false, msg = "Success" };
                        }
                    }
                    else
                    {
                        return new { result = "", isError = true, msg = "Invalid Credential." };
                    }
                }
                catch (MySqlException ex)
                {
                    return new { result = "", isError = true, msg = ex.Message };
                }
                catch (Exception ex)
                {
                    return new { result = "", isError = true, msg = ex.Message };
                }
            //var authReq = new AuthRequest
            //{
            //    userName = userName,
            //    password = login.password,
            //    client = client,
            //    userType = userType
            //};
            //var authResponse = _jwtTokenHandler.GenrateJwtToken(authReq);
            //var res = new { accessToken = authResponse.access_token, expiration = authResponse.expires, Fullname = name, userType = userType, client = client };
            //return new { result = res, isError = false, msg = "Success" };

            //   DataTable dtLogin = await _dbFunctions.ExecuteDataTableAsync("SELECT * FROM user_account WHERE user_name=@username AND password=@password AND active=1;",
            //   new Dictionary<string, object>() { { "username", login.userName }, { "password",Common.Encrypt(login.password) } });
            //   if (dtLogin.Rows.Count > 0)
            //   {

            //       CL = dtLogin.Rows[0]["client"].ToString();
            //       userName = dtLogin.Rows[0]["user_name"].ToString();
            //       userType = dtLogin.Rows[0]["user_type"].ToString();
            //       name = dtLogin.Rows[0]["full_name"].ToString();
            //       client = dtLogin.Rows[0]["client"].ToString();
            //       id = dtLogin.Rows[0]["user_account_id"].ToString();


            //       if (client == "user")
            //       {

            //       }

            //       var feature = _httpContextAccessor.HttpContext?.Features.Get<IHttpConnectionFeature>();
            //       try
            //       {
            //           var localIpAddr = feature?.RemoteIpAddress?.ToString();
            //           //CountryName = BsUser.CityStateCountByIp(LocalIPAddr);

            //           await _dbFunctions.ExecuteNonQueryAsync("INSERT INTO login_log(user_name, IP_Address, country) VALUES(@username, @IPAddress, @CountryName)",
            //   new Dictionary<string, object>() { { "username", userName }, { "IPAddress", localIpAddr }, { "CountryName", "" } });
            //       }
            //       catch { }

            //       string exp_resp ="";
            //       var obj = await _dbFunctions.ExecuteScalarAsync("Select datediff(expire_date, now()) from user_account where user_name=@username",
            //new Dictionary<string, object>() { { "username", userName } });
            //       if (exp_resp == "1")
            //       {
            //           warning = "Your password will expire in 2 days.";
            //       }
            //       if (exp_resp == "2")
            //       {
            //           return new { result = "", isError = true, msg = "Your account has been locked. Contact administrator" };
            //       }
            //var authReq = new AuthRequest
            //    {
            //        userName = userName,
            //        password = login.password,
            //        client = client,
            //        userType = userType
            //    };
            //    var authResponse = _jwtTokenHandler.GenrateJwtToken(authReq);
            //    var res = new { accessToken = authResponse.access_token, expiration = authResponse.expires, Fullname = name, userType = userType, client = client};
            //    return new { result = res, isError = false, msg = "Success" };

            //}
            //else
            //{
            //    return new { result = "", isError = true, msg = "Invalid Credential." };
            //}

            return new { result = "", isError = true, msg = "Invalid Credential." };
        }

        public async Task<dynamic> ChangePassword(string oldPassword, string newPassword, string userName)
        {
            try
            {
                bool IsError = false;


                object result = await _dbFunctions.ExecuteScalarAsync("select count(1) from user_account WHERE user_name=@UserName and password=@OldPassword",
                 new Dictionary<string, object>() { { "UserName", userName }, { "@OldPassword",Common.Encrypt(oldPassword) } });
                if (result != null && Convert.ToInt32(result) > 0)
                {
                    IsError = true;
                }
                if (IsError)
                {
                    int isUpdate = await _dbFunctions.ExecuteNonQueryAsync("UpdateUserPassword", new Dictionary<string, object>() { { "UserName", userName }, { "@OldPassword", Common.Encrypt(oldPassword) } }, true);;
                    if (isUpdate != 0)
                    {
                        return new { result = "", isError = false, msg = "Your password has been changed successfully!" };
                    }
                }
                return new { result = "", isError = true, msg = "Old Password is incorrect!" };
            }
            catch (Exception ex)
            {

                return new { result = "", isError = true, msg = ex.Message };
            }
        }

    }
}
