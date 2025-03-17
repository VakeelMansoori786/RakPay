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

namespace RakPayAPI.Repository
{
    public class CommonRepository : ICommonRepository
    {

        private readonly JwtTokenHandler _jwtTokenHandler;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly DBFunction _dbFunctions;
        public CommonRepository(IHttpContextAccessor httpContextAccessor, DBFunction dBFunctions)
        {
            _httpContextAccessor = httpContextAccessor;
            _dbFunctions = dBFunctions;
        }

        public async Task<List<SelectListItem>> GetClientList()
        {
            var items = new List<SelectListItem>();
            try
            {
                var dt = await _dbFunctions.ExecuteDataTableAsync("SELECT distinct client from apikey_manager where active = 1;");

                foreach (DataRow item in dt.Rows)
                {

                    items.Add(new SelectListItem
                    {
                        Value = item["client"].ToString(),
                        Text = item["client"].ToString()
                    });
                }
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }
            return items;
        }

        public async Task<List<string>> GetMultiClientAccessList(string username)
        {
            List<string> addmodel = new List<string>();
            try
            {
                var dt = await _dbFunctions.ExecuteDataTableAsync("SELECT client_list FROM user_access WHERE user_name=@username;",
                   new Dictionary<string, object>() { { "username", username } });

                foreach (DataRow dr in dt.Rows)
                {

                    addmodel.Add(dr["client_list"].ToString());
                }
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }
            return addmodel;
        }

        public async Task<List<SelectListItem>> GetPGAccount(string pgName)
        {
            var items = new List<SelectListItem>();
            try
            {
                var dt= await _dbFunctions.ExecuteDataTableAsync("SELECT pg_account FROM pg WHERE pg_name = @pgName;",
                   new Dictionary<string, object>() { { "pgName", pgName } });

                foreach (DataRow item in dt.Rows) {
                   
                        items.Add(new SelectListItem
                        {
                            Value = item["pg_account"].ToString(),
                            Text = item["pg_account"].ToString()
                        });
                }
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }
            return items;
        }

        public async Task<List<SelectListItem>> GetPGAccountList()
        {
            var items = new List<SelectListItem>();
            try
            {
                var dt = await _dbFunctions.ExecuteDataTableAsync("SELECT distinct pg_name FROM pg;");

                foreach (DataRow item in dt.Rows)
                {

                    items.Add(new SelectListItem
                    {
                        Value = item["pg_name"].ToString(),
                        Text = item["pg_name"].ToString()
                    });
                }
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }
            return items;
        }

        public async Task<List<SelectListItem>> GetGeneralMasterListAsync(string listName)
        {
            var items = new List<SelectListItem>();
            try
            {
                var dt = await _dbFunctions.ExecuteDataTableAsync("SELECT Code, Descr FROM tbl_generalmaster WHERE ListName = @listName;",
                   new Dictionary<string, object>() { { "listName", listName } });

                foreach (DataRow item in dt.Rows)
                {

                    items.Add(new SelectListItem
                    {
                        Value = item["Code"].ToString(),
                        Text = item["Descr"].ToString()
                    });
                }
            }
            catch (MySqlException ex)
            {
                throw new Exception($"Database error occurred : {ex.Message}", ex);
            }
            catch (Exception ex)
            {
                throw new Exception($"An unexpected error occurred : {ex.Message}", ex);
            }
            return items;

            
        }
    }
}
