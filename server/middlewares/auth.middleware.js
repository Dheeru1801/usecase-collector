const { AuthError, getSessionUser } = require('../services/auth.service');

function getBearerToken(request) {
  const authorization = request.headers.authorization ?? '';
  return authorization.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
}

async function requireAuth(request, response, next) {
  try {
    const authState = await getSessionUser(getBearerToken(request));
    request.auth = authState.user;
    request.session = authState.session;
    next();
  } catch (error) {
    if (error instanceof AuthError) {
      response.status(error.statusCode).json({
        message: error.message,
        code: error.code,
      });
      return;
    }

    response.status(500).json({
      message: 'Unable to validate the current session.',
    });
  }
}

module.exports = {
  requireAuth,
};
