import sqlite3, os
conn = sqlite3.connect('meu_chatbot.db')
tables = conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
print('Tables:')
for t in tables:
    count = conn.execute(f"SELECT COUNT(*) FROM {t[0]}").fetchone()[0]
    print(f"  {t[0]}: {count} rows")
size = os.path.getsize('meu_chatbot.db')
print(f"DB size: {size/1024:.1f} KB")
conn.close()
