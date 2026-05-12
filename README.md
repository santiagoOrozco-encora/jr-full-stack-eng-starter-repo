# ROP Renewal Risk Dashboard — Starter Repo

This is the starter repo for the Jr. Full Stack Engineer take-home test. 

**Please see docs/SPEC.md for project instructions.**

## Quick Start

```bash
docker-compose up --build
```

This starts four services:

| Service      | URL                          | Description                        |
|-------------|------------------------------|------------------------------------|
| **Frontend** | http://localhost:5173        | React app (your dashboard)         |
| **Backend**  | http://localhost:3003        | Express API                        |
| **Database** | localhost:5432               | PostgreSQL (user: rop, pass: rop)  |
| **Mock RMS** | http://localhost:3001        | Receives webhook POSTs (bonus)     |


## Submission Notes

**Time used: 1hour 50 minutes**

### docker-compose up

Verified locally with `docker-compose up -d`. After startup, the backend health check responds at `http://localhost:3003/api/health`, the frontend is available at `http://localhost:5173`, and the mock RMS is available at `http://localhost:3001/webhook`.

![alt text](image.png)
![alt text](image-1.png)

### How to trigger a risk calculation

Open the dashboard at `/properties/:propertyId/renewal-risk` from the property list( clicking on a property item in the list). The page calculates risk automatically when it loads, and you can use the `Recalculate` button in the header to run the calculation again. The results render in the table with sorting, filtering, and expandable signal details.

![alt text](image-2.png)

![alt text](image-3.png)

### Decisions and assumptions

- The seed table for reference is outdated or missconfigured, at the time of adding the feature the data of "Priya Patel" was not the same (days to expire in 59, should be 60), causing a missmatch in the dataset. This is caused for the date when this proyect is being worked.
![alt text](image-4.png)
- Renewal offers are checked against the resident's active lease.
- I kept the database schema unchanged and handled conflict avoidance in application/query logic.
- The data sent to the backend is parsed before inserting to match the types in the db, maybe we could add types validations and rules to avoid errors from the frontend

### What I would improve with more time

- Add automated tests for the scoring rules, query behavior, and the trigger-renewal flow.
- Add pagination or virtualization if the resident list grows.
- Implement server side pagination to handle as most logic possible in the backend
- Add a small cache or refresh strategy so repeated recalculations can be compared more easily besides the useMemo hook (maybe in the cloud architecture).
- Implementation of ORM like Prisma to allow shared schema and types between the front and back to handle validation and interfaces easily


### AI assistance

- I used GitHub Copilot to help draft and refine implementation details, organize the frontend component structure.
- Creation of roadmap or milestones to add the feature or functionality in order to plan before adding any new code.
- Completition of repetitive tasks like standarization of a pattern or design, low level explanations and parallel assignments (implementation in backend while working on the frontend using the same plan (designed before for me and the agent)).
- Status check and quick test running

