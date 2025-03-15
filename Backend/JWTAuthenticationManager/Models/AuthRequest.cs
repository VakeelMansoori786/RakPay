using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace JWTAuthenticationManager.Models
{

    public class AuthRequest
    {
        public string? userName { get; set; }
        public string? userType { get; set; }
        public string? client { get; set; }
        public string? id { get; set; }
        public string? password { get; set; }
        public string? ConfirmPassword { get; set; }
        public string? message { get; set; }

        public string? oldPassword { get; set; }
        public string? newPassword { get; set; }
        public string? name { get; set; }
    }


    public class AuthResponse
    {
        public string? access_token { get; set; }
        public string? token_type { get; set; }
        public string? refresh_token { get; set; }

        public string? client_id { get; set; }
        public string? subject { get; set; }
        public DateTime issued { get; set; }
        public DateTime expires { get; set; }

    }

}