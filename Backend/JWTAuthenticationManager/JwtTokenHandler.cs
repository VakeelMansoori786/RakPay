
using JWTAuthenticationManager.Models;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace JWTAuthenticationManager
{
    public class JwtTokenHandler
    {
        public const string JwtSecurityKey = "JWTRefreshTokenHIGHsecuredPasswordVVVp1OH7Xzyr";
        public const string TokenValidityInMinutes = "1440";
        public const string RefreshTokenValidityInDays = "7";

        public JwtTokenHandler()
        {

        }

        public AuthResponse? GenrateJwtToken(AuthRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.userName) || string.IsNullOrWhiteSpace(request.userType))
                return null;
            if (request.userName.Trim() != "" && request.userType.Trim() != "")
            {
                var authClaims = new List<Claim>
                {
                    new Claim("userName", request.userName),
                    new Claim("userType", request.userType),
                    new Claim("client", request.client),
                    new Claim("name", request.name),
                    new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                };
                var token = CreateToken(authClaims);
                var refreshToken = GenerateRefreshToken();
                var refreshTokenId = Guid.NewGuid().ToString("n");
                _ = int.TryParse(RefreshTokenValidityInDays, out int refreshTokenValidityInDays);
                return new AuthResponse
                {
                    refresh_token = refreshToken,
                    subject = request.userName,
                    issued = DateTime.Now,
                    expires = DateTime.Now.AddDays(refreshTokenValidityInDays),
                    access_token = new JwtSecurityTokenHandler().WriteToken(token),
                    token_type = "bearer"

                };

            }
            else
                return null;
        }
        private JwtSecurityToken CreateToken(List<Claim> authClaims)
        {
            var authSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(JwtSecurityKey));
            _ = int.TryParse(TokenValidityInMinutes, out int tokenValidityInMinutes);

            var token = new JwtSecurityToken(
                issuer: "",
                audience: "",
                expires: DateTime.Now.AddMinutes(tokenValidityInMinutes),
                claims: authClaims,
                signingCredentials: new SigningCredentials(authSigningKey, SecurityAlgorithms.HmacSha256)
                );

            var ss = token.ValidTo;
            return token;
        }

        private static string GenerateRefreshToken()
        {
            var randomNumber = new byte[64];
            using var rng = RandomNumberGenerator.Create();
            rng.GetBytes(randomNumber);
            return Convert.ToBase64String(randomNumber);
        }
        public static string GetHash(string input)
        {
            HashAlgorithm hashAlgorithm = new SHA256CryptoServiceProvider();

            byte[] byteValue = System.Text.Encoding.UTF8.GetBytes(input);

            byte[] byteHash = hashAlgorithm.ComputeHash(byteValue);

            return Convert.ToBase64String(byteHash);
        }
        public ClaimsPrincipal? GetPrincipalFromExpiredToken(string? token)
        {
            var tokenValidationParameters = new TokenValidationParameters
            {
                ValidateAudience = false,
                ValidateIssuer = false,
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(JwtSecurityKey)),
                ValidateLifetime = false
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var principal = tokenHandler.ValidateToken(token, tokenValidationParameters, out SecurityToken securityToken);
            if (securityToken is not JwtSecurityToken jwtSecurityToken || !jwtSecurityToken.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, StringComparison.InvariantCultureIgnoreCase))
                throw new SecurityTokenException("Invalid token");

            return principal;

        }
    }

}