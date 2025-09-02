import mysql.connector

def get_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="MySql@!231",       # Update this
        database="study_buddy_db"
    )
