"""
Development-only seed script. Run with:  python -m app.scripts.seed_data
(run from the backend/ directory, with the virtual environment activated)

This wipes and recreates sample data so it's safe to re-run as often as you like
during development. Never run this against a production database.
"""
from datetime import date

from app.auth import hash_password
from app.database import ensure_indexes, inventory_items, menu_items, users

TODAY = date.today().isoformat()


def seed():
    print("Clearing existing data...")
    users.delete_many({})
    menu_items.delete_many({})
    inventory_items.delete_many({})

    print("Creating indexes...")
    ensure_indexes()

    print("Creating staff account...")
    users.insert_one({
        "name": "Canteen Staff",
        "email": "staff@canteen.edu",
        "password_hash": hash_password("staff123"),
        "role": "staff",
        "roll_number": None,
        "is_restricted": False,
        "no_show_count": 0,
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
            "is_restricted": False,
            "no_show_count": 0,
        })

    print("Creating menu items...")
    menu = [
        {"name": "Veg Sandwich", "description": "Grilled sandwich with fresh vegetables", "price": 40, "category": "Snacks"},
        {"name": "Samosa", "description": "Crispy fried pastry with spiced potato filling", "price": 15, "category": "Snacks"},
        {"name": "Masala Dosa", "description": "Crispy rice crepe with spiced potato filling", "price": 60, "category": "Meals"},
        {"name": "Veg Thali", "description": "Rice, dal, two curries, roti, and salad", "price": 90, "category": "Meals"},
        {"name": "Cheese Pizza", "description": "Personal-size pizza with mozzarella cheese", "price": 110, "category": "Meals"},
        {"name": "Burger", "description": "Veg patty burger with cheese and lettuce", "price": 70, "category": "Snacks"},
        {"name": "Tea", "description": "Hot masala chai", "price": 10, "category": "Drinks"},
        {"name": "Coffee", "description": "Filter coffee", "price": 15, "category": "Drinks"},
        {"name": "Cold Coffee", "description": "Chilled coffee with ice cream", "price": 45, "category": "Drinks"},
        {"name": "Fresh Juice", "description": "Seasonal fruit juice", "price": 35, "category": "Drinks"},
        {"name": "Idli Sambhar", "description": "Steamed rice cakes with sambhar and chutney", "price": 40, "category": "Breakfast"},
        {"name": "Poha", "description": "Flattened rice with peanuts and spices", "price": 30, "category": "Breakfast"},
        {"name": "Paneer Roll", "description": "Paneer tikka wrapped in a soft roti", "price": 55, "category": "Snacks"},
    ]
    for item in menu:
        menu_items.insert_one({
            **item,
            "image_url": "",
            "available_quantity": 25,
            "is_available": True,
            "available_date": TODAY,
        })

    print("Creating inventory items...")
    inventory = [
        {"name": "Rice", "quantity": 50, "unit": "kg", "minimum_stock_level": 10},
        {"name": "Wheat Flour", "quantity": 40, "unit": "kg", "minimum_stock_level": 10},
        {"name": "Milk", "quantity": 30, "unit": "litre", "minimum_stock_level": 15},
        {"name": "Paneer", "quantity": 8, "unit": "kg", "minimum_stock_level": 5},
        {"name": "Cooking Oil", "quantity": 20, "unit": "litre", "minimum_stock_level": 5},
    ]
    for item in inventory:
        inventory_items.insert_one({**item, "is_available": True, "last_updated": TODAY})

    print("\nSeed complete.\n")
    print("Development login credentials:")
    print("  Staff:   staff@canteen.edu / staff123")
    print("  Student: student1@college.edu / student123")


if __name__ == "__main__":
    seed()
