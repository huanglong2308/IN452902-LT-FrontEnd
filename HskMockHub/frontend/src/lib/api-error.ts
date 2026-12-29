export interface ApiError {
  status: number;
  code: string;
  message: string;
}

export function toApiError(status: number, body: unknown): ApiError {
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    const code = typeof record.code === "string"
      ? record.code
      : typeof record.title === "string"
        ? record.title
        : `HTTP_${status}`;
    const detail = typeof record.detail === "string"
      ? record.detail
      : typeof record.message === "string"
        ? record.message
        : defaultMessageForStatus(status);
    return { status, code, message: detail };
  }

  return { status, code: `HTTP_${status}`, message: defaultMessageForStatus(status) };
}

function defaultMessageForStatus(status: number): string {
  switch (status) {
    case 400:
      return "Dữ liệu gửi lên chưa hợp lệ.";
    case 401:
      return "Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn.";
    case 403:
      return "Bạn không có quyền thực hiện thao tác này.";
    case 404:
      return "Không tìm thấy dữ liệu yêu cầu.";
    case 409:
      return "Thao tác bị từ chối do xung đột quy tắc nghiệp vụ.";
    default:
      return "Không thể kết nối máy chủ. Vui lòng thử lại sau.";
  }
}
