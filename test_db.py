import psycopg2

try:
    conn = psycopg2.connect(
        host="127.0.0.1",
        database="hueme_db",
        user="app_user",
        password="1234",
        port="5432"
    )
    print("SUCCESS: Connected to Database!")
    conn.close()
except Exception as e:
    print(f"ERROR: {e}")
