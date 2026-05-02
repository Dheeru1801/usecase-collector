const { AuthError, getSessionUser, login, logout, setPassword } = require('../services/auth.service');

function getBearerToken(request) {
  const authorization = request.headers.authorization ?? '';
  return authorization.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
}

async function loginHandler(request, response) {
  try {
    const authResponse = await login(request.body?.uid, request.body?.password);
    response.status(200).json(authResponse);
  } catch (error) {
    if (error instanceof AuthError) {
      response.status(error.statusCode).json({
        message: error.message,
        code: error.code,
      });
      return;
    }

    response.status(500).json({
      message: 'Unable to log in right now.',
    });
  }
}

async function setPasswordHandler(request, response) {
  try {
    const authResponse = await setPassword(request.body?.uid, request.body?.password);
    response.status(201).json(authResponse);
  } catch (error) {
    if (error instanceof AuthError) {
      response.status(error.statusCode).json({
        message: error.message,
        code: error.code,
      });
      return;
    }

    response.status(500).json({
      message: 'Unable to create the password right now.',
    });
  }
}

async function meHandler(request, response) {
  try {
    const authState = await getSessionUser(getBearerToken(request));
    response.status(200).json(authState.user);
  } catch (error) {
    if (error instanceof AuthError) {
      response.status(error.statusCode).json({
        message: error.message,
        code: error.code,
      });
      return;
    }

    response.status(500).json({
      message: 'Unable to load the current session right now.',
    });
  }
}

async function logoutHandler(request, response) {
  try {
    await logout(getBearerToken(request));
    response.status(204).send();
  } catch {
    response.status(500).json({
      message: 'Unable to log out right now.',
    });
  }
}

module.exports = {
  loginHandler,
  logoutHandler,
  meHandler,
  setPasswordHandler,
};
