import psycopg2

print("--- DIAGNOSTIC DE CONNEXION ---")
try:
    # On essaie de se connecter à la base par défaut 'postgres'
    conn = psycopg2.connect(
        dbname="postgres",
        user="postgres",
        password="Surlet4rd2026Lep0petre", 
        host="127.0.0.1",
        port="5432"
    )
    print("✅ SUCCÈS ! Le mot de passe est correct.")
    print("Le problème vient donc probablement de la base 'bim_db' qui n'existe pas.")
    conn.close()
except Exception as e:
    print("❌ ÉCHEC DE CONNEXION")
    print("Le message d'erreur précis est :")
    print(e)