using System.Security.Cryptography;
using System.Text;

namespace RakPayAPI.Helper
{
    public class Common
    {

        public static string ConStr { get; set; }
        private static readonly string secretKey = "$ASPcAwSNIgcPPEoTSa0ODw#";

        // Encrypt a plaintext string using AES encryption
        public static string Encrypt(string plainText)
        {
            // Secret Key Bytes
            byte[] secretBytes = Encoding.UTF8.GetBytes(secretKey);

            // Plain Text Bytes
            byte[] plainTextBytes = Encoding.UTF8.GetBytes(plainText);

            // Encrypt with AES Algorithm using Secret Key
            using (Aes aes = Aes.Create())
            {
                aes.Key = secretBytes;
                aes.Mode = CipherMode.ECB;
                aes.Padding = PaddingMode.PKCS7;

                byte[] encryptedBytes = null;
                using (ICryptoTransform encryptor = aes.CreateEncryptor())
                {
                    encryptedBytes = encryptor.TransformFinalBlock(plainTextBytes, 0, plainTextBytes.Length);
                }

                return Convert.ToBase64String(encryptedBytes);
            }
        }

        // Decrypt an encrypted string using AES decryption
        public static string Decrypt(string encryptedText)
        {
            // Secret Key Bytes
            byte[] secretBytes = Encoding.UTF8.GetBytes(secretKey);

            // Encrypted Bytes
            byte[] encryptedBytes = Convert.FromBase64String(encryptedText);

            // Decrypt with AES Algorithm using Secret Key
            using (Aes aes = Aes.Create())
            {
                aes.Key = secretBytes;
                aes.Mode = CipherMode.ECB;
                aes.Padding = PaddingMode.PKCS7;

                byte[] decryptedBytes = null;
                using (ICryptoTransform decryptor = aes.CreateDecryptor())
                {
                    decryptedBytes = decryptor.TransformFinalBlock(encryptedBytes, 0, encryptedBytes.Length);
                }

                return Encoding.UTF8.GetString(decryptedBytes);
            }
        }
    }
}
