const app = require('./app');

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`AI Usecase Submission API listening on port ${PORT}`);
});
