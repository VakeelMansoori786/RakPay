using RakPayAPI.Interface;

namespace RakPayAPI.Repository
{
    public class UnitOfWork : IUnitOfWork
    {

        public UnitOfWork(IUserRepository userRepository,ICommonRepository commonRepository, IDashboardRepository dashboard, IOperationRepository operation)
        {
            User = userRepository;
            Common = commonRepository;
            Dashboard = dashboard;
            Operation = operation;
        }
        public IUserRepository User { get; }
        public ICommonRepository Common { get; }
        public IDashboardRepository Dashboard { get; }
        public IOperationRepository Operation { get; }
    }
}
