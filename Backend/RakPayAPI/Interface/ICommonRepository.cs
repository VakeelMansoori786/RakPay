using JWTAuthenticationManager.Models;
using Microsoft.AspNetCore.Mvc.Rendering;

namespace RakPayAPI.Interface
{
    public interface ICommonRepository
    {
        public Task<List<SelectListItem>> GetPGAccount(string pgName);
        public Task<List<SelectListItem>> GetPGAccountList();
        public Task<List<SelectListItem>> GetClientList();
        Task<List<string>> GetMultiClientAccessList(string username);
    }
}
