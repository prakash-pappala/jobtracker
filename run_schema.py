import psycopg2

DB_URL = "postgresql://jobtracker_mtuh_user:JGWhuCp3RN8tIBpOiuZgGXDhdB6CtuAL@dpg-d9n6s2jm8hqs73dnrc80-a.oregon-postgres.render.com/jobtracker_mtuh"

conn = psycopg2.connect(DB_URL)
cur = conn.cursor()

schema = open("backend/schema.sql").read()
cur.execute(schema)
conn.commit()
conn.close()

print("Schema created successfully")
