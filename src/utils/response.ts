export const sendSuccess = (data: any, message?: string) => {
  return {
    success: true,
    ...(message && { message }),
    data,
  };
};

export const sendError = (message: string) => {
  return {
    success: false,
    message,
  };
};
