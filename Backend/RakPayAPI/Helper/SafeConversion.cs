using System;
using System.Collections.Generic;
using System.Text;

namespace RakPayAPI.Helper
{
    public class SafeConversion
    {

        public static bool ConvertToBool(object Value, bool DefaultValue = false)
        {
            try
            {

                if (Value == null || Value == DBNull.Value)
                    return DefaultValue;
                else
                    return (Value.ToString() == "1" || Value.ToString().Equals("true", StringComparison.OrdinalIgnoreCase)
                        || Value.ToString().Equals("yes", StringComparison.OrdinalIgnoreCase));

            }
            catch
            {
                return DefaultValue;
            }

        }

        public static int ConvertToInt(object Value, int DefaultValue = 0)
        {
            try
            {

                if (Value == null || Value == DBNull.Value)
                    return DefaultValue;
                else
                    return Convert.ToInt32(Value.ToString());

            }
            catch
            {
                return DefaultValue;
            }

        }

        public static string ConvertToString(object Value, string DefaultValue = "")
        {
            try
            {

                if (Value == null || Value == DBNull.Value)
                    return DefaultValue;
                else
                    return Value.ToString();

            }
            catch
            {
                return DefaultValue;
            }

        }

        public static double ConvertToDouble(object Value, double DefaultValue = 0.00)
        {
            try
            {

                if (Value == null || Value == DBNull.Value)
                    return DefaultValue;
                else
                    return Convert.ToDouble(Value);

            }
            catch
            {
                return DefaultValue;
            }

        }

        public static T ConvertType<T>(object Value, T DefaultValue)
        {
            try
            {
                if (Value == null || Value == DBNull.Value)
                    return DefaultValue;
                return (T)Convert.ChangeType(Value, typeof(T));
            }
            catch
            {
                return DefaultValue;
            }

        }

        public static DateTime? ConvertToNullableDate(object Value, DateTime? DefaultValue)
        {
            try
            {
                if (Value == null || Value == DBNull.Value)
                    return DefaultValue;
                if (Value.GetType() == typeof(DateTime))
                    return (DateTime)Value;

                return (DateTime)Convert.ChangeType(Value, typeof(DateTime));
            }
            catch
            {
                return DefaultValue;
            }

        }
        public static bool IsValidEmailID(string EmailID, bool ValidateEmptyString = true)
        {
            if (ValidateEmptyString && string.IsNullOrWhiteSpace(EmailID))
                return false;

            try
            {
                var mail = new System.Net.Mail.MailAddress(EmailID);
                return true;
            }
            catch
            {
                return false;
            }

        }
    }
}
