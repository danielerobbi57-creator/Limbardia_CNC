import pyodbc

# Percorso del database
DB_PATH = r"C:\Users\Utente\Desktop\Zona Lombardia\New_CNC_Lmbardia - Copia.accdb"

# Connessione al database Access
conn_str = (
    r"DRIVER={Microsoft Access Driver (*.mdb, *.accdb)};"
    f"DBQ={DB_PATH};"
)
conn = pyodbc.connect(conn_str)
cursor = conn.cursor()

# Recupera tutti i record dalla tabella OldComunità
cursor.execute("SELECT * FROM OldComunità")
old_rows = cursor.fetchall()

# Ottieni i nomi dei campi
columns = [column[0] for column in cursor.description]

for old_row in old_rows:
    old_data = dict(zip(columns, old_row))
    id_value = old_data.get("ID")
    if id_value is None:
        continue
    # Recupera la riga corrispondente in NewComunità
    cursor.execute("SELECT * FROM NewComunità WHERE ID = ?", id_value)
    new_row = cursor.fetchone()
    if new_row:
        set_clause = []
        values = []
        for col in columns:
            if col != "ID":
                set_clause.append(f"{col} = ?")
                values.append(old_data[col])
        values.append(id_value)
        sql = f"UPDATE NewComunità SET {', '.join(set_clause)} WHERE ID = ?"
        cursor.execute(sql, values)

conn.commit()
cursor.close()
conn.close()
print("Aggiornamento completato.")
