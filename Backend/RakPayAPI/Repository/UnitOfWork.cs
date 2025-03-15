using RakPayAPI.Interface;

namespace RakPayAPI.Repository
{
    public class UnitOfWork : IUnitOfWork
    {

        public UnitOfWork(IUserRepository userRepository,ICommonRepository commonRepository, IDashboardRepository dashboard)
        {
            User = userRepository;
            Common = commonRepository;
            Dashboard = dashboard;
        }
        public IUserRepository User { get; }
        public ICommonRepository Common { get; }
        public IDashboardRepository Dashboard { get; }
    }
}
