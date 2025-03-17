namespace RakPayAPI.Interface
{
    public interface IUnitOfWork
    {
        IUserRepository User { get; }
        ICommonRepository Common { get; }
        IDashboardRepository Dashboard { get; }
        IOperationRepository Operation { get; }
    }
}
