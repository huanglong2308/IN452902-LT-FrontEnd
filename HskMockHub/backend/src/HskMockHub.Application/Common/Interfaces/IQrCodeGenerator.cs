namespace HskMockHub.Application.Common.Interfaces;

public interface IQrCodeGenerator
{
    byte[] GeneratePng(string payload, int pixelsPerModule = 10);
}
