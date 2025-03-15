using JWTAuthenticationManager.Models;

namespace RakPayAPI.Interface
{
    public interface IUserRepository
    {
        public Task<dynamic> Login(AuthRequest login);
        public Task<dynamic> ChangePassword(string oldPassword, string newPassword, string userName);
    }
}
