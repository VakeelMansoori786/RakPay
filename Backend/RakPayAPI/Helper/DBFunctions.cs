using System;
using System.Data;
using System.Threading.Tasks;
using MySql.Data.MySqlClient;

namespace RakPayAPI.Helper
{
    public class DBFunction
    {
        public DBFunction()
        {
          
        }

        private MySqlConnection GetConnection()
        {
            return new MySqlConnection(Common.ConStr);
        }

        private MySqlParameter[] ConvertToMySqlParameters(Dictionary<string, object> parameters)
        {
            if (parameters == null) return Array.Empty<MySqlParameter>();

            return parameters.Select(p => new MySqlParameter($"@{p.Key}", p.Value ?? DBNull.Value)).ToArray();
        }

        public async Task<int> ExecuteNonQueryAsync(string commandText, Dictionary<string, object> parameters = null, bool isStoredProcedure = false)
        {
            using (var conn = GetConnection())
            using (var cmd = new MySqlCommand(commandText, conn))
            {
                cmd.CommandType = isStoredProcedure ? CommandType.StoredProcedure : CommandType.Text;
                cmd.Parameters.AddRange(ConvertToMySqlParameters(parameters));

                await conn.OpenAsync();
                return await cmd.ExecuteNonQueryAsync();
            }
        }

        public async Task<object> ExecuteScalarAsync(string commandText, Dictionary<string, object> parameters = null, bool isStoredProcedure = false)
        {
            using (var conn = GetConnection())
            using (var cmd = new MySqlCommand(commandText, conn))
            {
                cmd.CommandType = isStoredProcedure ? CommandType.StoredProcedure : CommandType.Text;
                cmd.Parameters.AddRange(ConvertToMySqlParameters(parameters));

                await conn.OpenAsync();
                return await cmd.ExecuteScalarAsync();
            }
        }

        public async Task<DataTable> ExecuteQueryAsync(string commandText, Dictionary<string, object> parameters = null, bool isStoredProcedure = false)
        {
            using (var conn = GetConnection())
            using (var cmd = new MySqlCommand(commandText, conn))
            using (var adapter = new MySqlDataAdapter(cmd))
            {
                cmd.CommandType = isStoredProcedure ? CommandType.StoredProcedure : CommandType.Text;
                cmd.Parameters.AddRange(ConvertToMySqlParameters(parameters));

                var dataTable = new DataTable();
                await Task.Run(() => adapter.Fill(dataTable));
                return dataTable;
            }
        }

        public async Task<DataSet> ExecuteDataSetAsync(string commandText, Dictionary<string, object> parameters = null, bool isStoredProcedure = false)
        {
            using (var conn = GetConnection())
            using (var cmd = new MySqlCommand(commandText, conn))
            using (var adapter = new MySqlDataAdapter(cmd))
            {
                cmd.CommandType = isStoredProcedure ? CommandType.StoredProcedure : CommandType.Text;
                cmd.Parameters.AddRange(ConvertToMySqlParameters(parameters));

                var dataSet = new DataSet();
                await Task.Run(() => adapter.Fill(dataSet));
                return dataSet;
            }
        }

        public async Task<DataTable> ExecuteDataTableAsync(string commandText, Dictionary<string, object> parameters = null, bool isStoredProcedure = false)
        {
            using (var conn = GetConnection())
            using (var cmd = new MySqlCommand(commandText, conn))
            using (var adapter = new MySqlDataAdapter(cmd))
            {
                cmd.CommandType = isStoredProcedure ? CommandType.StoredProcedure : CommandType.Text;
                cmd.Parameters.AddRange(ConvertToMySqlParameters(parameters));

                var dt = new DataTable();
                await Task.Run(() =>
                {
                    conn.Open(); // Ensure connection is open before filling
                    adapter.Fill(dt);
                });

                return dt;
            }
        }
    }

}