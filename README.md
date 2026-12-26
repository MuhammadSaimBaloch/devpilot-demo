# DevPilot sample web application

Copy this directory into its own GitHub repository. It is a single Express HTTP server on `0.0.0.0`, default port 3000, with `/health`. Run `npm ci`, `npm test` and `npm start` locally.

The detector recognizes the Express dependency, lockfile and production start script. No AWS deployment of this sample has been performed. Review the generated Dockerfile and test the container before proceeding to future cloud provisioning.
