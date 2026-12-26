from sys import argv, exit

from api import app, db
from models import User

if len(argv) <= 1:
    exit("need username as argument, second argument '0' is False else is True")

username = argv[1].lower()

with app.app_context():
    user = User.query.filter_by(username=username).first()
    if not user:
        print(f"Wrong username: '{username}'")

    if len(argv) == 3:
        user.playtest_admin = argv[2] != "0"
        db.session.commit()
    print(f"Username: '{user.username}'")
    print(f"Admin: {user.playtest_admin}")
