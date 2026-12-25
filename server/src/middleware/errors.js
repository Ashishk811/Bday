export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const apiNotFound = (req, _res, next) => {
  next(new HttpError(404, 'NOT_FOUND', `No API endpoint at ${req.method} ${req.baseUrl}${req.path}`));
};

/** The single place where errors become responses. Internal details go to the log, never to the visitor. */
// eslint-disable-next-line no-unused-vars -- Express recognises error handlers by their four arguments
export const errorHandler = (err, req, res, next) => {
  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600 ? err.status : 500;
  if (status >= 500) req.log?.error({ err }, 'Request failed');
  if (res.headersSent) return next(err);

  res.status(status).json({
    success: false,
    error: {
      code: status >= 500 ? 'INTERNAL_ERROR' : (err.code ?? 'BAD_REQUEST'),
      message: status >= 500 ? 'Something went wrong on our side.' : err.message,
    },
  });
};
