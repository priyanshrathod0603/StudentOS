export const buildSuccess = <T>(data: T) => ({ success: true, data });
export const buildError = (message: string, code = 'ERROR') => ({ success: false, error: { message, code } });
