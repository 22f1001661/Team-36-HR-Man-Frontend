```bash
# Upsert a job (you can pass your Django job ID so both services agree)
curl -X POST http://localhost:8000/jobs \
  -H "Content-Type: application/json" \
  -d '{"job_id":"1234","title":"Data Scientist","description":"Rank resumes with embeddings","skills":["python","ml"],"culture_tags":["collaborative"],"min_years_experience":3,"max_notice_period_days":60}'

# Update a job in-place when the primary backend changes
curl -X PUT http://localhost:8000/jobs/1234 \
  -H "Content-Type: application/json" \
  -d '{"title":"Senior Data Scientist","description":"Lead ranking features","skills":["python","mlops"],"culture_tags":["collaborative"]}'
```

3. Keep applications in sync (create, update, delete):

   ```bash
   # Create or update an application (application_id is optional if you want the service to generate it)
   curl -X POST http://localhost:8000/jobs/1234/applications \
     -H "Content-Type: application/json" \
     -d '{"application_id":"app-7","name":"Asha","summary":"Analytics lead","skills":["python","sql"],"experience":["Built churn model"],"culture_tags":["collaborative"],"years_experience":6,"notice_period_days":30}'

   # Delete an application and force rankings to refresh
   curl -X DELETE http://localhost:8000/jobs/1234/applications/app-7
   ```

4. Trigger ranking and fetch real-time results:

   ```bash
   # Enqueue ranking work (runs in a background thread and caches embeddings on disk)
   curl -X POST http://localhost:8000/jobs/1234/process \
     -H "Content-Type: application/json" \
     -d '{"backend":"auto","strategies":["general","skills","culture"]}'

   # Poll status (pending -> queued -> processing -> ready or error)
   curl http://localhost:8000/jobs/1234/status

   # Fetch ranked, paginated results including the original application IDs
   curl "http://localhost:8000/jobs/1234/rankings?page=1&page_size=10"
   ```

5. Suggest jobs for a resume using all stored job postings:

   ```bash
   curl -X POST http://localhost:8000/jobs/match \
     -H "Content-Type: application/json" \
     -d '{"resume":{"name":"Asha","summary":"Analytics lead","skills":["python","sql"],"experience":["Built churn model"],"culture_tags":["collaborative"],"years_experience":6,"notice_period_days":30}}'
   ```

---

Some of these are to be called from backend microservice, and some to be called from frontend directly...

### For local use cases:-

- this AI microservice is most likely running locally at http://localhost:8001, and main backend microservice at http://localhost:8000
