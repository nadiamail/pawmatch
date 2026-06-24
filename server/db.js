const { execFile } = require('child_process');

// Helper function to run team-db commands
const runQuery = (query) => {
  return new Promise((resolve, reject) => {
    execFile('team-db', [query], (error, stdout, stderr) => {
      if (error) {
        console.error(`exec error: ${error}`);
        return reject(new Error(stderr || error.message));
      }
      try {
        const result = JSON.parse(stdout);
        resolve(result);
      } catch (parseError) {
        // If it's not JSON, it might be a success message or an empty result
        resolve(stdout);
      }
    });
  });
};

module.exports = { runQuery };
