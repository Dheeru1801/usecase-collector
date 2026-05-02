const {
  ValidationError,
  createIdea,
  getIdeaById,
  getIdeasByUid,
} = require('../services/idea.service');

async function createIdeaHandler(request, response) {
  try {
    const idea = await createIdea(request.body, request.auth.uid);

    response.status(201).json({
      message: 'Idea submitted successfully.',
      ideaId: idea.id,
      status: idea.status,
      createdAt: idea.createdAt,
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      response.status(error.statusCode).json({
        message: error.message,
        errors: error.errors,
      });
      return;
    }

    response.status(500).json({
      message: 'Unable to save the idea right now.',
    });
  }
}

async function listIdeasHandler(_request, response) {
  try {
    const ideas = await getIdeasByUid(_request.auth.uid);
    response.status(200).json(ideas);
  } catch {
    response.status(500).json({
      message: 'Unable to load ideas right now.',
    });
  }
}

async function getIdeaByIdHandler(request, response) {
  try {
    const idea = await getIdeaById(request.params.id, request.auth.uid);

    if (!idea) {
      response.status(404).json({
        message: 'Idea not found.',
      });
      return;
    }

    response.status(200).json(idea);
  } catch {
    response.status(500).json({
      message: 'Unable to load the requested idea right now.',
    });
  }
}

module.exports = {
  createIdeaHandler,
  getIdeaByIdHandler,
  listIdeasHandler,
};
