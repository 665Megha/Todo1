

from flask import Flask, render_template, request, redirect, url_for
import mysql.connector

app = Flask(__name__)

# MySQL connection
def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="my_sq@web22",
        database="todo_db",
        port=3306
    )


# Home page - Display tasks
@app.route('/')
def index():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT * FROM tasks ORDER BY id DESC")
    tasks = cursor.fetchall()

    cursor.close()
    db.close()

    return render_template('index.html', tasks=tasks)


# Add new task
@app.route('/add', methods=['POST'])
def add_task():
    title = request.form['title']
    description = request.form['description']

    db = get_db_connection()
    cursor = db.cursor()

    cursor.execute(
        "INSERT INTO tasks (title, description) VALUES (%s, %s)",
        (title, description)
    )

    db.commit()
    cursor.close()
    db.close()

    return redirect(url_for('index'))


# Delete task
@app.route('/delete/<int:task_id>')
def delete_task(task_id):
    db = get_db_connection()
    cursor = db.cursor()

    cursor.execute("DELETE FROM tasks WHERE id = %s", (task_id,))
    db.commit()

    cursor.close()
    db.close()

    return redirect(url_for('index'))


if __name__ == '__main__':
    app.run(debug=True)
