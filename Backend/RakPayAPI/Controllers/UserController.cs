using JWTAuthenticationManager.Models;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using RakPayAPI.Interface;
using RakPayAPI.Repository;
using RakPayAPI.Helper;

namespace RakPayAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class UserController : ControllerBase
    {

        private readonly IUnitOfWork _unitOfWork;
        public UserController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        [Route("login")]
        [HttpPost]
        [AllowAnonymous]
        public async Task<IActionResult> Login([FromBody] AuthRequest login)
        {

            var result = await _unitOfWork.User.Login(login);
            return Ok(result);
        }
        [Route("ChangePassword")]
        [HttpPost]
        public async Task<IActionResult> ChangePassword([FromBody] AuthRequest model)
        {
            string user_name = User.FindFirstValue("user_name");
            var result = await _unitOfWork.User.ChangePassword(model.oldPassword, model.newPassword, user_name);
            return Ok(result);
        }

        [Route("EncryptDecrypt")]
        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> EncryptDecrypt(string value,string type)
        {

            string res = "";
            if(type== "Encrypt")
            res = Common.Encrypt(value);
            if (type == "Decrypt")
                res = Common.Decrypt(value);
            return Ok(res);
        }
    }
}
