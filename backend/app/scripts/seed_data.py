"""
Development-only seed script. Run with:  python -m app.scripts.seed_data
(run from the backend/ directory, with the virtual environment activated)

This wipes and recreates sample data so it's safe to re-run as often as you like
during development. Never run this against a production database.
"""
from app.auth import hash_password
from app.database import ensure_indexes, users


def seed():
    print("Clearing existing data...")
    users.delete_many({})

    print("Creating indexes...")
    ensure_indexes()

    print("Creating staff account...")
    users.insert_one({
        "name": "Canteen Staff",
        "email": "staff@canteen.edu",
        "password_hash": hash_password("staff123"),
        "role": "staff",
        "roll_number": None,
    })

    print("Creating student accounts...")
    students = [
        {"name": "Student One", "email": "student1@college.edu", "roll_number": "CS101"},
        {"name": "Student Two", "email": "student2@college.edu", "roll_number": "CS102"},
        {"name": "Student Three", "email": "student3@college.edu", "roll_number": "EC201"},
    ]
    for student in students:
        users.insert_one({
            **student,
            "password_hash": hash_password("student123"),
            "role": "student",
        })

    print("\nSeed complete.\n")
    print("Development login credentials:")
    print("  Staff:   staff@canteen.edu / staff123")
    print("  Student: student1@college.edu / student123")


if __name__ == "__main__":
    seed()
