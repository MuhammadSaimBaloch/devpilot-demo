# Studio Supply

A synthetic MERN storefront for a DevPilot container check. The React client displays three products. Voting writes to a disposable MongoDB through Express. The sample has no payment or account functionality.

The workflow builds the generated Dockerfile, serves the client and API through the same public container port, and verifies the database-backed health check and vote persistence on the isolated runner. It uses no AWS credentials and publishes no image. The data is discarded after the run.
